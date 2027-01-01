// ⏳ 브레인문해력 타임캡슐 2027: 학생 한 명에 한 장 (다시 저장하면 고쳐진다). 본사 확성기 관리에서 목록·엑셀
const YEAR = 2027;
const CLOSE = Date.parse('2027-02-01T00:00:00+09:00'); // 2027년 1월 1일~31일 밤 12시까지 쓰고 고칠 수 있다
const LIMIT = { line: 80, message: 200 };

module.exports = (app, { mongoose, User, requireSuperAdmin, workbookVisionOcr }) => {
  const schema = new mongoose.Schema({
    year: Number,
    student: mongoose.Schema.Types.ObjectId,
    center: String, grade: String, name: String,
    goals: [String], plans: [String], message: String,
    createdAt: Date, updatedAt: Date
  }, { versionKey: false });
  schema.index({ year: 1, student: 1 }, { unique: true });
  const Capsule = mongoose.model('TimeCapsule', schema);

  const str = v => (typeof v === 'string' ? v.normalize('NFC').trim() : '');
  const line = v => str(v).replace(/\s*\n\s*/g, ' ').slice(0, LIMIT.line);
  const three = a => Array.from({ length: 3 }, (_, i) => line(Array.isArray(a) ? a[i] : ''));
  const sheet = b => ({ goals: three(b.goals), plans: three(b.plans), message: str(b.message).slice(0, LIMIT.message) });

  // 화면에 보이는 학생(학년+이름), 없으면 로그인한 학생
  async function findStudent(req, src) {
    const grade = typeof src.grade === 'string' ? src.grade.trim() : '', name = typeof src.name === 'string' ? src.name.trim() : '';
    const s = req.session && req.session.user;
    const q = grade && name ? { grade, name } : s && s._id ? { _id: String(s._id) } : null;
    return q && User.findOne({ ...q, deleted: { $ne: true } }).select('grade name academyName').lean();
  }
  const open = (req, res, next) => (Date.now() < CLOSE ? next() : res.status(403).json({ ok: false, message: '타임캡슐 쓰기는 1월 31일에 끝났어요.' }));
  const fail = (res, where, err, message) => {
    console.error(`❌ [time-capsule/${where}]`, err.message);
    res.status(500).json({ ok: false, message });
  };

  app.get('/api/time-capsule/mine', async (req, res) => {
    try {
      const u = await findStudent(req, req.query);
      if (!u) return res.status(404).json({ ok: false, message: '학생 정보를 확인할 수 없어요. 다시 로그인해 주세요.' });
      const c = await Capsule.findOne({ year: YEAR, student: u._id }).select('-_id goals plans message updatedAt').lean();
      res.set('Cache-Control', 'no-store').json({ ok: true, open: Date.now() < CLOSE, center: u.academyName || '', capsule: c });
    } catch (err) { fail(res, 'mine', err, '불러오지 못했어요.'); }
  });

  app.post('/api/time-capsule/save', open, async (req, res) => {
    try {
      const body = req.body || {}, s = sheet(body);
      if (![...s.goals, ...s.plans, s.message].every(Boolean)) return res.status(400).json({ ok: false, message: '빈칸을 모두 채워 주세요.' });
      const u = await findStudent(req, body);
      if (!u) return res.status(404).json({ ok: false, message: '학생 정보를 확인할 수 없어요. 다시 로그인해 주세요.' });
      const now = new Date();
      await Capsule.updateOne({ year: YEAR, student: u._id },
        { $set: { ...s, center: u.academyName || '', grade: u.grade, name: u.name, updatedAt: now }, $setOnInsert: { createdAt: now } }, { upsert: true });
      console.log(`⏳ [타임캡슐] 저장: ${u.academyName || '-'} · ${u.grade} ${u.name}`);
      res.json({ ok: true });
    } catch (err) { fail(res, 'save', err, '저장하지 못했어요. 잠시 후 다시 눌러 주세요.'); }
  });

  // 📷 손으로 쓴 계획서 사진 → 일곱 칸 (사진은 저장하지 않는다)
  app.post('/api/time-capsule/ocr', open, async (req, res) => {
    try {
      const img = req.body && req.body.imageBase64;
      if (typeof img !== 'string' || !/^data:image\/(jpeg|png|webp);base64,/.test(img)) return res.status(400).json({ ok: false, message: '사진이 올바르지 않아요.' });
      const r = await workbookVisionOcr({
        dataUrl: img, maxTokens: 3000,
        systemPrompt: `당신은 한글 손글씨 OCR 전문가입니다. 사진은 "브레인문해력 타임캡슐 2027 나의 목표 계획서" 한 장입니다.

양식 구조 (위에서 아래로):
- "1. 2027년, 꼭 이루고 싶은 3가지 목표!" 아래 칸 3개 → goals[0], goals[1], goals[2]
- "2. 목표를 이루기 위한 3가지 실천 계획!" 아래 칸 3개 → plans[0], plans[1], plans[2]
- "1년 후의 나에게 한마디!" 아래 큰 칸 1개 → message

원칙:
- 칸 안에 학생이 손으로 쓴 글자만 보이는 그대로 옮기세요. 인쇄된 제목, 번호, 그림 속 글자는 빼세요.
- 가장 중요한 규칙: 이것은 전사 작업입니다. 초등학생이 쓴 글이라 맞춤법이 자주 틀립니다. 틀린 글자도 반드시 틀린 그대로 옮기세요.
  (예: '일끼'라고 썼으면 '읽기'가 아니라 '일끼', '안대요'라고 썼으면 '안 돼요'가 아니라 '안대요'. 띄어쓰기도 쓴 그대로)
- 낱말의 뜻으로 짐작하지 말고 글자를 하나씩, 받침까지 모양대로 읽으세요. 안 보이는 부분을 문맥으로 지어내지 마세요.
- 도저히 알아볼 수 없는 글자는 그 자리에 □를 쓰세요. 뒷면이 비쳐 보이는 희미한 글자는 읽지 마세요.
- 빈 칸은 빈 문자열로 두고, 다음 칸의 글을 당겨 오지 마세요.
- goals와 plans의 한 칸은 한 줄 문자열로, message의 줄바꿈은 \\n으로 쓰세요.

다음 JSON 한 객체로만 답하세요:
{ "goals": ["","",""], "plans": ["","",""], "message": "" }`,
        userText: '이 계획서의 일곱 칸에 손으로 쓴 글을 칸 위치 그대로 옮겨 JSON으로 답해 주세요.'
      });
      const m = String(r.text || '').match(/\{[\s\S]*\}/);
      const s = sheet(JSON.parse(m ? m[0] : ''));
      res.json({ ok: true, ...s });
    } catch (err) { fail(res, 'ocr', err, '글씨를 읽지 못했어요. 밝은 곳에서 다시 찍어 주세요.'); }
  });

  // ── 본사: 목록, 엑셀 ──
  const pick = req => ({ year: YEAR, ...(typeof req.query.center === 'string' && req.query.center ? { center: req.query.center } : {}) });
  app.get('/api/super/time-capsule', requireSuperAdmin, async (req, res) => {
    try {
      const [rows, centers] = await Promise.all([
        Capsule.find(pick(req)).sort({ updatedAt: -1 }).select('-_id center grade name goals plans message updatedAt').lean(),
        Capsule.distinct('center', { year: YEAR })
      ]);
      res.set('Cache-Control', 'no-store').json({ ok: true, rows, centers: centers.filter(Boolean).sort() });
    } catch (err) { fail(res, 'list', err, '목록을 불러오지 못했습니다.'); }
  });
  app.get('/api/super/time-capsule-excel', requireSuperAdmin, async (req, res) => {
    try {
      const rows = await Capsule.find(pick(req)).sort({ center: 1, grade: 1, name: 1 }).lean();
      const wb = new (require('exceljs').Workbook)(), ws = wb.addWorksheet('타임캡슐 2027');
      ws.columns = [['센터', 24], ['학년', 8], ['이름', 12], ['목표 1', 32], ['목표 2', 32], ['목표 3', 32], ['실천 1', 32], ['실천 2', 32], ['실천 3', 32], ['1년 후의 나에게', 50], ['저장일시', 22]]
        .map(([header, width]) => ({ header, width }));
      for (const r of rows) ws.addRow([r.center, r.grade, r.name, ...three(r.goals), ...three(r.plans), r.message, r.updatedAt.toLocaleString('ko-KR', { timeZone: 'Asia/Seoul' })]);
      ws.eachRow((row, n) => { row.alignment = { vertical: n === 1 ? 'middle' : 'top', wrapText: true }; });
      ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E2A78' } };
      ws.views = [{ state: 'frozen', xSplit: 3, ySplit: 1 }];
      res.set({
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(`타임캡슐2027_${req.query.center || '전체'}.xlsx`)}`
      });
      await wb.xlsx.write(res);
      res.end();
    } catch (err) { fail(res, 'excel', err, '엑셀을 만들지 못했습니다.'); }
  });
};
