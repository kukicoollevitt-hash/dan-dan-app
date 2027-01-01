// 수업 지침서 '입문창작도서' 탭: 이야기별·권별 학생용과 정답지 내려받기
// PDF는 책 화면(intro12.js)이 만든다. 그 화면을 안 보이는 창에 열고 내려받기 버튼을 대신 누른다.
(()=>{
const BOOKS=[
    [['classic06', '꾀 많은 토끼와 자라'], ['worldlit06', '도로시와 노란 길'], ['korperson04', '별을 보던 장영실'], ['bio04', '꼬마 개미 솔이'], ['physics08', '마그와 신기한 돌'], ['earth05', '물방울 한울이의 여행'], ['geo02', '나침이의 보물지도'], ['law01', '별빛 마을의 보석']],
    [['classic05', '흥부와 제비의 선물'], ['worldlit03', '나무 인형 피노'], ['korperson06', '한글을 만든 세종대왕'], ['bio02', '사자와 토끼가 바뀌었어요'], ['chem02', '사라진 설탕을 찾아라'], ['earth09', '화석 탐정 하윤이'], ['social05', '해바라기 마을의 회의'], ['politics05', '도담이의 한 표']],
    [['classic04', '연꽃에서 나온 심청이'], ['worldlit01', '빨간 머리 앤'], ['worldperson03', '빛나는 돌을 찾은 마리'], ['bio10', '빵 조각 뽀미의 몸속 여행'], ['physics02', '달에서는 점프왕'], ['earth11', '하늘 마을 날씨 아이'], ['geo04', '우리 동네 탐정단'], ['politics06', '사자 왕과 열쇠 세 개']],
    [['classic01', '그네 타는 춘향이'], ['worldlit02', '보물섬으로 간 짐'], ['korperson05', '바다를 지킨 이순신'], ['bio06', '도토리의 먼 여행'], ['chem05', '물 요정 아쿠아의 변신'], ['earth02', '마그마 소녀 마기'], ['social01', '우리는 모두 가족이에요'], ['politics04', '보미와 은빛 숲']],
    [['classic02', '용감한 장군 홍계월'], ['worldlit05', '어린 왕자와 여우'], ['korperson01', '굳게 다짐한 김유신'], ['bio01', '바위 할아버지와 작은 싹'], ['physics17', '무거운 배가 둥둥'], ['earth06', '흔들흔들, 땅이 흔들려요'], ['geo03', '이름 탐정 나리'], ['law05', '뎅, 뎅, 뎅! 세 번의 종소리']],
    [['classic03', '꽃잎 점을 가진 숙향'], ['worldlit04', '타미노와 마술피리'], ['worldperson01', '왜? 하고 묻는 레오나르도'], ['bio18', '꿀벌 비비가 돌아왔어요'], ['physics13', '소리가 사라진 마을'], ['earth01', '별먼지 스텔라'], ['social02', '할머니의 사진첩'], ['politic01', '푸른숲 마을의 약속']],
    [['korperson02', '바다를 지키는 용'], ['bio05', '초록이는 나비가 될래요'], ['chem03', '물과 기름은 친구가 될까?'], ['physics04', '코끼리를 든 생쥐'], ['earth08', '돌멩이 도서관'], ['social04', '칙칙폭폭, 더 멀리!'], ['geo01', '할아버지의 낡은 지도'], ['pol02', '왕관이 툭! 떨어졌어요']],
    [['korperson03', '스님, 물이 달아요?'], ['bio12', '숨 한 번의 여행'], ['chem04', '풍선 속에 누가 있을까?'], ['physics11', '거울 속 내 친구 나빛'], ['earth04', '바위 형의 긴 여행'], ['social08', '로봇 친구 아리'], ['geo06', '지구에는 줄이 있어요'], ['law03', '그림자를 이긴 방패']],
    [['worldperson02', '빛을 타고 달린 알베르트'], ['bio14', '뼈돌이와 근이의 한 걸음'], ['chem01', '연필은 무엇으로 만들까?'], ['physics01', '영차! 상자를 움직여라'], ['earth10', '나나의 신기한 나침반'], ['social07', '하트보다 좋은 것'], ['geo05', '할아버지의 초록 논'], ['law02', '함께 여는 학교 문']],
      [['bio07', '햇빛 요리사 솔라'], ['bio15', '나는 왜 엄마를 닮았을까'], ['bio11', '빨간 배달부 리오'], ['physics03', '사과는 왜 떨어질까?'], ['physics12', '무지개 요정 프리즘'], ['physics19', '별빛이 보낸 편지'], ['earth03', '돌멩이 삼총사'], ['social03', '마음 거울 교실']],
      [['bio16', '풀 한 포기의 힘'], ['bio19', '아기 곰의 부탁'], ['bio13', '생각 배달부 뉴로'], ['physics07', '불 꺼진 마을'], ['physics05', '누가 더 빠를까?'], ['physics14', '따뜻한 춤꾼 몰리'], ['earth12', '물방울의 구름 여행'], ['law06', '하늘 위의 황금 책']],
      [['bio17', '숲을 살린 약속'], ['bio03', '뼈 없는 바다 친구들'], ['bio20', '꼬마 과학자 하늘이'], ['physics10', '물결 우체국'], ['physics15', '놀이공원의 비밀 친구들'], ['physics20', '도윤이의 미래 여행'], ['earth07', '땅 퍼즐과 고래'], ['law04', '친구를 지키는 종소리']]
  ];
const root=document.getElementById('tab-intro12');if(!root)return;
document.head.insertAdjacentHTML('beforeend',`<style>
.i12{background:#fff;border-radius:14px;padding:20px 24px;box-shadow:0 4px 20px rgba(0,0,0,.06);border:2px solid rgba(47,125,79,.18)}
.i12-top{display:flex;align-items:center;justify-content:space-between;gap:8px 12px;flex-wrap:wrap;padding-bottom:14px;margin-bottom:16px;border-bottom:2px dashed #cfe6d6}
.i12-top b{font-size:17px;font-weight:900;color:#1f5c38}
.i12-top span{font-size:12.5px;font-weight:600;color:#1f5c38;background:#edf7f0;padding:6px 12px;border-radius:8px}
.i12-vol{margin-bottom:24px}.i12-vol:last-child{margin-bottom:0}
.i12-head{display:flex;align-items:center;gap:8px 10px;flex-wrap:wrap;padding:10px 12px 10px 16px;margin-bottom:12px;border-radius:12px;background:#2f7d4f;color:#fff}
.i12-head h3{flex:1;min-width:130px;margin:0;font-size:17px;font-weight:900}
.i12-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.i12-card{display:flex;gap:12px;padding:10px;background:#fafafa;border:1px solid #e8e8e8;border-radius:10px}
.i12-card img{width:72px;height:100px;object-fit:cover;border-radius:7px;flex:none}
.i12-card div{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.i12-card strong{flex:1;font-size:14px;font-weight:800;line-height:1.35;color:#1f2937;word-break:keep-all}
.i12 button{border:1px solid #64b5f6;background:#dceefc;color:#01579b;border-radius:8px;padding:6px 8px;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;font-variant-numeric:tabular-nums}
.i12 button[data-k=key]{border-color:#81c784;background:#e1f3e3;color:#1b5e20}
.i12-head button{padding:9px 14px;font-size:13.5px}
.i12 button:hover{filter:brightness(.95)}
.i12 button:focus-visible{outline:3px solid #ffb300;outline-offset:2px}
.i12 button:disabled{opacity:.45;cursor:default}.i12 button.busy{opacity:1;background:#fff3c4;border-color:#f0b429;color:#6b4700}
.i12-top b{flex:1}
.i12 #i12Log{padding:9px 16px;font-size:13.5px;border-color:#f0b429;background:#fff3c4;color:#6b4700}
#i12Panel{overflow-x:auto}
#i12Panel p{padding:26px 8px;text-align:center;font-weight:700;color:#4b5563}
.i12-find{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px;font-size:13.5px;font-weight:700;color:#4b5563}
.i12-find input{padding:8px 12px;border:1px solid #cbd5c9;border-radius:8px;font:inherit;width:170px}
.i12 table{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}
.i12 th,.i12 td{padding:10px 12px;text-align:left;border-bottom:1px solid #e5e7eb;white-space:nowrap}
.i12 th{font-size:12.5px;color:#1f5c38;background:#edf7f0}
.i12 td.w{white-space:normal;word-break:keep-all}
.i12 .i12-ok{display:inline-block;padding:3px 10px;border-radius:10px;background:#fde8e3;color:#b83a27;font-weight:800;font-size:12.5px}
.i12 .i12-ing{display:inline-block;padding:3px 10px;border-radius:10px;background:#fff3c4;color:#6b4700;font-weight:800;font-size:12.5px}
.i12 .i12-sub>td{padding:0 12px 16px;background:#fafafa}.i12 .i12-sub table{background:#fff}
.i12-note{position:sticky;bottom:12px;margin:16px auto 0;width:fit-content;max-width:100%;padding:10px 18px;border-radius:10px;background:#1f2937;color:#fff;font-size:14px;font-weight:700}
.i12-note:empty{display:none}
@media(max-width:1080px){.i12-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:560px){.i12{padding:16px 12px}.i12-grid{grid-template-columns:1fr}.i12-head h3{flex-basis:100%}.i12-head button{flex:1}}
</style>`);
const btns=(page,name,a,b)=>`<button type="button" data-p="${page}" data-n="${name}" data-k="print">${a}</button><button type="button" data-p="${page}" data-n="${name}" data-k="key">${b}</button>`;
root.innerHTML=`<div class="i12"><div class="i12-top"><b>🐣 입문 창작도서 (1~2학년)</b><span>${BOOKS.length}권 · ${BOOKS.flat().length}편 · 학생용 / 정답지 PDF</span><button type="button" id="i12Log" aria-expanded="false">학생 읽기 기록 보기</button></div><div id="i12Panel" hidden></div><div id="i12Books">${BOOKS.map((list,i)=>`<section class="i12-vol"><div class="i12-head"><h3>${i+1}권</h3>${btns('intro12_vol'+(i+1),(i+1)+'권','한 권 전체 학생용','한 권 전체 정답지')}</div><div class="i12-grid">${list.map(([id,t])=>`<article class="i12-card"><img src="/images/입문창작도서/cover/${id}.jpg?v=20261231" alt="" loading="lazy" width="72" height="100"><div><strong>${t}</strong>${btns(id+'_season1_12',t,'학생용','정답지')}</div></article>`).join('')}</div></section>`).join('')}</div><p class="i12-note" aria-live="polite"></p></div>`;
const note=root.querySelector('.i12-note'),all=[...root.querySelectorAll('button[data-p]')];
const wait=(f,ms)=>new Promise((ok,no)=>{const s=Date.now(),t=setInterval(()=>{let v;try{v=f()}catch(e){}if(v){clearInterval(t);ok(v)}else if(ms&&Date.now()-s>ms){clearInterval(t);no(new Error('시간 초과'))}},250)});
let working=false;
addEventListener('beforeunload',e=>{if(working)e.preventDefault()});
root.addEventListener('click',async e=>{
  const b=e.target.closest('button[data-p]');if(!b||working)return;
  working=true;const label=b.textContent,what=b.dataset.n+(b.dataset.k=='key'?' 정답지 PDF':' 학생용 PDF');
  all.forEach(x=>x.disabled=true);b.classList.add('busy');b.textContent='준비 중';note.textContent=what+'를 만들고 있어요. 이 화면을 닫지 마세요.';
  const f=document.createElement('iframe');f.title='PDF 만들기';f.tabIndex=-1;f.setAttribute('aria-hidden','true');
  f.style.cssText='position:fixed;left:-3000px;top:0;width:1200px;height:900px;border:0';
  f.src=`/creative-book/${b.dataset.p}.html`;document.body.append(f);
  try{
    const go=await wait(()=>f.contentDocument.readyState=='complete'&&f.contentDocument.getElementById(b.dataset.k),30000);
    const msg=f.contentDocument.getElementById('note');go.click();
    const end=await wait(()=>{const n=go.textContent.match(/\d+\/\d+/);if(n)b.textContent='만드는 중 '+n[0];return !go.disabled&&msg.textContent});
    if(!end.startsWith('다 만들었어요'))throw new Error(end);
    note.textContent=what+'를 내려받았어요.';
  }catch(err){console.error(err);note.textContent=what+'를 만들지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.'}
  finally{
    setTimeout(()=>f.remove(),90000); // 저장이 끝나기 전에 창을 없애면 파일이 끊긴다
    b.textContent=label;b.classList.remove('busy');all.forEach(x=>x.disabled=false);working=false;
  }
});

// ── 학생 읽기 기록 (센터 관리자만) ──
const TITLE=Object.fromEntries(BOOKS.flat()),logBtn=root.querySelector('#i12Log'),panel=root.querySelector('#i12Panel'),shelf=root.querySelector('#i12Books');
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const day=t=>{const d=new Date(t);return t&&!isNaN(d)?`${d.getMonth()+1}월 ${d.getDate()}일`:'-'};
const sum=a=>(a||[]).reduce((x,y)=>x+y,0),mins=s=>s?(s<60?s+'초':`${Math.floor(s/60)}분 ${s%60}초`):'-';
logBtn.onclick=async()=>{
  const open=panel.hidden;panel.hidden=!open;shelf.hidden=open;logBtn.setAttribute('aria-expanded',open);logBtn.textContent=open?'책 목록으로 돌아가기':'학생 읽기 기록 보기';
  if(!open)return;
  panel.innerHTML='<p>불러오는 중이에요.</p>';
  try{
    const r=await fetch('/api/admin/intro12/progress');
    if(r.status==401||r.status==403){panel.innerHTML='<p>센터 관리자로 로그인하면 볼 수 있어요.</p>';return}
    if(!r.ok)throw new Error(r.status);
    draw(await r.json());
  }catch(e){console.error(e);panel.innerHTML='<p>기록을 불러오지 못했어요. 잠시 뒤에 다시 눌러 주세요.</p>'}
};
function draw(j){
  // 처음 끝까지 읽었을 때의 기록을 보여 준다 (다시 읽으면 답을 알고 있으므로)
  const S=j.students.map(s=>{
    const L=Object.entries(s.books||{}).filter(([id,b])=>TITLE[id]&&(b.p||b.n||sum(b.w))).map(([id,b])=>({id,n:b.n||0,p:b.p||0,at:b.at,d:b.n&&b.first?b.first:b})).sort((a,b)=>new Date(b.at)-new Date(a.at));
    return {...s,L,fin:L.filter(b=>b.n).length};
  }).sort((a,b)=>b.fin-a.fin||b.L.length-a.L.length||a.name.localeCompare(b.name,'ko'));
  if(!S.length){panel.innerHTML='<p>아직 읽은 학생이 없어요.</p>';return}
  panel.innerHTML=`<div class="i12-find"><input type="search" placeholder="학생 이름 찾기" aria-label="학생 이름 찾기"><span>학생을 누르면 읽은 책이 나와요. 시간과 틀린 횟수는 처음 끝까지 읽었을 때의 기록이에요.</span></div>
  <table><thead><tr><th>학생</th>${j.all?'<th>센터</th>':''}<th>다 읽은 책</th><th>읽는 중</th><th>마지막으로 읽은 날</th><th>틀린 횟수</th><th></th></tr></thead><tbody>${S.map((s,i)=>`<tr data-i="${i}"><td><b>${esc(s.name.replace(/\(\d+\)$/,''))}</b> ${esc(s.grade)}</td>${j.all?`<td>${esc(s.academyName)}</td>`:''}<td>${s.fin}편 / 72편</td><td>${s.L.length-s.fin}편</td><td>${day(s.at)}</td><td>${s.L.reduce((x,b)=>x+sum(b.d.w),0)}번</td><td>${s.L.length?'<button type="button" aria-expanded="false">자세히</button>':'아직 안 읽었어요'}</td></tr>`).join('')}</tbody></table>`;
  panel.querySelector('input').oninput=e=>{const q=e.target.value.trim().normalize('NFC');panel.querySelectorAll('.i12-sub').forEach(x=>x.remove());panel.querySelectorAll('tr[data-i]').forEach(tr=>{tr.hidden=!S[tr.dataset.i].name.includes(q);const b=tr.querySelector('button');if(b){b.textContent='자세히';b.setAttribute('aria-expanded','false')}})};
  panel.querySelector('tbody').onclick=e=>{
    const tr=e.target.closest('tr[data-i]'),b=tr&&tr.querySelector('button');if(!b)return;
    const sub=tr.nextElementSibling,on=!(sub&&sub.matches('.i12-sub'));b.textContent=on?'접기':'자세히';b.setAttribute('aria-expanded',on);
    if(!on){sub.remove();return}
    tr.insertAdjacentHTML('afterend',`<tr class="i12-sub"><td colspan="${j.all?7:6}"><table><thead><tr><th>책</th><th>어디까지</th><th>마지막으로 읽은 날</th><th>읽은 시간</th><th>틀린 장면</th><th>끝까지 읽은 횟수</th></tr></thead><tbody>${S[tr.dataset.i].L.map(k=>`<tr><td class="w"><b>${esc(TITLE[k.id])}</b></td><td>${k.n?'<span class="i12-ok">참 잘했어요</span>':`<span class="i12-ing">${k.p<6?`6장면 중 ${k.p}장면`:'놀이만 남음'}</span>`}</td><td>${day(k.at)}</td><td>${mins(sum(k.d.t))}</td><td class="w">${(k.d.w||[]).map((n,i)=>n?`${i+1}장면 ${n}번`:'').filter(Boolean).join(', ')||'없음'}</td><td>${k.n}번</td></tr>`).join('')}</tbody></table></td></tr>`);
  };
}
})();
