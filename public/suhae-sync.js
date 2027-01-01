// 수해력 명탐정: 한 의뢰서의 진행 기록을 정리하고 합치는 규칙 (학생 화면과 서버가 같은 파일을 쓴다)
// 기록 = { run:몇 번째 도전(0부터), clue[4], fill[문단], main[문단], prob[5]: 푼 것 true,
//          stats:{ fill, main, prob: { 문항: {c:틀린 횟수, picks:[고른 오답]} }, readMs }, report:{ k:고친 차례, ans, scores, total, graded, done } }
(function (root, make) {
  if (typeof module === 'object' && module.exports) module.exports = make(); else root.SuhaeSync = make();
})(typeof self !== 'undefined' ? self : this, function () {
  const KEYS = { fill: /^p\d_\d$/, main: /^\d$/, prob: /^\d$/ };
  const int = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v)) || 0));
  const text = (v, max) => (v == null ? '' : String(v)).slice(0, max);
  const flags = (a, n) => Array.from({ length: n }, (_, i) => Array.isArray(a) && a[i] === true);

  // 정해진 모양만 남긴다
  function clean(r, size) {
    r = r && typeof r === 'object' ? r : {};
    const stats = { readMs: int(r.stats && r.stats.readMs, 6 * 3600000) };
    for (const sec of Object.keys(KEYS)) {
      stats[sec] = {};
      for (const [k, e] of Object.entries((r.stats && r.stats[sec]) || {})) {
        if (!KEYS[sec].test(k)) continue;
        const c = int(typeof e === 'number' ? e : e && e.c, 999);
        if (c) stats[sec][k] = { c, picks: (e && Array.isArray(e.picks) ? e.picks : []).slice(0, 8).map(p => text(p, 200)) };
      }
    }
    const o = r.report && typeof r.report === 'object' ? r.report : {}, report = { k: int(o.k, 9999), ans: (Array.isArray(o.ans) ? o.ans : []).slice(0, 4).map(a => text(a, 3000)), done: o.done === true };
    if (o.graded === true) report.graded = true;
    if (Array.isArray(o.scores)) report.scores = o.scores.slice(0, 4).map(s => ({ score: int(s && s.score, 100), feedback: text(s && s.feedback, 300) }));
    if (typeof o.total === 'number') report.total = int(o.total, 100);
    return { run: int(r.run, 999), clue: flags(r.clue, 4), fill: flags(r.fill, size.fill), main: flags(r.main, size.main), prob: flags(r.prob, size.prob), stats, report };
  }

  // 두 기기의 기록 합치기: 나중 도전이 이기고, 같은 도전이면 푼 것과 틀린 것을 모두 남긴다
  function merge(a, b) {
    if (!a || !b) return a || b;
    const clue = a.clue.map((v, i) => v || b.clue[i]);
    if (a.run !== b.run) return { ...(a.run > b.run ? a : b), clue };
    const or = k => a[k].map((v, i) => v || b[k][i]), stats = { readMs: Math.max(a.stats.readMs, b.stats.readMs) };
    for (const sec of Object.keys(KEYS)) {
      stats[sec] = {};
      for (const k of new Set([...Object.keys(a.stats[sec]), ...Object.keys(b.stats[sec])])) {
        const x = a.stats[sec][k] || { c: 0, picks: [] }, y = b.stats[sec][k] || { c: 0, picks: [] };
        stats[sec][k] = { c: Math.max(x.c, y.c), picks: [...new Set([...x.picks, ...y.picks])].slice(0, 8) };
      }
    }
    const weight = r => r.k * 10 + (r.done ? 2 : r.graded ? 1 : 0);
    return { run: a.run, clue, fill: or('fill'), main: or('main'), prob: or('prob'), stats, report: weight(b.report) > weight(a.report) ? b.report : a.report };
  }

  const finished = r => r.fill.every(Boolean) && r.main.every(Boolean) && r.prob.every(Boolean) && r.report.done;
  return { clean, merge, finished };
});
