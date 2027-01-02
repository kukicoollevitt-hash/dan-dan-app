// ===== 센터별 시리즈 열기/닫기 =====
// Admin.closedSeries 에 "닫은 시리즈"만 저장한다. 비어 있으면 전부 열림(기본).
// 센터명 기준이라 선생님 계정이 여럿이거나 재계약으로 계정 문서가 새로 생겨도 이어진다.
// 학생의 부여 기록(assignedSeries/disabledSeries)은 건드리지 않고, 내려줄 때만 가린다 → 다시 열면 그대로 돌아온다.
const SERIES = [
  { value: 'BRAIN입문', name: '입문', desc: '쓰기문해' },
  { value: 'BRAIN은', name: 'ON', desc: '개념이해' },
  { value: 'BRAIN암', name: 'UP', desc: '응용적용' },
  { value: 'BRAIN빛', name: 'FIT', desc: '사고연결' },
  { value: 'BRAIN답', name: 'DEEP', desc: '심화추론' },
  { value: 'BRAIN비평', name: '비평', desc: '시사문해', defaultOn: true },
  { value: 'BRAIN한국사', name: '한국사', desc: '역사특강', defaultOn: true },
  { value: 'BRAIN세계사', name: '세계사', desc: '세계특강' },
  { value: 'BRAIN모고', name: '모고', desc: '문해모의고사', defaultOn: true },
  { value: 'BRAIN문법', name: '문법', desc: '현대문법', defaultOn: true },
  { value: 'BRAIN서술형', name: '내신문학', desc: '내신대비' },
  { value: 'BRAIN내신비문학', name: '내신비문학', desc: '내신대비' }
];
const VALUES = SERIES.map(s => s.value);
const DEFAULT_ON = new Set(SERIES.filter(s => s.defaultOn).map(s => s.value));
const norm = v => v === 'BRAIN심화' ? 'BRAIN답' : v;   // 옛 이름
const TTL = 30 * 1000;

module.exports = function ({ Admin, User }) {
  let cache = null, loadedAt = 0;
  async function load() {
    if (cache && Date.now() - loadedAt < TTL) return cache;
    const rows = await Admin.find({ userType: 'academy', deleted: { $ne: true }, 'closedSeries.0': { $exists: true } })
      .select('academyName academyAliases newRegistrationName closedSeries').lean();
    const map = new Map();
    for (const a of rows) {
      for (const n of new Set([a.academyName, a.newRegistrationName, ...(a.academyAliases || [])].filter(Boolean))) {
        map.set(n, new Set([...(map.get(n) || []), ...a.closedSeries]));
      }
    }
    cache = map; loadedAt = Date.now();
    return map;
  }
  // 조회에 실패하면 학생 로그인이 막히지 않도록 전부 열림으로 본다
  async function closedFor(academyName) {
    if (!academyName) return new Set();
    try { return (await load()).get(academyName) || new Set(); }
    catch (e) { console.error('[센터 시리즈] 조회 오류:', e.message); return new Set(); }
  }

  // 학생에게 실제로 보일 시리즈
  async function effective(user) {
    const assignedSeries = user.assignedSeries || [], disabledSeries = user.disabledSeries || [];
    const closed = await closedFor(user.academyName);
    if (!closed.size) return { assignedSeries, disabledSeries };
    return {
      assignedSeries: assignedSeries.filter(v => !closed.has(norm(v))),
      disabledSeries: [...new Set([...disabledSeries, ...[...closed].filter(v => DEFAULT_ON.has(v))])]
    };
  }
  // 부여 저장: 닫힌 시리즈는 새 값 대신 학생이 갖고 있던 값을 유지
  const keepClosed = (next, before, closed) =>
    [...next.filter(v => !closed.has(norm(v))), ...before.filter(v => closed.has(norm(v)))];

  function routes(app, requireSuperAdmin) {
    const center = async id => {
      const a = await Admin.findOne({ _id: String(id || ''), userType: 'academy' }).select('academyName academyAliases newRegistrationName').lean().catch(() => null);
      return a && a.academyName ? a : null;
    };
    app.get('/super/api/center-series', requireSuperAdmin, async (req, res) => {
      try {
        const a = await center(req.query.adminId);
        if (!a) return res.status(404).json({ success: false, message: '센터를 찾을 수 없습니다.' });
        cache = null;
        const closed = await closedFor(a.academyName);
        const names = [a.academyName, a.newRegistrationName, ...(a.academyAliases || [])].filter(Boolean);
        const users = await User.find({ academyName: { $in: names }, userType: 'academy', deleted: { $ne: true } }).select('assignedSeries disabledSeries').lean();
        res.json({ success: true, academyName: a.academyName, series: SERIES.map(s => ({
          ...s, open: !closed.has(s.value),
          students: users.filter(u => s.defaultOn ? !(u.disabledSeries || []).includes(s.value) : (u.assignedSeries || []).map(norm).includes(s.value)).length
        })) });
      } catch (err) {
        console.error('❌ 센터 시리즈 조회 오류:', err);
        res.status(500).json({ success: false, message: '시리즈를 불러오지 못했습니다.' });
      }
    });
    app.post('/super/api/center-series', requireSuperAdmin, async (req, res) => {
      try {
        const { adminId, open } = req.body || {};
        if (!Array.isArray(open) || open.some(v => !VALUES.includes(v))) return res.status(400).json({ success: false, message: '시리즈 값이 올바르지 않습니다.' });
        if (!open.length) return res.status(400).json({ success: false, message: '시리즈를 하나 이상 열어주세요.' });
        const a = await center(adminId);
        if (!a) return res.status(404).json({ success: false, message: '센터를 찾을 수 없습니다.' });
        const closedSeries = VALUES.filter(v => !open.includes(v));
        const same = { academyName: a.academyName, userType: 'academy' };
        await Admin.updateMany(same, { $set: { closedSeries } });
        cache = null;
        console.log('✅ 센터 시리즈 변경:', a.academyName, '→ 닫음:', closedSeries.join(', ') || '없음');
        res.json({ success: true, openCount: open.length, adminIds: (await Admin.find(same).select('_id').lean()).map(x => String(x._id)) });
      } catch (err) {
        console.error('❌ 센터 시리즈 저장 오류:', err);
        res.status(500).json({ success: false, message: '저장하지 못했습니다.' });
      }
    });
  }
  return { closedFor, effective, keepClosed, routes, total: VALUES.length };
};
