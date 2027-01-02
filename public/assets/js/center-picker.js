// 신청 창 센터명 검색·선택 (교재신청·홍보몰 공용). #branchName 은 목록에서 고른 이름만 담긴다.
(function () {
  const input = document.getElementById('branchName');
  const short = s => s.replace(/^브레인문해력_/, '');
  const norm = s => s.normalize('NFC').replace(/\s/g, '').toLowerCase();
  let centers = [], picked = '', shown = [], at = -1;

  const css = document.createElement('style');
  css.textContent = `
    .cp-wrap{position:relative}
    .cp-list{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:50;max-height:260px;overflow-y:auto;background:#fff;border:2px solid #e0e0e0;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.14)}
    .cp-list[hidden]{display:none}
    .cp-item{padding:12px 14px;font-size:15px;color:#333;cursor:pointer}
    .cp-item.on,.cp-item:hover{background:#f1f3f9;font-weight:700}
    .cp-none{padding:12px 14px;font-size:14px;color:#777}`;
  document.head.appendChild(css);

  const wrap = document.createElement('div');
  wrap.className = 'cp-wrap';
  input.parentNode.insertBefore(wrap, input);
  wrap.appendChild(input);
  const list = document.createElement('div');
  list.className = 'cp-list';
  list.hidden = true;
  wrap.appendChild(list);
  input.placeholder = '센터 이름을 검색해 선택하세요';
  input.autocomplete = 'off';

  function pick(name) {
    picked = name;
    input.value = short(name);
    list.hidden = true;
  }
  function draw(all) {
    const q = all ? '' : norm(short(input.value.trim()));
    shown = centers.filter(c => norm(short(c)).includes(q));
    at = -1;
    list.textContent = '';
    if (!shown.length) {
      const d = document.createElement('div');
      d.className = 'cp-none';
      d.textContent = centers.length ? '찾는 센터가 없습니다. 이름을 짧게 입력해 보세요.' : '센터 목록을 불러오는 중입니다.';
      list.appendChild(d);
    }
    shown.forEach(c => {
      const d = document.createElement('div');
      d.className = 'cp-item';
      d.textContent = short(c);
      d.addEventListener('mousedown', e => e.preventDefault());   // 누르는 동안 입력칸 초점 유지
      d.addEventListener('click', () => pick(c));
      list.appendChild(d);
    });
    list.hidden = false;
  }
  function move(n) {
    const els = list.querySelectorAll('.cp-item');
    if (!els.length) return;
    at = (at + n + els.length) % els.length;
    els.forEach((el, i) => el.classList.toggle('on', i === at));
    els[at].scrollIntoView({ block: 'nearest' });
  }

  input.addEventListener('focus', () => { input.select(); draw(!!picked); });
  input.addEventListener('click', () => { if (list.hidden) draw(!!picked); });
  input.addEventListener('input', () => { picked = ''; draw(); });
  input.addEventListener('blur', () => { list.hidden = true; });
  input.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (list.hidden) draw(!!picked); move(e.key === 'ArrowDown' ? 1 : -1); }
    else if (e.key === 'Enter' && !list.hidden) { e.preventDefault(); if (at >= 0) pick(shown[at]); else if (shown.length === 1) pick(shown[0]); }
    else if (e.key === 'Escape') list.hidden = true;
  });

  // 고른 센터의 정식 이름. 고르지 않았으면 빈 값
  window.pickedCenter = () => picked;

  fetch('/api/center-orders/centers').then(r => r.json()).then(r => {
    if (!r.ok) throw new Error(r.message);
    centers = r.centers;
    if (r.mine && !input.value) pick(r.mine);          // 로그인한 센터는 미리 선택
    else if (document.activeElement === input) draw();
  }).catch(() => { input.placeholder = '센터 목록을 불러오지 못했습니다. 새로고침해 주세요'; });
})();
