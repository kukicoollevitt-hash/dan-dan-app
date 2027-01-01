// BRAIN수해력(수해력 명탐정) 진행 기록: 다른 기기에서 이어 하기, 선생님이 보는 결과
// 학생 한 명 = 문서 한 개. _id가 학생 계정 번호라서 학년이 오르거나 이름을 고쳐도 기록이 그대로 이어진다.
// cases[L레벨C번호] = { ...지금 도전의 기록(public/suhae-sync.js 참고), at:마지막 저장,
//                      last:마지막으로 끝낸 도전의 기록, log:[끝낸 도전마다 { run, at, acc, pass, rates, score, ms }] }
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { clean, merge, finished } = require('./public/suhae-sync.js');

const PASS = 90; // 해결 기준 정답률 (학생 화면 computeStats와 같다)
const isTester = u => u.grade === '초3' && u.name === '김윤슬';

// 의뢰서 제목과 문항 수는 학생 화면 파일의 자료를 그대로 읽는다 (내용을 고치면 함께 바뀐다)
let catalog = null;
function cases() {
  if (catalog) return catalog;
  const html = fs.readFileSync(path.join(__dirname, 'public', 'suhaeryeok-detective.html'), 'utf8');
  const from = html.indexOf('  var CASE_L1C1 ='), to = html.indexOf('  function getCaseData(');
  if (from < 0 || to < from) throw new Error('수해력 자료를 찾지 못했습니다.');
  const box = {};
  vm.runInNewContext(html.slice(from, to), box);
  const map = {};
  for (const [k, d] of Object.entries(box)) {
    const m = /^CASE_(L([1-5])C(\d{1,2}))$/.exec(k);
    if (m) map[m[1]] = { lv: +m[2], no: +m[3], title: d.title, blanks: d.fills.reduce((n, f) => n + f.answers.length, 0), size: { fill: d.fills.length, main: d.paras.length, prob: d.problems.length },
      report: d.report.questions.map(q => ({ q: q.q.replace(/<[^>]+>/g, ''), model: q.model.replace(/<[^>]+>/g, '') })) };
  }
  return (catalog = map);
}

// 정답률: 한 번이라도 틀린 문항은 오답으로 센다 (학생 화면과 같은 계산)
function score(r, c) {
  const total = [c.blanks, c.size.main, c.size.prob], wrong = ['fill', 'main', 'prob'].map((k, i) => Math.min(total[i], Object.keys(r.stats[k]).length));
  const T = total.reduce((a, b) => a + b), W = wrong.reduce((a, b) => a + b), acc = Math.round((T - W) / T * 100);
  return { acc, pass: acc >= PASS, rates: total.map((t, i) => Math.round((t - wrong[i]) / t * 100)) };
}

module.exports = (app, { mongoose, User, requireAdminLogin, getAdminAcademyFilter }) => {
  const Progress = mongoose.models.SuhaeProgress || mongoose.model('SuhaeProgress', new mongoose.Schema({
    _id: mongoose.Schema.Types.ObjectId,
    cases: { type: mongoose.Schema.Types.Mixed, default: {} },
    at: Date
  }, { versionKey: false, minimize: false, autoCreate: false, autoIndex: false }));

  const fail = (res, where, err) => { console.error('[suhae/' + where + ']', err.message); res.status(500).json({ ok: false, message: '서버 오류' }); };

  // 화면에 보이는 학생(학년+이름)을 찾고, 없으면 로그인한 학생으로 본다 (다른 학습 저장과 같은 방식)
  async function student(req, src) {
    const grade = typeof src.grade === 'string' ? src.grade.trim() : '', name = typeof src.name === 'string' ? src.name.trim() : '';
    const s = req.session && req.session.user;
    const find = grade && name ? { grade, name } : s && s._id ? { _id: String(s._id) } : null;
    return find && User.findOne({ ...find, deleted: { $ne: true } }).select('grade name').lean();
  }
  const only = ({ last, log, at, ...now }) => now; // 학생 화면에는 지금 도전의 기록만 보낸다

  app.get('/api/suhae/my', async (req, res) => {
    try {
      const u = await student(req, req.query);
      if (!u) return res.status(404).json({ ok: false, message: '학생을 찾을 수 없습니다.' });
      const d = await Progress.findById(u._id).lean();
      res.set('Cache-Control', 'no-store').json({ ok: true, cases: Object.fromEntries(Object.entries((d && d.cases) || {}).map(([k, v]) => [k, only(v)])) });
    } catch (err) { fail(res, 'my', err); }
  });

  // 같은 학생의 저장이 겹쳐 오면 온 차례대로 하나씩 처리한다
  const waiting = new Map();
  const inTurn = (key, fn) => {
    const run = (waiting.get(key) || Promise.resolve()).then(fn, fn);
    waiting.set(key, run);
    const done = () => { if (waiting.get(key) === run) waiting.delete(key); };
    run.then(done, done);
    return run;
  };

  app.post('/api/suhae/save', async (req, res) => {
    try {
      const b = req.body || {}, key = String(b.key || ''), all = cases();
      if (!Object.prototype.hasOwnProperty.call(all, key)) return res.status(400).json({ ok: false, message: '의뢰서 정보가 올바르지 않습니다.' });
      const u = await student(req, b);
      if (!u) return res.status(404).json({ ok: false, message: '학생을 찾을 수 없습니다.' });
      const c = all[key], saved = await inTurn(String(u._id), async () => {
        const d = await Progress.findById(u._id).select('cases.' + key).lean(), old = d && d.cases && d.cases[key], now = new Date();
        const next = merge(clean(b.data, c.size), old && clean(old, c.size));
        const keep = { log: (old && old.log) || [] };
        if (old && old.last) keep.last = old.last;
        if (finished(next) && !keep.log.some(l => l.run === next.run)) { // 이번 도전을 처음 끝냈다
          keep.log = [...keep.log, { run: next.run, at: now, ...score(next, c), score: next.report.total ?? null, ms: next.stats.readMs }].slice(-30);
          keep.last = { ...next, at: now };
        }
        await Progress.updateOne({ _id: u._id }, { $set: { ['cases.' + key]: { ...next, ...keep, at: now }, at: now } }, { upsert: true });
        return next;
      });
      res.json({ ok: true, data: saved });
    } catch (err) { fail(res, 'save', err); }
  });

  // 본사 시험 계정의 '전체 초기화'만 허용한다
  app.post('/api/suhae/reset', async (req, res) => {
    try {
      const u = await student(req, req.body || {});
      if (!u || !isTester(u)) return res.status(403).json({ ok: false, message: '시험 계정만 초기화할 수 있습니다.' });
      await inTurn(String(u._id), () => Progress.deleteOne({ _id: u._id }));
      res.json({ ok: true });
    } catch (err) { fail(res, 'reset', err); }
  });

  // 선생님: 의뢰서 하나 = 한 줄. 끝낸 적이 있으면 마지막으로 끝낸 도전, 아니면 지금 어디까지 했는지
  app.get('/api/admin/suhae/list', requireAdminLogin, async (req, res) => {
    try {
      const f = await getAdminAcademyFilter(req);
      if (f === undefined) return res.status(403).json({ ok: false, message: '권한 없음' });
      const q = k => (typeof req.query[k] === 'string' ? req.query[k].trim().toLowerCase() : ''), has = (v, k) => String(v || '').toLowerCase().includes(q(k));
      const docs = await Progress.find(f ? { _id: { $in: await User.find({ ...f, deleted: { $ne: true } }).distinct('_id') } } : {}).lean();
      const users = await User.find({ _id: { $in: docs.map(d => d._id) }, deleted: { $ne: true } }).select('grade name academyName').lean();
      const by = new Map(users.map(u => [String(u._id), u])), all = cases(), rows = [], n = a => a.filter(Boolean).length;
      for (const d of docs) {
        const u = by.get(String(d._id));
        if (!u || !has(u.name, 'search') || !has(u.grade, 'grade') || (!f && !has(u.academyName, 'academy'))) continue;
        for (const [key, r] of Object.entries(d.cases || {})) {
          const c = all[key];
          if (!c) continue;
          const log = r.log || [], end = log[log.length - 1], again = !!end && r.run > end.run, s = end || {};
          const step = !r.clue.every(Boolean) ? `단서 ${n(r.clue)}/4` : !r.fill.every(Boolean) ? `사건 조사 ${n(r.fill)}/${c.size.fill}` : !r.main.every(Boolean) ? `지문 읽기 ${n(r.main)}/${c.size.main}` : !r.prob.every(Boolean) ? `문제 ${n(r.prob)}/${c.size.prob}` : r.report.graded ? '보고서 다시 쓰기' : '보고서 쓰기';
          rows.push({ sid: String(u._id), grade: u.grade, name: u.name, academyName: u.academyName || '', lv: c.lv, no: c.no, title: c.title,
            done: !!end, again, step, tries: log.length, acc: s.acc ?? null, pass: !!s.pass, rates: s.rates || [null, null, null], score: s.score ?? null, ms: s.ms || 0, at: end && !again ? end.at : r.at });
        }
      }
      const dir = req.query.dir === 'asc' ? 1 : -1, ko = k => (a, b) => String(a[k]).localeCompare(String(b[k]), 'ko');
      const sorts = { date: (a, b) => new Date(a.at) - new Date(b.at), grade: ko('grade'), name: ko('name'), academy: ko('academyName'), case: (a, b) => a.lv - b.lv || a.no - b.no, acc: (a, b) => (a.acc ?? -1) - (b.acc ?? -1), score: (a, b) => (a.score ?? -1) - (b.score ?? -1) };
      const pick = Object.prototype.hasOwnProperty.call(sorts, req.query.sort) ? sorts[req.query.sort] : sorts.date;
      rows.sort((a, b) => dir * pick(a, b) || new Date(b.at) - new Date(a.at));
      const off = Math.max(0, parseInt(req.query.offset, 10) || 0), lim = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 10));
      res.set('Cache-Control', 'no-store').json({ ok: true, hq: !f, total: rows.length, items: rows.slice(off, off + lim) });
    } catch (err) { fail(res, 'list', err); }
  });

  // 선생님: 한 학생의 기록 전체 (리포트 화면)
  app.get('/api/admin/suhae/student', requireAdminLogin, async (req, res) => {
    try {
      const f = await getAdminAcademyFilter(req), sid = String(req.query.sid || '');
      if (f === undefined) return res.status(403).json({ ok: false, message: '권한 없음' });
      const u = mongoose.isValidObjectId(sid) && await User.findOne({ ...(f || {}), _id: sid, deleted: { $ne: true } }).select('grade name academyName').lean();
      if (!u) return res.status(403).json({ ok: false, message: '권한 없음' });
      const d = await Progress.findById(sid).lean();
      res.set('Cache-Control', 'no-store').json({ ok: true, student: { grade: u.grade, name: u.name, academyName: u.academyName || '' }, cases: (d && d.cases) || {} });
    } catch (err) { fail(res, 'student', err); }
  });
};
module.exports.cases = cases; // 보고서 채점(suhae-grade.js)도 같은 자료를 쓴다
module.exports._test = { cases, score };
