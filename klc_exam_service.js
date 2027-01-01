// 🏆 KLC 전국 교과문해력 경시대회 — 응시 기간·1회 응시·서버 채점·정답 보호
//  · 정답과 해설은 제출한 학생과 관리자에게만 내려준다(시험 파일 직접 열람 차단)
//  · 점수는 서버가 시험 원본으로 직접 계산한다(브라우저가 보낸 점수는 쓰지 않음)
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

// 📅 응시 기간(한국 시간, 시작일 0시 ~ 마지막 날 24시). 비워 두면 '준비 중'으로 잠긴다.
//    예) 1: { from: '2027-03-15', to: '2027-03-31' }
const KLC_PERIODS = {
  0: { from: '2027-01-25', to: '2027-01-31' },   // 1월 예비 경시대회
  1: { from: '', to: '' },   // 3월
  2: { from: '', to: '' },   // 6월
  3: { from: '', to: '' },   // 9월
  4: { from: '', to: '' },   // 12월
};
const SUBMIT_GRACE_MS = 90 * 60 * 1000;            // 마지막 날 자정 직전에 시작한 학생의 제출 여유
const DIVISION_GRADES = {
  elem: ['초1', '초2', '초3', '초4', '초5', '초6'],
  mid:  ['중1', '중2', '중3'],                      // 고등은 제외
};
const REVIEWERS = [{ grade: '초3', name: '김윤슬' }]; // 본사 시험 계정: 기간·학년·횟수 제한 없음, 순위에서 제외

const KEY_RE = /^klc_(mid_)?2027_(?:q([1-4])|pre)$/;
const parseKey = (k) => { const m = KEY_RE.exec(String(k || '').trim()); return m ? { key: m[0], division: m[1] ? 'mid' : 'elem', quarter: m[2] ? +m[2] : 0 } : null; };
const isReviewer = (u) => !!u && REVIEWERS.some(r => r.grade === u.grade && r.name === u.name);
const gradeOk = (u, k) => !!u && DIVISION_GRADES[k.division].includes(u.grade);
const isAdmin = (req) => !!(req.session && (req.session.admin || req.session.viewingBranch));
const isSuper = (req) => !!(req.session && req.session.admin && req.session.admin.isSuper);   // 본사. 센터 관리자는 기간 전 시험지를 볼 수 없다
const sessionUser = (req) => (req.session && req.session.user && req.session.user._id) ? req.session.user : null;

function periodState(quarter, now = Date.now(), periods = KLC_PERIODS) {
  const p = periods[quarter] || {};
  if (!p.from || !p.to) return { state: 'unset', from: '', to: '' };
  const a = Date.parse(p.from + 'T00:00:00+09:00');
  const b = Date.parse(p.to + 'T00:00:00+09:00') + 86400000;
  return { state: now < a ? 'before' : now < b ? 'open' : now < b + SUBMIT_GRACE_MS ? 'grace' : 'closed', from: p.from, to: p.to };
}

const _cache = {};
function loadExam(key) {
  const file = path.join(__dirname, 'public', 'monthly_exam_data', key + '.js');
  const mt = fs.statSync(file).mtimeMs;
  if (_cache[key] && _cache[key].mt === mt) return _cache[key].exam;
  const exam = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\s*window\.MONTHLY_EXAM_DATA\s*=\s*/, '').replace(/;\s*$/, ''));
  _cache[key] = { mt, exam };
  return exam;
}
const questionsOf = (exam) => exam.passages.flatMap(p => p.questions);
const stripAnswers = (exam) => ({ ...exam, answersHidden: true, passages: exam.passages.map(p => ({ ...p, questions: p.questions.map(({ answer, correct, wrong, ...q }) => q) })) });
const solutionOf = (exam) => Object.fromEntries(questionsOf(exam).map(q => [q.no, { answer: q.answer, correct: q.correct, wrong: q.wrong }]));

function grade(exam, answersIn) {
  const src = Array.isArray(answersIn) ? answersIn : [];
  const r = { totalScore: 0, correctCount: 0, areaScore: {}, areaMax: {}, subjectScores: [], answers: [], answerKey: [] };
  exam.passages.forEach(p => {
    let ok = 0;
    p.questions.forEach(q => {
      const v = Number(src[q.no - 1]);
      const user = Number.isInteger(v) && v >= 1 && v <= 5 ? v : null;
      r.answers[q.no - 1] = user; r.answerKey[q.no - 1] = q.answer;
      r.areaMax[q.type] = (r.areaMax[q.type] || 0) + q.score;
      r.areaScore[q.type] = r.areaScore[q.type] || 0;
      if (user === q.answer) { ok++; r.correctCount++; r.totalScore += q.score; r.areaScore[q.type] += q.score; }
    });
    r.subjectScores.push({ subject: p.subject, correct: ok, total: p.questions.length });
  });
  r.totalQuestions = r.answerKey.length;
  return r;
}

const schema = new mongoose.Schema({
  userId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  studentName:  { type: String, required: true, index: true },
  grade:        { type: String, required: true },
  academyName:  { type: String, default: '', index: true },
  examKey:      { type: String, required: true, index: true }, // 예: 'klc_2027_q1'
  quarter:      { type: Number, default: 1 },                  // 1~4 (3·6·9·12월), 0 = 예비(1월)
  round:        { type: Number, default: 1 },
  totalScore:   { type: Number, default: 0, index: true },
  correctCount: { type: Number, default: 0 },
  totalQuestions:{ type: Number, default: 0 },
  areaScore:    { type: mongoose.Schema.Types.Mixed, default: {} },
  areaMax:      { type: mongoose.Schema.Types.Mixed, default: {} },
  subjectScores:{ type: [mongoose.Schema.Types.Mixed], default: [] },
  answers:      { type: [mongoose.Schema.Types.Mixed], default: [] },
  answerKey:    { type: [Number], default: [] },
  durationSec:  { type: Number, default: 0 },                  // 동점 시 소요시간 짧은 순
  measuredSec:  { type: Number, default: 0 },                  // 화면에서 실제로 잰 시간(직접 적은 시간과 비교용)
  manualTime:   { type: Boolean, default: false },             // 시험지로 풀고 시간을 직접 적은 경우
  submittedAt:  { type: Date, default: Date.now, index: true },
  updatedAt:    { type: Date, default: Date.now },
}, { minimize: false });
schema.index({ userId: 1, examKey: 1 }, { unique: true });      // 학생·대회당 1건

const getModel = () => mongoose.models.KlcResult || mongoose.model('KlcResult', schema);

// 시험 데이터 파일 요청 가로채기 — 반드시 express.static 앞, 세션 뒤에 둔다
function dataGate() {
  return async (req, res, next) => {
    let p; try { p = path.posix.normalize(decodeURIComponent(req.path)); } catch (e) { return next(); }  // %5F, //, /./ 같은 우회도 잡는다
    const m = /^\/+monthly_exam_data\/(klc_[^/]*)\.js\/?$/i.exec(p);
    if (!m) return next();
    res.set('Cache-Control', 'no-store, private');
    res.type('application/javascript');
    const k = parseKey(m[1]);
    if (!k) return res.status(404).send('');
    try {
      const exam = loadExam(k.key);
      const send = (d) => res.send('window.MONTHLY_EXAM_DATA = ' + JSON.stringify(d) + ';');
      const u = sessionUser(req);
      const st = periodState(k.quarter).state, started = st !== 'unset' && st !== 'before';
      if (isAdmin(req) && !u && (started || isSuper(req))) return send(exam);
      const done = u ? await getModel().exists({ userId: u._id, examKey: k.key }) : null;
      if (done) return send(exam);
      if (st === 'open' || st === 'grace' || isReviewer(u)) return send(stripAnswers(exam));
      if (isAdmin(req) && (started || isSuper(req))) return send(exam);
      return res.send('window.KLC_DENIED = ' + JSON.stringify(periodState(k.quarter)) + ';');
    } catch (err) {
      console.error('[klc dataGate]', err);
      return res.status(500).send('');
    }
  };
}

function registerRoutes(app, { User }) {
  const KlcResult = getModel();
  // 세션 우선, 세션이 끊겼으면 이름·학년으로 조회(같은 이름은 '이름(N)'으로 구분되어 있음)
  const resolveIdent = async (src, req) => {
    const u = sessionUser(req); if (u) return u;
    const name = String(src.studentName || '').trim(), g = String(src.studentGrade || '').trim();
    if (!name || !g) return null;
    return User.findOne({ grade: g, name, deleted: { $ne: true } }).lean();
  };
  const canSeeAnswers = (req) => !!sessionUser(req) || isAdmin(req);

  // 분기별 상태: 기간·응시 여부·학년 해당 여부
  app.get('/api/klc/status', async (req, res) => {
    try {
      const ident = await resolveIdent(req.query, req);
      const rows = ident ? await KlcResult.find({ userId: ident._id }).select('examKey totalScore').lean() : [];
      const done = Object.fromEntries(rows.map(r => [r.examKey, r.totalScore]));
      const reviewer = isReviewer(ident), exams = {};
      for (const d of ['elem', 'mid']) for (const q of [0, 1, 2, 3, 4]) {
        const key = `klc_${d === 'mid' ? 'mid_' : ''}2027_${q ? 'q' + q : 'pre'}`, p = periodState(q);
        const eligible = reviewer || gradeOk(ident, { division: d });
        exams[key] = { ...p, done: key in done, eligible, canStart: eligible && (reviewer || (p.state === 'open' && !(key in done))) };
      }
      res.set('Cache-Control', 'no-store');
      return res.json({ ok: true, reviewer, hq: isSuper(req), exams });
    } catch (err) { console.error('[GET /api/klc/status]', err); return res.status(500).json({ ok: false, error: 'server_error' }); }
  });

  // 제출 → 서버 채점 → 저장(1회만)
  app.post('/api/klc/result', async (req, res) => {
    try {
      const b = req.body || {};
      const k = parseKey(b.examKey);
      if (!k) return res.status(400).json({ ok: false, error: 'bad_examKey' });
      if (!Array.isArray(b.answers)) return res.status(400).json({ ok: false, error: 'bad_answers' });
      const ident = await resolveIdent(b, req);
      if (!ident) return res.status(401).json({ ok: false, error: 'login_required' });
      // 로그인한 학생과 화면의 학생이 다르면 저장하지 않는다(공용 PC에서 남의 이름으로 저장 방지)
      const pn = String(b.studentName || '').trim(), pg = String(b.studentGrade || '').trim();
      if (pn && pg && (pn !== ident.name || pg !== ident.grade)) return res.status(409).json({ ok: false, error: 'student_mismatch' });
      const reviewer = isReviewer(ident);
      if (!reviewer) {
        if (isAdmin(req) && (b.viewAs === true || !sessionUser(req))) return res.status(403).json({ ok: false, error: 'view_as' });
        if (!gradeOk(ident, k)) return res.status(403).json({ ok: false, error: 'grade_not_allowed' });
      }
      const exam = loadExam(k.key);
      const reply = (doc, already) => res.json({ ok: true, already: !!already, result: doc, solution: solutionOf(exam) });
      if (!reviewer) {
        const old = await KlcResult.findOne({ userId: ident._id, examKey: k.key }).lean();
        if (old) return reply(old, true);
        const st = periodState(k.quarter).state;
        if (st !== 'open' && st !== 'grace') return res.status(403).json({ ok: false, error: 'not_open', state: st });
      }
      const limit = (exam.totalMinutes || 80) * 60;
      const sec = (v) => Math.max(0, Math.min(limit, parseInt(v, 10) || 0));
      const payload = {
        userId: ident._id, studentName: ident.name || '', grade: ident.grade || '',
        academyName: ident.academyName || ident.school || '',
        examKey: k.key, quarter: k.quarter, round: exam.round || 1,
        ...grade(exam, b.answers),
        durationSec: sec(b.durationSec), measuredSec: sec(b.measuredSec), manualTime: b.manualTime === true,
        submittedAt: new Date(), updatedAt: new Date(),
      };
      if (reviewer) {
        const doc = await KlcResult.findOneAndUpdate({ userId: ident._id, examKey: k.key }, { $set: payload }, { upsert: true, new: true }).lean();
        return reply(doc);
      }
      try {
        const doc = await KlcResult.create(payload);
        return reply(doc.toObject());
      } catch (e) {
        if (e && e.code === 11000) return reply(await KlcResult.findOne({ userId: ident._id, examKey: k.key }).lean(), true); // 동시에 두 번 눌림
        throw e;
      }
    } catch (err) { console.error('[POST /api/klc/result]', err); return res.status(500).json({ ok: false, error: 'server_error' }); }
  });

  // 본인 결과 조회
  app.get('/api/klc/my-result', async (req, res) => {
    try {
      res.set('Cache-Control', 'no-store');
      const k = parseKey(req.query.examKey);
      const ident = k ? await resolveIdent(req.query, req) : null;
      if (!ident) return res.json({ ok: true, result: null });
      const r = await KlcResult.findOne({ userId: ident._id, examKey: k.key }).lean();
      if (!r) return res.json({ ok: true, result: null, reviewer: isReviewer(ident) });
      if (!canSeeAnswers(req)) return res.json({ ok: true, result: null, needLogin: true });
      return res.json({ ok: true, result: r, solution: solutionOf(loadExam(k.key)), reviewer: isReviewer(ident) });
    } catch (err) { console.error('[GET /api/klc/my-result]', err); return res.status(500).json({ ok: false, error: 'server_error' }); }
  });

  // 전국 순위 (점수 높은 순 · 동점이면 소요시간 짧은 순 · 그다음 먼저 제출한 순)
  app.get('/api/klc/ranking', async (req, res) => {
    try {
      const k = parseKey(req.query.examKey);
      if (!k) return res.json({ ok: true, ranking: [], total: 0, me: null });
      const limit = Math.max(1, Math.min(500, parseInt(req.query.limit, 10) || 100));
      const ident = await resolveIdent(req.query, req);
      const showReviewer = isReviewer(ident);
      const rows = (await KlcResult.find({ examKey: k.key })
        .sort({ totalScore: -1, durationSec: 1, submittedAt: 1 })
        .select('studentName grade academyName totalScore correctCount totalQuestions durationSec submittedAt userId').lean())
        .filter(r => showReviewer || !isReviewer({ grade: r.grade, name: r.studentName }));
      let me = null;
      const ranked = rows.map((r, i) => {
        const mine = !!ident && String(r.userId) === String(ident._id);
        if (mine) me = { rank: i + 1, totalScore: r.totalScore, durationSec: r.durationSec };
        return { rank: i + 1, name: r.studentName, grade: r.grade, center: (r.academyName || '').replace(/^브레인문해력[_\s]*/, ''),
          totalScore: r.totalScore, correctCount: r.correctCount, totalQuestions: r.totalQuestions, durationSec: r.durationSec };
      });
      return res.json({ ok: true, total: ranked.length, me, ranking: ranked.slice(0, limit) });
    } catch (err) { console.error('[GET /api/klc/ranking]', err); return res.status(500).json({ ok: false, error: 'server_error' }); }
  });
}

module.exports = { dataGate, registerRoutes, _test: { periodState, grade, stripAnswers, loadExam, parseKey, KLC_PERIODS, getModel } };
