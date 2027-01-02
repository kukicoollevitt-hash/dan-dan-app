// ===== 센터용 교재·홍보몰 신청내역 (보기 전용) + 신청 창의 센터 검색 목록 =====
// 신청서의 센터명이 직접 입력이던 시절의 기록은 표기가 제각각이라
//   ① 센터명 정확히 일치 → ② 신청 연락처 = 센터 계정 연락처 → ③ 표기만 다른 이름(후보가 딱 1곳일 때)
// 순서로 센터를 찾는다. 어느 센터인지 확실하지 않으면 아무 센터에도 보여주지 않는다.
const PREFIX = '브레인문해력_';
// 오타라 위 규칙으로 못 찾는 옛 신청
const TYPO = { '은평뉴타은센타': '브레인문해력_은평뉴타운센터' };

const nfc = s => String(s || '').normalize('NFC').trim();
const digits = s => String(s || '').replace(/\D/g, '');
const core = s => nfc(s).replace(/브레인\s*문해[력원]/g, '').replace(/[\s_\-]/g, '').replace(/(센터점|센터|센타|점|학원)$/, '');

function buildMatcher(admins) {
  const exact = new Map(), phones = new Map(), centers = new Set();
  for (const a of admins) {
    const name = nfc(a.academyName);
    if (!name) continue;
    centers.add(name);
    exact.set(name, name);
  }
  for (const a of admins) {
    const name = nfc(a.academyName);
    if (!name) continue;
    for (const al of [...(a.academyAliases || []), a.newRegistrationName]) {
      const k = nfc(al);
      if (k && !exact.has(k)) exact.set(k, name);
    }
    const p = digits(a.phone);
    if (p.length >= 10) phones.set(p, (phones.get(p) || new Set()).add(name));
  }
  const list = [...centers].map(name => ({ name, core: core(name) }));
  return order => {
    const b = nfc(order.branchName);
    if (exact.has(b)) return exact.get(b);
    if (TYPO[b]) return TYPO[b];
    const byPhone = phones.get(digits(order.phone));
    if (byPhone && byPhone.size === 1) return [...byPhone][0];
    const c = core(b);
    if (c.length < 2) return null;
    let hit = list.filter(x => x.core === c);
    if (!hit.length) hit = list.filter(x => x.core.endsWith(c));
    return hit.length === 1 ? hit[0].name : null;
  };
}

function textbookItem(it) {
  let issue;
  if (it.bookType === '브레인비평') issue = `${it.issueNumber}월호`;
  else if (it.bookType === '특강교재') issue = '기본+심화 통합';
  else if (['문해어휘학습장', '창작독서입문'].includes(it.bookType)) issue = `${it.issueNumber}권`;
  else if (it.bookType === '과목별교재') issue = it.subjectName || '';
  else issue = `${it.issueNumber}호`;
  return { name: [it.bookType, it.series, issue].filter(Boolean).join(' · '), qty: it.quantity, amount: it.quantity * it.unitPrice };
}

// 금액은 신청할 때 화면에서 안내한 금액과 같게 계산한다
function view(o, kind) {
  const items = (o.items || []).map(it => kind === 'textbook' ? textbookItem(it)
    : { name: [it.categoryName, it.itemName].filter(Boolean).join(' · '), qty: it.quantity, amount: it.quantity * it.unitPrice });
  const sum = items.reduce((s, it) => s + it.amount, 0);
  const is2027 = o.priceYear === 2027;
  const vat = kind === 'textbook' && !is2027 ? Math.round(sum * 0.1) : 0;
  const shipping = is2027 ? 5000 : 3000;
  return {
    id: String(o._id), createdAt: o.createdAt, applicantName: o.applicantName, phone: o.phone,
    address: [o.address, o.addressDetail].filter(Boolean).join(' '),
    items, qty: items.reduce((s, it) => s + it.qty, 0), sum, vat, shipping, total: sum + vat + shipping,
    canceled: o.status === '취소'
  };
}

module.exports = function (app, { Admin, TextbookOrder, PromotionOrder, getAdminAcademyFilter }) {
  const loadAdmins = () => Admin.find({ deleted: { $ne: true }, userType: 'academy' })
    .select('academyName academyAliases newRegistrationName phone').lean();
  const myNames = async req => {
    const f = await getAdminAcademyFilter(req);
    if (!f) return [];
    return (f.academyName.$in || [f.academyName]).map(nfc);
  };

  // 신청 창의 센터 검색 목록 (센터명만) + 로그인한 센터
  app.get('/api/center-orders/centers', async (req, res) => {
    try {
      const admins = await loadAdmins();
      const names = new Set(admins.map(a => nfc(a.academyName)).filter(n => n.startsWith(PREFIX)));
      const mine = (await myNames(req))[0] || '';
      if (mine) names.add(mine);
      res.json({ ok: true, mine, centers: [...names].sort((a, b) => a.localeCompare(b, 'ko')) });
    } catch (err) {
      console.error('❌ 센터 검색 목록 오류:', err);
      res.status(500).json({ ok: false, message: '센터 목록을 불러오지 못했습니다.' });
    }
  });

  // 로그인한 센터의 신청내역만
  app.get('/api/center-orders/mine', async (req, res) => {
    try {
      const names = await myNames(req);
      if (!names.length) return res.status(403).json({ ok: false, message: '센터 계정으로 로그인한 뒤 확인해주세요.' });
      const match = buildMatcher(await loadAdmins());
      const [tb, pr] = await Promise.all([
        TextbookOrder.find().sort({ createdAt: -1 }).lean(),
        PromotionOrder.find().sort({ createdAt: -1 }).lean()
      ]);
      const own = o => names.includes(match(o));
      res.set('Cache-Control', 'no-store');
      res.json({ ok: true, center: names[0],
        textbook: tb.filter(own).map(o => view(o, 'textbook')),
        promotion: pr.filter(own).map(o => view(o, 'promotion')) });
    } catch (err) {
      console.error('❌ 센터 신청내역 조회 오류:', err);
      res.status(500).json({ ok: false, message: '신청내역을 불러오지 못했습니다.' });
    }
  });
};
module.exports.buildMatcher = buildMatcher;
