// 입문(초1~2) 창작도서 읽기 기록: 이어 읽기, 책장의 '참 잘했어요' 표시, 선생님이 보는 기록
// 학생 한 명 = 문서 한 개. _id가 학생 계정 번호라서 학년이 오르거나 이름을 고쳐도 기록이 그대로 이어진다.
// books[책] = { p:맞힌 장면 수(0~6), w:[장면마다 틀린 횟수], t:[장면마다 걸린 초], g:[끝낸 놀이 1~4],
//              e:[놀이마다 틀린 횟수], m:[놀이마다 틀린 것의 번호들](intro12.js의 miss 참고),
//              c:이번 읽기를 끝냈는지, n:끝까지 읽은 횟수, first:{at,w,t,e,m} 처음 끝냈을 때 기록, at:마지막 저장 }
// rec[책][화 0~5] = { key:저장소 파일, size, at } 소리 내어 읽은 녹음. 화마다 마지막 것 하나, 6개월 뒤 자동 삭제
const fs = require('fs');
const path = require('path');
const os = require('os');
const vm = require('vm');
const crypto = require('crypto');
const { spawn } = require('child_process');
const express = require('express');

module.exports = (app, { mongoose, User, requireAdminLogin, getAdminAcademyFilter, blobStore, openai, cron }) => {
  const Progress = mongoose.model('Intro12Progress', new mongoose.Schema({
    _id: mongoose.Schema.Types.ObjectId,
    books: { type: mongoose.Schema.Types.Mixed, default: {} },
    rec: { type: mongoose.Schema.Types.Mixed },
    at: Date
  }, { versionKey: false, minimize: false, autoCreate: false, autoIndex: false }));

  const int = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v)) || 0));
  const six = (a, max) => Array.from({ length: 6 }, (_, i) => int(Array.isArray(a) ? a[i] : 0, max));

  // 화면에 보이는 학생(학년+이름)을 찾고, 없으면 로그인한 학생으로 본다 (다른 학습 저장과 같은 방식)
  async function studentId(req, src) {
    const grade = typeof src.grade === 'string' ? src.grade.trim() : '', name = typeof src.name === 'string' ? src.name.trim() : '';
    if (grade && name) {
      const u = await User.findOne({ grade, name, deleted: { $ne: true } }).select('_id').lean();
      return u ? u._id : null;
    }
    const s = req.session && req.session.user;
    return s && s._id ? new mongoose.Types.ObjectId(String(s._id)) : null;
  }

  app.get('/api/intro12/my', async (req, res) => {
    try {
      const id = await studentId(req, req.query);
      if (!id) return res.status(404).json({ ok: false, message: '학생을 찾을 수 없습니다.' });
      const d = await Progress.findById(id).lean();
      res.set('Cache-Control', 'no-store').json({ ok: true, books: (d && d.books) || {}, rec: Object.fromEntries(Object.entries((d && d.rec) || {}).map(([b, r]) => [b, Object.keys(r).map(Number)])) });
    } catch (err) {
      console.error('[intro12/my]', err.message);
      res.status(500).json({ ok: false, message: '서버 오류' });
    }
  });

  // 같은 학생의 저장이 겹쳐 오면 온 차례대로 하나씩 처리한다 (늦게 온 옛 기록이 새 기록을 덮지 않게)
  const waiting = new Map();
  const inTurn = (key, fn) => {
    const run = (waiting.get(key) || Promise.resolve()).then(fn, fn);
    waiting.set(key, run);
    const done = () => { if (waiting.get(key) === run) waiting.delete(key); };
    run.then(done, done);
    return run;
  };

  app.post('/api/intro12/save', async (req, res) => {
    try {
      const b = req.body || {}, book = String(b.book || '');
      if (!/^[a-z]{3,12}\d{2}$/.test(book)) return res.status(400).json({ ok: false, message: '책 정보가 올바르지 않습니다.' });
      const id = await studentId(req, b);
      if (!id) return res.status(404).json({ ok: false, message: '학생을 찾을 수 없습니다.' });
      const saved = await inTurn(String(id), async () => {
        const d = await Progress.findById(id).select('books.' + book).lean();
        const old = (d && d.books && d.books[book]) || {}, now = new Date();
        // 다른 기기에서 더 많이 읽었으면 그 기록을 지킨다 ('처음부터 다시 읽기'는 fresh로 온다)
        if (!b.fresh && int(b.p, 6) < (old.p || 0)) return old;
        const next = { p: int(b.p, 6), w: six(b.w, 99), t: six(b.t, 3600), g: [1, 2, 3, 4].filter(k => (Array.isArray(b.g) && b.g.includes(k)) || (!b.fresh && (old.g || []).includes(k))), n: old.n || 0, at: now };
        const e = Array.isArray(b.e) ? b.e : b.fresh ? null : old.e;
        if (e) next.e = [0, 1, 2, 3].map(i => int(e[i], 99));
        const m = Array.isArray(b.m) ? b.m : b.fresh ? null : old.m;
        if (m) next.m = [0, 1, 2, 3].map(i => Array.isArray(m[i]) ? [...new Set(m[i].slice(0, 20).map(v => int(v, 624)))] : []);
        next.c = next.p === 6 && next.g.length === 4;
        if (old.first) next.first = old.first;
        // 틀린 것(m)을 남기기 전에 읽은 책은 다시 끝까지 읽으면 그 기록으로 바꾼다
        if (next.c && !old.c) { next.n++; if (!next.first || !next.first.m) next.first = { at: now, w: next.w, t: next.t, ...(next.e && { e: next.e }), ...(next.m && { m: next.m }) }; }
        await Progress.updateOne({ _id: id }, { $set: { ['books.' + book]: next, at: now } }, { upsert: true });
        return next;
      });
      res.json({ ok: true, book: saved });
    } catch (err) {
      console.error('[intro12/save]', err.message);
      res.status(500).json({ ok: false, message: '서버 오류' });
    }
  });

  // 선생님용: 우리 센터의 초1·초2는 모두, 다른 학년은 읽은 기록이 있는 학생만
  app.get('/api/admin/intro12/progress', requireAdminLogin, async (req, res) => {
    try {
      const f = await getAdminAcademyFilter(req);
      if (f === undefined) return res.status(403).json({ ok: false, message: '권한 없음' });
      const pick = 'grade name academyName status';
      let users, docs;
      if (f) {
        users = await User.find({ academyName: f.academyName, deleted: { $ne: true } }).select(pick).lean();
        docs = await Progress.find({ _id: { $in: users.map(u => u._id) } }).lean();
      } else { // 본사: 기록이 있는 학생을 최근 순서로
        docs = await Progress.find({}).sort({ at: -1 }).limit(500).lean();
        users = await User.find({ _id: { $in: docs.map(d => d._id) }, deleted: { $ne: true } }).select(pick).lean();
      }
      const by = new Map(docs.map(d => [String(d._id), d]));
      const students = users.map(u => ({ grade: u.grade, name: u.name, academyName: u.academyName, on: u.status === 'approved', d: by.get(String(u._id)) }))
        .filter(s => s.d || (s.on && /^초[12]$/.test(s.grade || '')))
        .map(({ d, on, ...s }) => ({ ...s, at: d ? d.at : null, books: d ? d.books : {} }));
      res.set('Cache-Control', 'no-store').json({ ok: true, all: !f, students });
    } catch (err) {
      console.error('[intro12/progress]', err.message);
      res.status(500).json({ ok: false, message: '서버 오류' });
    }
  });

  // 책 이름 → 권·화·제목. 묶음 책(intro12_vol*.html)에 담긴 차례와 책 자료의 제목을 그대로 읽는다
  let catalog = null;
  function books() {
    if (catalog) return catalog;
    const dir = path.join(__dirname, 'public', 'creative-book'), map = {};
    for (let vol = 1; fs.existsSync(path.join(dir, `intro12_vol${vol}.html`)); vol++) {
      const ids = [...fs.readFileSync(path.join(dir, `intro12_vol${vol}.html`), 'utf8').matchAll(/intro12\/([a-z]+\d{2})\.js/g)].map(m => m[1]).filter(id => id !== 'intro12');
      ids.forEach((id, i) => {
        const t = fs.readFileSync(path.join(dir, 'intro12', id + '.js'), 'utf8').match(/title:'([^']+)'/);
        map[id] = { vol, no: i + 1, title: t ? t[1] : id };
      });
    }
    return (catalog = map);
  }

  // 관리자 데이터 화면(BRAIN창작도서입문 탭): 학생이 읽은 이야기 한 편 = 한 줄
  // 오답률 = 틀린 횟수 ÷ (맞힌 수 + 틀린 횟수). 끝까지 읽은 책은 처음 끝냈을 때 기록 (돋보기 리포트와 같은 기준)
  app.get('/api/admin/intro12/list', requireAdminLogin, async (req, res) => {
    try {
      const f = await getAdminAcademyFilter(req);
      if (f === undefined) return res.status(403).json({ ok: false, message: '권한 없음' });
      const text = k => (typeof req.query[k] === 'string' ? req.query[k].trim().toLowerCase() : '');
      const has = (v, k) => String(v || '').toLowerCase().includes(text(k));
      const pick = 'grade name academyName';
      let users, docs;
      if (f) {
        users = await User.find({ academyName: f.academyName, deleted: { $ne: true } }).select(pick).lean();
        docs = await Progress.find({ _id: { $in: users.map(u => u._id) } }).lean();
      } else {
        docs = await Progress.find({}).lean();
        users = await User.find({ _id: { $in: docs.map(d => d._id) }, deleted: { $ne: true } }).select(pick).lean();
      }
      const by = new Map(users.map(u => [String(u._id), u])), cat = books(), rows = [];
      const SIZE = [6, 5, 5, 4, 3]; // 본문 문제, 빈칸, 낱말 찾기, 순서, 줄거리의 문항 수 (모든 이야기가 같다)
      const rate = (right, miss) => (right + miss ? 100 - Math.floor(right / (right + miss) * 100) : null);
      for (const d of docs) {
        const u = by.get(String(d._id));
        if (!u || !has(u.name, 'search') || !has(u.grade, 'grade') || (!f && !has(u.academyName, 'academy'))) continue;
        for (const [id, r] of Object.entries(d.books || {})) {
          if (!cat[id]) continue;
          const done = r.n > 0, v = done && r.first ? r.first : r, miss = [(v.w || []).reduce((a, b) => a + b, 0)], right = [v === r.first ? 6 : r.p || 0];
          for (let k = 1; k <= 4; k++) {
            const on = v.e && (done || (r.g || []).includes(k));
            right.push(on ? SIZE[k] : null); miss.push(on ? v.e[k - 1] || 0 : null);
          }
          const rec = Object.keys((d.rec && d.rec[id]) || {}).length;
          if (!done && !right[0] && !miss[0] && !rec) continue; // 열어 보기만 한 책
          const sum = a => a.reduce((x, y) => x + (y || 0), 0);
          rows.push({
            sid: String(u._id), rec, grade: u.grade, name: u.name, academyName: u.academyName || '', book: id, ...cat[id],
            rates: right.map((n, i) => (n == null ? null : rate(n, miss[i]))), miss, total: rate(sum(right), sum(miss)), wrong: sum(miss),
            time: sum(v.t || []), done, p: r.p || 0, g: (r.g || []).length, at: v.at || r.at
          });
        }
      }
      const dir = req.query.dir === 'asc' ? 1 : -1, ko = k => (a, b) => String(a[k]).localeCompare(String(b[k]), 'ko');
      const sorts = {
        date: (a, b) => new Date(a.at) - new Date(b.at), grade: ko('grade'), name: ko('name'), academy: ko('academyName'),
        vol: (a, b) => a.vol - b.vol || a.no - b.no, total: (a, b) => (a.total ?? -1) - (b.total ?? -1)
      };
      const by1 = sorts[req.query.sort] || sorts.date;
      rows.sort((a, b) => dir * by1(a, b) || new Date(b.at) - new Date(a.at));
      const off = int(req.query.offset, 1e6), lim = int(req.query.limit, 200) || 10;
      res.set('Cache-Control', 'no-store').json({ ok: true, total: rows.length, items: rows.slice(off, off + lim) });
    } catch (err) {
      console.error('[intro12/list]', err.message);
      res.status(500).json({ ok: false, message: '서버 오류' });
    }
  });

  // ── 소리 내어 읽기: 낭독 듣기, 녹음 저장, 선생님 내려받기 ──
  const spot = q => { // 책과 화를 확인한다
    const book = String(q.book || ''), scene = Number(q.scene);
    return Object.prototype.hasOwnProperty.call(books(), book) && Number.isInteger(scene) && scene >= 0 && scene <= 5 ? { book, scene } : null;
  };
  const shelf = {};
  function story(id) { // 책 자료 파일을 그대로 읽는다
    if (!shelf[id]) vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'public', 'creative-book', 'intro12', id + '.js'), 'utf8'), { INTRO12: { add: (k, b) => { shelf[k] = b; } } });
    return shelf[id];
  }
  const readAll = async key => {
    const st = await blobStore.stream(key);
    if (!st) return null;
    const parts = [];
    for await (const c of st) parts.push(c);
    return Buffer.concat(parts);
  };
  // 아이패드는 소리를 나누어 달라고(Range) 하므로 그에 맞춰 보낸다
  function sendSound(req, res, buf, type) {
    res.set({ 'Content-Type': type, 'Accept-Ranges': 'bytes' });
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (!m || (!m[1] && !m[2])) return res.end(buf);
    const from = m[1] ? +m[1] : Math.max(0, buf.length - +m[2]), to = m[1] && m[2] ? Math.min(+m[2], buf.length - 1) : buf.length - 1;
    if (from > to) return res.status(416).set('Content-Range', `bytes */${buf.length}`).end();
    res.status(206).set('Content-Range', `bytes ${from}-${to}/${buf.length}`).end(buf.subarray(from, to + 1));
  }

  // 낭독: 의미단위마다 쉬어 읽는 AI 음성(브레인입문과 같은 목소리). 처음 한 번만 만들고 저장소에 두고 쓴다
  const making = new Map();
  async function makeVoice(key, input) {
    const r = await openai.audio.speech.create({ model: 'gpt-4o-mini-tts', voice: 'nova', input, speed: 0.88 });
    const buf = Buffer.from(await r.arrayBuffer());
    await blobStore.put(key, buf, 'audio/mpeg').catch(e => console.warn('[intro12/tts] 보관 실패', e.message));
    return buf;
  }
  app.get('/api/intro12/tts', async (req, res) => {
    try {
      const at = spot(req.query);
      if (!at) return res.status(400).json({ ok: false, message: '책 정보가 올바르지 않습니다.' });
      const B = story(at.book), lines = B.cut ? B.cut[at.scene] : B.scenes[at.scene].text;
      const input = lines.map(t => t.replace(/[\[\]“”‘’]/g, '').split('|').map(u => u.trim().replace(/,$/, '')).join(', , ')).join('\n');
      const key = `intro12-tts/${at.book}_${at.scene + 1}_${crypto.createHash('md5').update(input).digest('hex').slice(0, 8)}.mp3`;
      let buf = await readAll(key);
      if (!buf) {
        if (!making.has(key)) making.set(key, makeVoice(key, input).finally(() => making.delete(key)));
        buf = await making.get(key);
      }
      res.set('Cache-Control', 'public, max-age=86400');
      sendSound(req, res, buf, 'audio/mpeg');
    } catch (err) {
      console.error('[intro12/tts]', err.message);
      res.status(500).json({ ok: false, message: '낭독을 만들지 못했습니다.' });
    }
  });

  // 어느 기기에서 녹음해도(webm, mp4) 모두 mp4로 바꾸어 저장한다
  const toMp4 = async raw => {
    const f = path.join(os.tmpdir(), 'intro12rec_' + crypto.randomUUID()), out = f + '.mp4';
    try {
      await fs.promises.writeFile(f, raw);
      await new Promise((ok, no) => {
        const p = spawn('ffmpeg', ['-y', '-i', f, '-t', '190', '-vn', '-ac', '1', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', out]);
        let log = '';
        p.stderr.on('data', d => { log = (log + d).slice(-300); });
        p.on('error', no);
        p.on('close', c => (c === 0 ? ok() : no(new Error('ffmpeg ' + c + ' ' + log))));
      });
      return await fs.promises.readFile(out);
    } finally {
      fs.promises.unlink(f).catch(() => {}); fs.promises.unlink(out).catch(() => {});
    }
  };
  app.post('/api/intro12/rec', express.raw({ type: ['audio/*', 'video/*'], limit: '20mb' }), async (req, res) => {
    try {
      const at = spot(req.query);
      if (!at || !Buffer.isBuffer(req.body) || !req.body.length) return res.status(400).json({ ok: false, message: '녹음이 올바르지 않습니다.' });
      const id = await studentId(req, req.query);
      if (!id) return res.status(404).json({ ok: false, message: '학생을 찾을 수 없습니다.' });
      const buf = await toMp4(req.body), field = `rec.${at.book}.${at.scene}`, now = new Date();
      const key = `intro12-rec/${id}/${at.book}_${at.scene + 1}_${now.getTime()}.mp4`;
      await blobStore.put(key, buf, 'audio/mp4');
      const old = await Progress.findOneAndUpdate({ _id: id }, { $set: { [field]: { key, size: buf.length, at: now } } }, { upsert: true }).lean();
      const was = old && old.rec && old.rec[at.book] && old.rec[at.book][at.scene];
      if (was) blobStore.del(was.key).catch(() => {});
      res.json({ ok: true });
    } catch (err) {
      console.error('[intro12/rec]', err.message);
      res.status(500).json({ ok: false, message: '녹음을 저장하지 못했습니다.' });
    }
  });

  // 선생님: 한 이야기의 녹음 (우리 센터 학생만)
  async function recsFor(req, res) {
    const f = await getAdminAcademyFilter(req), sid = String(req.query.sid || ''), book = String(req.query.book || '');
    if (f === undefined) { res.status(403).json({ ok: false, message: '권한 없음' }); return null; }
    if (!mongoose.isValidObjectId(sid) || !Object.prototype.hasOwnProperty.call(books(), book)) { res.status(400).json({ ok: false, message: '정보가 올바르지 않습니다.' }); return null; }
    const u = await User.findOne({ _id: sid, deleted: { $ne: true }, ...(f || {}) }).select('grade name academyName').lean();
    if (!u) { res.status(403).json({ ok: false, message: '권한 없음' }); return null; }
    const d = await Progress.findById(sid).select('rec').lean();
    return { u, book, rec: (d && d.rec && d.rec[book]) || {} };
  }
  app.get('/api/admin/intro12/recordings', requireAdminLogin, async (req, res) => {
    try {
      const r = await recsFor(req, res);
      if (!r) return;
      const B = story(r.book);
      res.set('Cache-Control', 'no-store').json({ ok: true, title: B.title, items: Object.keys(r.rec).sort().map(k => ({ scene: +k, h: B.scenes[k].h, size: r.rec[k].size, at: r.rec[k].at })) });
    } catch (err) {
      console.error('[intro12/recordings]', err.message);
      res.status(500).json({ ok: false, message: '서버 오류' });
    }
  });
  app.get('/api/admin/intro12/recording', requireAdminLogin, async (req, res) => {
    try {
      const r = await recsFor(req, res);
      if (!r) return;
      const one = Object.prototype.hasOwnProperty.call(r.rec, String(req.query.scene)) && r.rec[req.query.scene], buf = one && await readAll(one.key);
      if (!buf) return res.status(404).json({ ok: false, message: '녹음 파일이 없습니다.' });
      const name = `${r.u.grade}_${r.u.name}_${story(r.book).title}_${+req.query.scene + 1}화.mp4`.replace(/[\\/:*?"<>|]/g, '');
      res.set('Cache-Control', 'no-store');
      if (!req.query.play) res.set('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(name)}`);
      sendSound(req, res, buf, 'audio/mp4');
    } catch (err) {
      console.error('[intro12/recording]', err.message);
      res.status(500).json({ ok: false, message: '서버 오류' });
    }
  });

  // 녹음은 브레인입문과 같이 6개월 뒤 지운다 (매일 03:25)
  async function clean(now = Date.now()) {
    const cut = new Date(now - 180 * 86400000);
    for await (const d of Progress.find({ rec: { $exists: true } }).select('rec').lean().cursor())
      for (const [book, r] of Object.entries(d.rec || {})) for (const [k, v] of Object.entries(r)) {
        if (new Date(v.at) >= cut) continue;
        await Progress.updateOne({ _id: d._id, [`rec.${book}.${k}.key`]: v.key }, { $unset: { [`rec.${book}.${k}`]: 1 } });
        await blobStore.del(v.key);
      }
  }
  if (cron) cron.schedule('25 3 * * *', () => clean().catch(e => console.error('[intro12 녹음 정리]', e.message)), { timezone: 'Asia/Seoul' });
  return { clean };
};
