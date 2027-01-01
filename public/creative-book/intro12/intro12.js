// 입문(초1~2) 창작도서 공통 틀. 책 내용은 책마다 있는 파일(classic06.js 등)에 적는다.
(()=>{
const $=s=>document.querySelector(s);
const books={};
const src=(B,n)=>`${B.dir}/${n}.jpg`;
const isSay=t=>/^‘|“/.test(t);
// 말하는 이마다 색을 다르게: 따옴표 안만 칠하고, 한 줄에 두 사람이 말하면 번호도 두 개 (예: '45')
function sayer(B,i){
  const w=B.who[i].split(' ');let n=0;
  return t=>{if(!isSay(t))return t;const c=w[n++];let k=0;return t.replace(t[0]=='‘'?/^‘[^]*’/:/“[^”]*”/g,q=>`<span class="say s${c[k]||c[0]}">${q}</span>${k++,''}`)};
}
// 줄을 의미단위(|)마다 <span class="u">로 묶는다. |가 없는 책은 그대로 둔다
const units=(B,h)=>!B.cut?h:h.split(/(<[^>]+>)/).map(x=>x[0]=='<'?x:x.split('|').map(u=>u&&`<span class="u">${u}</span>`).join(' ')).join('');
const PARTS=['처음','가운데','끝'];
const sums=B=>B.sum.map((q,i)=>({part:PARTS[i],...q}));
const smooth=()=>matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth';
// 내려받기 단추 두 개는 원장 요청으로 학생 화면에서 숨겼다 (선생님은 수업 지침서에서 받는다)
const PLAY=`<section class="play" id="play">
  <header><h2>이야기 놀이</h2><p>읽은 이야기를 떠올리며 놀아 봐요.</p></header>

  <div class="game" id="g1"><h3>빈칸에 글자 넣기</h3><p class="how">알맞은 글자를 콕 눌러요.</p><div id="qs"></div><p class="say-line" aria-live="polite"></p></div>

  <div class="game" id="g2"><h3>숨은 낱말 찾기</h3><p class="how">글자를 손가락으로 쭉 이어요.</p>
    <div class="find"><div class="grid" id="grid"></div><ul class="list" id="list"></ul></div><p class="say-line" aria-live="polite"></p></div>

  <div class="game" id="g3"><h3>이야기 순서 맞추기</h3><p class="how">먼저 일어난 일부터 차례로 눌러요.</p><div class="order" id="order"></div><p class="say-line" aria-live="polite"></p></div>

  <div class="game" id="g4"><h3>줄거리 정리하기</h3><p class="how">이야기에 맞는 말을 골라 줄거리를 완성해요.</p><div id="sums"></div><p class="say-line" aria-live="polite"></p></div>

  <div class="end" id="end"><div class="stamp">참<br>잘했어요</div><div class="btns"><button class="again" id="again">처음부터 다시 읽기</button><button class="again" id="home">메인화면으로 가기</button><button class="print" id="print" hidden>학생용 내려받기</button><button class="print key" id="key" hidden>정답지 내려받기</button></div><p class="note" id="note" aria-live="polite"></p></div>
</section>`;

// 읽기 기록: 서버(/api/intro12)에 학생별로 저장하고, 못 보낸 것은 이 기기에 두었다가 다음에 보낸다
// cur = {p:맞힌 장면 수, w:[장면마다 틀린 횟수], t:[장면마다 걸린 초], g:[끝낸 놀이], c:다 읽음, n:끝까지 읽은 횟수}
const Rec=(()=>{
  let stu=null,book='',chain=Promise.resolve();
  const R={cur:null,off:false,voice:[]}; // voice = 이 책에서 녹음을 저장한 화
  const blank=()=>({p:0,w:[0,0,0,0,0,0],t:[0,0,0,0,0,0],g:[],e:[0,0,0,0],m:[[],[],[],[]],c:false,n:0});
  const who=()=>{for(const [s,k] of [[localStorage,'currentStudent'],[sessionStorage,'user']])try{const u=JSON.parse(s.getItem(k)||'{}');if(u&&u.grade&&u.name)return{grade:u.grade,name:u.name}}catch(e){}return null};
  const key=()=>`intro12:${stu.grade}|${stu.name}`;
  const local=()=>{try{return JSON.parse(localStorage.getItem(key()))||{}}catch(e){return{}}};
  const keep=(id,v)=>{try{const a=local();a[id]=v;localStorage.setItem(key(),JSON.stringify(a))}catch(e){}};
  const call=(u,o)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),4000);return fetch(u,{...o,signal:c.signal}).then(r=>r.ok?r.json():Promise.reject(new Error(r.status))).finally(()=>clearTimeout(t))};
  // 선생님이 학생 화면을 보는 중이면 기록하지 않는다 (learning-common.js와 같은 규칙, 시연용 계정은 예외)
  async function teacher(){
    try{if(sessionStorage.getItem('brainAdminViewAs')!=='1'||(stu.grade=='초3'&&stu.name=='김윤슬'))return false;
      return (await call('/api/admin/info')).success===true}catch(e){return false}
  }
  const send=(id,v)=>chain=chain.then(()=>call('/api/intro12/save',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({...stu,book:id,p:v.p,w:v.w,t:v.t,g:v.g,e:v.e,m:v.m,fresh:!!v.fresh})}))
    .then(r=>{if(v.fresh&&R.cur)delete R.cur.fresh;const l=local()[id];if(l&&l.no===v.no)keep(id,r.book);return r.book}).catch(()=>null);
  R.load=async id=>{
    book=id;stu=who();R.cur=blank();if(!stu)return R.cur;
    R.off=await teacher();
    const l=local()[id];let got=null;
    if(l&&l.dirty&&!R.off){got=await send(id,l)||l;try{R.voice=((await call('/api/intro12/my?'+new URLSearchParams(stu))).rec||{})[id]||[]}catch(e){}}
    else try{const a=await call('/api/intro12/my?'+new URLSearchParams(stu));got=a.books[id];R.voice=(a.rec||{})[id]||[];if(!R.off&&got)keep(id,got)}catch(e){got=l}
    R.cur={...blank(),...got};if(got&&(got.g||[]).length){if(!got.e)R.cur.e=null;if(!got.m)R.cur.m=null} // 놀이 기록을 남기기 전에 읽은 책
    return R.cur;
  };
  R.save=()=>{
    const c=R.cur,all=c.p==6&&c.g.length==4;if(all&&!c.c)c.n++;c.c=all;
    if(!stu||R.off)return;
    c.dirty=true;c.no=Date.now()+Math.random();const v=JSON.parse(JSON.stringify(c));keep(book,v);send(book,v);
  };
  // 책을 닫을 때 아직 못 보낸 기록이 있으면 마지막으로 한 번 더 보낸다
  addEventListener('pagehide',()=>{
    if(!stu||R.off)return;const v=local()[book];
    if(v&&v.dirty)fetch('/api/intro12/save',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({...stu,book,p:v.p,w:v.w,t:v.t,g:v.g,e:v.e,m:v.m,fresh:!!v.fresh})}).catch(()=>{});
  });
  // 녹음 저장: 서버에만 둔다 (기기에는 파일을 남기지 않는다)
  R.why=()=>!stu?'학생으로 로그인하면 저장할 수 있어요.':R.off?'선생님 화면이라 저장되지 않아요.':'';
  R.sendVoice=(scene,blob)=>{
    const c=new AbortController(),t=setTimeout(()=>c.abort(),90000);
    return fetch('/api/intro12/rec?'+new URLSearchParams({...stu,book,scene}),{method:'POST',headers:{'Content-Type':(blob.type||'audio/webm').split(';')[0]},body:blob,signal:c.signal})
      .then(r=>{if(!r.ok)throw new Error(r.status);if(!R.voice.includes(scene))R.voice.push(scene)}).finally(()=>clearTimeout(t));
  };
  R.fresh=()=>{R.cur={...blank(),n:R.cur.n,first:R.cur.first,fresh:true};R.save()};
  return R;
})();

// 책 한 권을 화면에 그린다
function show(id){
  const B=books[id],QS=B.blanks,ROWS=B.grid,WORDS=B.find,OS=B.order,SS=sums(B);
  document.title=B.title+' (입문)';history.scrollRestoration='manual';
  document.body.innerHTML=`<header class="cover" style="background-image:url('${src(B,B.cover[0])}');background-position:50% ${(B.cover[1]||.5)*100}%"><p>입문 창작도서</p><h1>${B.title}</h1><button class="go" id="go">책 읽기</button><button class="re" id="re" hidden>처음부터 다시 읽기</button></header>
<main id="story">${B.scenes.map((s,i)=>`<section class="scene ${s.tone}"><img ${i?'loading="lazy" ':''}src="${src(B,s.img)}" alt="${s.alt}"${s.y!=null?` style="object-position:50% ${s.y*100}%"`:''}>
<div class="txt"><h2><b>${i+1}</b>${s.h}</h2>${(B.cut?B.cut[i]:s.text).map(sayer(B,i)).map(t=>`<p>${units(B,t).replace(/\[(.+?)\]/g,(_,w)=>`<button class="word" data-tip="${B.words[w]}">${w}</button>`)}</p>`).join('')}</div></section>`).join('')}</main>${PLAY}`;
  const restart=()=>{Rec.fresh();scrollTo(0,0);location.reload()};
  $('#go').onclick=()=>$('#story').scrollIntoView({behavior:smooth()});
  $('#again').onclick=$('#re').onclick=restart;
  // 책장에서 연 책이면 책을 닫고 책장으로, 주소로 바로 연 책이면 학생 메인으로 간다
  $('#home').onclick=()=>{try{if(parent!=window&&parent.closeStoryModal){parent.closeStoryModal();return}}catch(e){}location.href='/menu'};
  $('#print').onclick=e=>save(e.currentTarget,[B],'book',B.title);
  $('#key').onclick=e=>save(e.currentTarget,[B],'key',B.title);

  // 낱말 뜻
  document.querySelectorAll('.word').forEach(w=>{
    const t=document.createElement('span');t.className='tip';t.hidden=true;t.textContent=w.textContent+': '+w.dataset.tip;
    w.closest('p').after(t);w.setAttribute('aria-expanded','false');
    w.onclick=()=>{t.hidden=!t.hidden;w.setAttribute('aria-expanded',String(!t.hidden))};
  });

  // 지난 기록을 불러와 읽던 곳부터 열어 준다 (그동안 본문은 가려 둔다)
  document.body.classList.add('wait');
  Rec.load(id).then(c=>{
    if(B.ask)careful(B);
    c.g.forEach(k=>{done.add('#g'+k);$(`#g${k} .say-line`).textContent='지난번에 다 했어요!'});
    if(done.size==4)$('#end').classList.add('all');
    const go=$('#go'),to=c.p<6?document.querySelectorAll('.scene')[c.p]:$('#play');
    if(c.c){go.textContent='책 다시 보기';go.insertAdjacentHTML('beforebegin','<div class="stamp">참<br>잘했어요</div>')}
    else if(c.p){go.textContent=c.p<6?c.p+1+'장면부터 이어 읽기':'이야기 놀이 하기';go.onclick=()=>to.scrollIntoView({behavior:smooth()})}
    $('#re').hidden=!c.p;
    if(Rec.off)go.insertAdjacentHTML('afterend','<p class="view">선생님 화면이라 읽은 기록이 저장되지 않아요.</p>');
    document.body.classList.remove('wait');
  });
  setTimeout(()=>[1,2,3,4].forEach(g=>new Image().src=`/images/입문창작도서/whale${g}.webp`),3000); // 팝업 그림 미리 받기

  const done=new Set();
  function finish(g,msg){$(g+' .say-line').textContent=msg;done.add(g);const k=+g[2];if(!Rec.cur.g.includes(k)){Rec.cur.g.push(k);Rec.save()}if(done.size==4)$('#end').classList.add('all')}
  // 놀이에서 틀리면 횟수와 틀린 것을 적고 고래 팝업을 띄운다 (이미 끝낸 놀이를 다시 할 때는 세지 않는다)
  // what = 1:빈칸 문제 자리, 2:잘못 이은 첫 칸×25+끝 칸, 3:잘못 누른 그림의 자리, 4:줄거리 자리 (모두 0부터)
  function miss(k,what){const c=Rec.cur;if(!c.g.includes(k)){if(c.e)c.e[k-1]++;const m=c.m&&c.m[k-1];if(m&&!m.includes(what)&&m.length<20)m.push(what);Rec.save()}oops(k)}
  function shake(el){el.classList.remove('no');void el.offsetWidth;el.classList.add('no')}

  // 1. 빈칸에 글자 넣기  (_ 가 빈칸, pic = [그림, 가로, 세로, 확대])
  let left=QS.length;
  function pic([n,x,y,z]){const h=z*1.45,px=v=>Math.max(0,Math.min(100,v*100));
    return `<div class="pic" style="background-image:url('${src(B,n)}');background-size:${z*100}% auto;background-position:${px((x*z-.5)/(z-1))}% ${px((y*h-.5)/(h-1))}%"></div>`}
  QS.forEach(q=>{
    const d=document.createElement('div');d.className='q';
    d.innerHTML=`${pic(q.pic)}<div><div class="line">${q.text.replace(/_/g,'<span class="hole"></span>')}</div><div class="tiles"></div></div>`;
    q.t.forEach(c=>{const b=document.createElement('button');b.className='tile';b.textContent=c;
      b.onclick=()=>{
        if(c!=q.a){shake(b);miss(1,QS.indexOf(q));return}
        d.querySelectorAll('.hole').forEach(e=>{e.textContent=c;e.classList.add('ok')});
        d.querySelectorAll('.tile').forEach(e=>e.disabled=true);b.classList.add('right');
        $('#g1 .say-line').textContent='맞았어요!';
        if(!--left)finish('#g1','빈칸을 모두 채웠어요!');
      };d.querySelector('.tiles').append(b)});
    $('#qs').append(d);
  });

  // 2. 숨은 낱말 찾기
  const cells=[...ROWS.join('')].map((c,i)=>{const e=document.createElement('div');e.className='cell';e.textContent=c;e.dataset.i=i;$('#grid').append(e);return e});
  WORDS.forEach(w=>{const l=document.createElement('li');l.textContent=w;$('#list').append(l)});
  let start=null,drag=false,path=[];const found=new Set();
  const between=(a,b)=>{const r=a/5|0,c=a%5,R=b/5|0,C=b%5;if(r!=R&&c!=C)return[a];const n=Math.max(Math.abs(R-r),Math.abs(C-c));return Array.from({length:n+1},(_,k)=>(r+Math.sign(R-r)*k)*5+c+Math.sign(C-c)*k)};
  const paint=()=>cells.forEach((e,i)=>e.classList.toggle('on',path.includes(i)));
  const at=e=>{const t=document.elementFromPoint(e.clientX,e.clientY);return t&&t.classList.contains('cell')?+t.dataset.i:null};
  function check(){
    const s=path.map(i=>cells[i].textContent).join(''),w=WORDS.find(v=>v==s||v==[...s].reverse().join(''));
    if(w&&!found.has(w)){found.add(w);path.forEach(i=>cells[i].classList.add('done'));$('#list').children[WORDS.indexOf(w)].classList.add('done');
      $('#g2 .say-line').textContent=`‘${w}’ 찾았어요!`;if(found.size==WORDS.length)finish('#g2','낱말을 모두 찾았어요!')}
    else if(!w){path.forEach(i=>shake(cells[i]));miss(2,path[0]*25+path[path.length-1])}
    path=[];start=null;paint();
  }
  $('#grid').onpointerdown=e=>{const i=at(e);if(i==null)return;e.preventDefault();
    if(start!=null&&i!=start){path=between(start,i);check();return}
    start=i;drag=true;path=[i];paint()};
  addEventListener('pointermove',e=>{if(!drag)return;const i=at(e);if(i!=null){path=between(start,i);paint()}});
  addEventListener('pointerup',()=>{if(!drag)return;drag=false;if(path.length>1)check()});
  addEventListener('pointercancel',()=>{drag=false;start=null;path=[];paint()});

  // 3. 이야기 순서
  let step=1;
  OS.forEach(([n,k,alt])=>{
    const b=document.createElement('button');b.innerHTML=`<img src="${src(B,n)}" alt="${alt}"><i>?</i>`;
    b.onclick=()=>{if(b.classList.contains('ok'))return;
      if(k!=step){shake(b);miss(3,OS.findIndex(o=>o[1]==k));return}
      b.classList.add('ok');b.querySelector('i').textContent=step++;$('#g3 .say-line').textContent='맞았어요!';
      if(step>4)finish('#g3','이야기를 차례대로 맞혔어요!')};
    $('#order').append(b);
  });

  // 4. 줄거리 정리  (a = 맞는 말의 자리)
  let rest=SS.length;
  SS.forEach(q=>{
    const d=document.createElement('div');d.className='sum';
    d.innerHTML=`${pic(q.pic)}<div><span class="part">${q.part}</span><p class="line">${q.text} <span class="fill">……</span></p></div><div class="picks" style="grid-column:1/-1"></div>`;
    q.t.forEach((c,i)=>{const b=document.createElement('button');b.className='pick';b.textContent=c;
      b.onclick=()=>{
        if(i!=q.a){shake(b);miss(4,SS.indexOf(q));return}
        d.querySelector('.fill').textContent=c;d.querySelector('.picks').remove();$('#g4 .say-line').textContent='맞았어요!';
        if(!--rest)finish('#g4','줄거리를 완성했어요! 소리 내어 읽어 봐요.');
      };d.querySelector('.picks').append(b)});
    $('#sums').append(d);
  });
}

// 꼼꼼히 읽기 (책 자료에 ask가 있을 때만): 한 줄씩(자료에 cut이 있으면 의미단위로) 누르며 읽고, 장면마다 문제를 맞히면 별을 받고 다음 장면이 열린다
// ask = 장면마다 {q:물음, t:보기 세 개, a:맞는 보기 자리, line:답이 있는 줄}  (자리는 0부터)
function careful(B){
  const S=[...document.querySelectorAll('.scene')],play=$('#play'),rec=Rec.cur;let stars=0,timer;
  $('#story').insertAdjacentHTML('afterbegin',`<div class="stars" role="img" aria-label="별 0개">${'<i>★</i>'.repeat(S.length)}</div>`);
  document.body.insertAdjacentHTML('beforeend','<p class="toast" aria-live="polite" hidden></p>');
  const toast=t=>{const e=$('.toast');e.textContent=t;e.hidden=false;clearTimeout(timer);timer=setTimeout(()=>e.hidden=true,2600)};
  const see=(e,block)=>e.scrollIntoView({behavior:smooth(),block});
  const need=p=>400+p.textContent.replace(/\s/g,'').length*90; // 이보다 빨리 누르면 읽지 않은 것으로 본다 (15글자에 약 1.7초)
  play.hidden=rec.p<6;S.forEach((s,i)=>{s.hidden=i>rec.p}); // 읽은 장면 다음까지만 연다
  const star=()=>{$('.stars').children[stars++].classList.add('on');$('.stars').setAttribute('aria-label',`별 ${stars}개`)};
  for(let k=0;k<rec.p;k++)star();
  const U=!!B.cut; // 의미단위로 읽는 책은 기다리는 시간을 두지 않는다
  let told=false;
  S.forEach((s,i)=>{
    const P=[...s.querySelectorAll('.txt p')],L=U?[...s.querySelectorAll('.txt .u')]:P,Q=B.ask[i];
    const back=L.filter(e=>P[Q.line].contains(e)); // 틀리면 다시 읽을 곳 (답이 있는 줄)
    let now=i<rec.p?L.length:0,since=0,begin=0,quiz,again=null,read=0;
    s.classList.add('careful');if(U)s.classList.add('unit');
    if(i==rec.p)s.querySelector('h2').insertAdjacentHTML('afterend',`<div class="hint">${U?'하얀 곳을 읽고 콕 눌러요.':'한 줄을 다 읽으면 그 줄을 콕 눌러요.'}</div>`);
    new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){since=begin=Date.now();o.disconnect()}},{threshold:.2}).observe(L[0]);
    const fast=p=>!U&&Date.now()-since<need(p);
    const mark=()=>L.forEach((p,k)=>{p.classList.toggle('read',k<now);p.classList.toggle('now',k==now);p.tabIndex=k==now?0:-1});
    const look=()=>{L.forEach(e=>e.classList.remove('look'));if(again!=null){back[again].classList.add('look');back[again].tabIndex=0}};
    const tap=k=>{
      if(again!=null){ // 틀린 뒤: 반짝이는 곳을 다시 읽고 눌러야 보기가 열린다
        if(L[k]!=back[again])return;
        if(fast(L[k]))return toast('천천히 읽어요.');
        read=Date.now();L[k].classList.remove('redo');
        if(++again<back.length)return look();
        again=null;look();quiz.querySelectorAll('.pick').forEach(b=>b.disabled=b.classList.contains('out'));
        quiz.querySelector('.say-line').textContent='이제 다시 골라 봐요.';return see(quiz,'nearest');
      }
      if(k<now)return;
      if(k>now){L[now].classList.remove('no');void L[now].offsetWidth;L[now].classList.add('no');return toast(U?'하얀 곳부터 읽어요.':'하얀 줄부터 읽어요.')}
      if(fast(L[k]))return toast('천천히 읽어요.');
      now++;read=since=Date.now();mark();
      if(U&&!told&&L[k].querySelector('.word')){told=true;toast('낱말을 또 누르면 뜻이 나와요.')}
      if(now<L.length){if(L[now].getBoundingClientRect().bottom>innerHeight-90)see(L[now],'center')}else ask();
    };
    L.forEach((p,k)=>{
      // 의미단위 책: 아직 안 읽은 곳의 낱말은 뜻 대신 읽기로 넘어가고, 읽은 뒤에 누르면 뜻이 나온다
      if(U)p.addEventListener('click',e=>{if(e.target.closest('.word')&&(k>=now||again!=null||Date.now()-read<400)){e.stopPropagation();if(k>=now||again!=null)tap(k)}},true);
      p.onclick=e=>{if(!e.target.closest('.word'))tap(k)};
      p.onkeydown=e=>{if(e.target==p&&(e.key=='Enter'||e.key==' ')){e.preventDefault();tap(k);const n=again!=null?back[again]:L[now];if(n)n.focus()}};
    });
    function ask(){
      quiz=document.createElement('div');quiz.className='quiz';
      quiz.innerHTML=`<h3>${Q.q}</h3><div class="picks">${Q.t.map(t=>`<button class="pick">${t}</button>`).join('')}</div><p class="say-line" aria-live="polite"></p>`;
      const say=quiz.querySelector('.say-line');s.append(quiz);
      quiz.querySelectorAll('.pick').forEach((b,k)=>b.onclick=()=>{
        if(k!=Q.a){
          rec.w[i]++;Rec.save();b.classList.add('out');quiz.querySelectorAll('.pick').forEach(x=>x.disabled=true);
          again=0;since=Date.now();if(U)back.forEach(e=>e.classList.add('redo'));look();
          say.textContent=U?'반짝이는 곳을 다시 읽고, 차례로 콕 눌러요.':'반짝이는 줄을 다시 읽고, 그 줄을 콕 눌러요.';toast(U?'반짝이는 곳을 다시 읽어요.':'반짝이는 줄을 다시 읽어요.');return see(back[0],'center');
        }
        quiz.querySelectorAll('.pick').forEach(x=>x.disabled=true);b.classList.add('right');
        star();rec.p=i+1;rec.t[i]=Math.min(3600,Math.round((Date.now()-begin)/1000));Rec.save();
        say.textContent='맞았어요! 별 하나를 받았어요.';
        const next=S[i+1]||play,go=document.createElement('button');go.className='go';go.textContent=S[i+1]?'다음 장면 읽기':'이야기 놀이 하기';
        next.hidden=false;go.onclick=()=>see(next,'start');s.append(voice(B,i),go);see(go,'nearest');
      });
      see(quiz,'nearest');
    }
    mark();if(i<rec.p)s.append(voice(B,i));
  });
}

// 소리 내어 읽기: 문제를 맞힌 화 아래에 낭독 듣기(왼쪽)와 녹음하기(오른쪽). 녹음은 하고 싶을 때만 한다
const REC_MAX=180; // 초
function voice(B,i){
  const d=document.createElement('div');d.className='voice';
  d.innerHTML='<h3>소리 내어 읽어요</h3><div class="two"><button class="v-l">🔊 낭독 듣기</button><button class="v-r"></button></div><p aria-live="polite"></p>';
  const put=()=>{const on=Rec.voice.includes(i);d.classList.toggle('done',on);d.querySelector('.v-r').textContent=on?'🎙️ 다시 녹음하기':'🎙️ 녹음하기';d.querySelector('p').textContent=on?'✔ 녹음을 저장했어요!':''};
  d.querySelector('.v-l').onclick=e=>aloud(B,i,true,put,e.currentTarget);d.querySelector('.v-r').onclick=e=>aloud(B,i,false,put,e.currentTarget);
  put();return d;
}
function aloud(B,i,listen,saved,from){
  if($('.aloud'))return;
  const d=document.createElement('div');d.className='aloud';
  d.innerHTML=`<div class="box" role="dialog" aria-modal="true" aria-labelledby="a-h"><button class="x" aria-label="닫기">✕</button><h3 id="a-h">${i+1}. ${B.scenes[i].h}</h3>
<div class="read">${(B.cut?B.cut[i]:B.scenes[i].text).map(sayer(B,i)).map(t=>`<p>${units(B,t).replace(/[\[\]]/g,'')}</p>`).join('')}</div>
<p class="msg" aria-live="polite"></p><audio controls hidden></audio><div class="two"><button class="v-l">🔊 낭독 듣기</button><button class="v-r">🎙️ 녹음 시작</button></div></div>`;
  const q=s=>d.querySelector(s),U=[...d.querySelectorAll(B.cut?'.read .u':'.read p')],L=q('.v-l'),V=q('.v-r'),msg=t=>q('.msg').textContent=t,mine=q('audio');
  let tts=null,mr=null,clock=0,blob=null,url='',gone=false,busy=false;
  // 낭독: 읽는 의미단위를 따라 칠한다 (글자 수로 자리를 어림하고, 문장 끝의 쉼은 한 글자로 친다. 실제 낭독 6개를 재어 맞춘 값)
  const cost=U.map((e,k)=>e.textContent.replace(/[\s“”‘’.,!?…]/g,'').length+(k<U.length-1&&/[.!?…]/.test(e.textContent)?1:0)),all=cost.reduce((a,b)=>a+b,0);
  const on=k=>U.forEach((e,n)=>e.classList.toggle('on',n==k));
  const hush=()=>{if(tts){tts.pause();tts.removeAttribute('src');tts=null}on(-1);L.textContent='🔊 낭독 듣기';L.classList.remove('talking')};
  const talk=()=>{
    if(tts)return hush();mine.pause();
    const a=tts=new Audio('/api/intro12/tts?'+new URLSearchParams({book:Object.keys(books).find(k=>books[k]==B),scene:i}));let was=-1;
    L.textContent='⏳ 준비하고 있어요';L.classList.add('talking');msg('');
    a.onplaying=()=>{if(a==tts)L.textContent='⏹️ 그만 듣기'};
    a.ontimeupdate=()=>{if(a!=tts||!a.duration||a.duration==Infinity)return;let s=0,k=0;const at=a.currentTime/a.duration*all;while(k<U.length-1&&(s+=cost[k])<=at)k++;
      if(k!=was){was=k;on(k);const R=q('.read'),p=U[k].getBoundingClientRect(),r=R.getBoundingClientRect();if(p.top<r.top+6||p.bottom>r.bottom-6)R.scrollTop+=p.top-r.top-r.height/3}};
    a.onended=()=>{if(a==tts){hush();msg('이제 소리 내어 읽고 녹음해 봐요.')}};
    a.onerror=()=>{if(a==tts){hush();msg('지금은 낭독을 들을 수 없어요. 조금 뒤에 다시 눌러요.')}};
    a.play().catch(e=>{if(a==tts&&e.name=='NotAllowedError'){hush();msg('낭독 듣기를 한 번 더 눌러요.')}});
  };
  const time=s=>(s/60|0)+':'+String(s%60).padStart(2,'0');
  const ready=()=>{blob=null;URL.revokeObjectURL(url);url='';mine.pause();mine.hidden=true;mine.removeAttribute('src');d.classList.remove('rec','got');L.disabled=V.disabled=false;L.textContent='🔊 낭독 듣기';L.onclick=talk;V.textContent='🎙️ 녹음 시작';V.onclick=rec;msg(Rec.why()||(Rec.voice.includes(i)?'다시 녹음하면 새 녹음으로 바뀌어요.':''))};
  async function rec(){
    hush();
    if(!window.MediaRecorder||!navigator.mediaDevices)return msg('이 기기에서는 녹음할 수 없어요.');
    V.disabled=L.disabled=true;let st;msg('마이크를 켜는 중이에요. 허용을 물으면 ‘허용’을 눌러요.');
    try{st=await navigator.mediaDevices.getUserMedia({audio:true})}
    catch(e){V.disabled=L.disabled=false;return msg(e.name=='NotAllowedError'?'마이크를 쓸 수 있게 허용해 주세요. 선생님께 보여 주세요.':'마이크를 찾을 수 없어요. 선생님께 보여 주세요.')}
    const end=()=>st.getTracks().forEach(t=>t.stop());if(gone)return end();
    const type=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t)),bits=[],t0=Date.now();
    try{mr=new MediaRecorder(st,type?{mimeType:type}:{});mr.ondataavailable=e=>e.data.size&&bits.push(e.data);mr.start()}catch(e){end();V.disabled=L.disabled=false;return msg('이 기기에서는 녹음할 수 없어요.')}
    mr.onstop=()=>{
      clearInterval(clock);end();d.classList.remove('rec');if(gone)return;
      if(Date.now()-t0<1500||!bits.length){ready();return msg('너무 짧아요. 다시 녹음해 봐요.')}
      blob=new Blob(bits,{type:mr.mimeType||type||'audio/webm'});url=URL.createObjectURL(blob);mine.src=url;mine.hidden=false;
      d.classList.add('got');L.disabled=false;L.textContent='🔄 다시 녹음';L.onclick=()=>{ready();rec()};V.disabled=!!Rec.why();V.textContent='💾 저장';V.onclick=keep;msg(Rec.why()||'잘 읽었는지 들어 보고 저장해요.');
    };
    d.classList.add('rec');q('.read').scrollTop=0;V.disabled=false;V.textContent='⏹️ 다 읽었어요';V.onclick=()=>{if(mr.state=='recording')mr.stop()};
    const tick=()=>{const s=(Date.now()-t0)/1000|0;msg('🔴 녹음하고 있어요 '+time(s));if(s>=REC_MAX&&mr.state=='recording')mr.stop()};tick();clock=setInterval(tick,250);
  }
  async function keep(){
    if(busy)return;busy=true;L.disabled=V.disabled=true;V.textContent='⏳ 저장하는 중';msg('');
    try{await Rec.sendVoice(i,blob);saved();busy=false;if(gone)return;ready();msg('참 잘 읽었어요! 녹음을 저장했어요.');V.textContent='🎙️ 다시 녹음'}
    catch(e){busy=false;L.disabled=V.disabled=false;V.textContent='💾 저장';msg('저장하지 못했어요. 저장을 한 번 더 눌러요.')}
  }
  const close=()=>{if(busy||(blob&&!Rec.why()&&!confirm('녹음을 저장하지 않고 닫을까요?')))return;gone=true;hush();clearInterval(clock);if(mr&&mr.state=='recording')mr.stop();mine.pause();URL.revokeObjectURL(url);removeEventListener('keydown',key);d.remove();from.focus({preventScroll:true})};
  const key=e=>{if(e.key=='Escape')close();if(e.key=='Tab'){const F=[...d.querySelectorAll('button:not(:disabled),audio:not([hidden])')],k=F.indexOf(document.activeElement);if(k<0||(e.shiftKey?k==0:k==F.length-1)){e.preventDefault();F[e.shiftKey?F.length-1:0].focus()}}};
  q('.x').onclick=close;addEventListener('keydown',key);
  document.body.append(d);ready();(listen?L:V).focus({preventScroll:true});if(listen)talk();
}

// 이야기 놀이에서 틀리면 나오는 고래 팝업: 응원 한마디 + 놀이마다 다른 도움말 (한 바퀴 다 나올 때까지 같은 말은 안 나온다)
const CHEER=['아깝다!','괜찮아요!','거의 다 왔어요!','다시 해 봐요!','조금만 더!','앗, 살짝 달라요!','천천히 해도 돼요!','좋은 도전이에요!','포기하지 말아요!','한 번 더 힘내요!'];
const HELP={
  1:['그림을 한 번 더 보아요.','낱말을 소리 내어 읽어 봐요.','글자 모양을 잘 보아요.','빈칸에 넣어서 읽어 봐요.','이야기에 나온 낱말이에요.'],
  2:['오른쪽이나 아래로 이어요.','첫 글자부터 찾아봐요.','옆에 있는 낱말을 다시 보아요.','한 줄씩 천천히 살펴봐요.','눈을 크게 뜨고 찾아봐요.'],
  3:['더 먼저 일어난 일이 있어요.','이야기의 처음을 떠올려 봐요.','그림을 하나씩 다시 보아요.','누가 무엇을 했는지 생각해요.','그다음에 무슨 일이 있었나요?'],
  4:['이야기를 다시 떠올려 봐요.','두 문장을 끝까지 읽어 봐요.','왼쪽 그림을 잘 보아요.','앞의 문장과 이어서 읽어요.','책으로 돌아가 읽어도 좋아요.']};
const bags={};
function draw(k,list){ // 섞은 주머니에서 하나씩 꺼내고, 비면 다시 섞는다
  const b=bags[k]||(bags[k]={});
  if(!b.left||!b.left.length){b.left=[...list].sort(()=>Math.random()-.5);if(b.left[b.left.length-1]==b.last)b.left.reverse()}
  return b.last=b.left.pop();
}
function oops(g){
  if($('.oops'))return;
  $(`#g${g} .say-line`).textContent='';
  const from=document.activeElement,d=document.createElement('div'),t=Date.now();d.className='oops';
  d.innerHTML=`<div class="card" role="alertdialog" aria-modal="true" aria-labelledby="o-t" aria-describedby="o-p"><img src="/images/입문창작도서/whale${g}.webp" alt="" width="180" height="180"><h4 id="o-t">${draw('c',CHEER)}</h4><p id="o-p">${draw(g,HELP[g])}</p><button class="go">다시 해 볼래요</button></div>`;
  const key=e=>{if(e.key=='Escape')close();if(e.key=='Tab'){e.preventDefault();d.querySelector('button').focus()}};
  const close=()=>{if(Date.now()-t<350)return;d.remove();removeEventListener('keydown',key);if(from&&from.focus)from.focus({preventScroll:true})};
  d.onclick=e=>{if(e.target==d||e.target.closest('button'))close()};
  addEventListener('keydown',key);document.body.append(d);d.querySelector('button').focus({preventScroll:true});
}

// 여덟 편을 묶은 한 권의 차례 화면
function volume(no,ids){
  const list=ids.map(i=>books[i]),name=`입문 창작도서 ${no}권`;
  document.title=name;
  document.body.innerHTML=`<header class="v-top"><h1>${name}</h1><p>읽고 싶은 이야기를 골라요.</p><div class="btns"><button class="print" id="print">학생용 한 권 내려받기</button><button class="print key" id="key">정답지 내려받기</button></div><p class="note" id="note" aria-live="polite" style="margin:16px 0 0"></p></header>
<ul class="shelf">${list.map((B,i)=>`<li><a href="/creative-book/${ids[i]}_season1_12.html"><img src="${src(B,B.cover[0])}" alt=""><b>${B.title}</b></a></li>`).join('')}</ul>`;
  $('#print').onclick=e=>save(e.currentTarget,list,'book',name,no);
  $('#key').onclick=e=>save(e.currentTarget,list,'key',name);
}

// ── 인쇄용 책 (A4 PDF) ──
const script=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{s.remove();no(new Error(u))};document.head.append(s)});
const pics={},load=u=>pics[u]||(pics[u]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>{delete pics[u];no(new Error(u))};i.src=u}));
// 그림을 w×h 칸에 맞게 잘라 그림판으로 돌려준다 (x,y = 가운데 둘 곳, z = 확대)
async function art(B,n,w,h,x=.5,y=.5,z=1){
  const i=await load(src(B,n)),k=Math.max(w/i.width,h/i.height)*z,sw=w/k,sh=h/k,c=document.createElement('canvas');
  c.width=w*2;c.height=h*2;c.style.width=w+'px';c.style.height=h+'px';
  const lim=(v,m)=>Math.max(0,Math.min(m,v));
  c.getContext('2d').drawImage(i,lim(x*i.width-sw/2,i.width-sw),lim(y*i.height-sh/2,i.height-sh),sw,sh,0,0,w*2,h*2);return c;
}
// 작은 표지. 그림 아래에 잔글씨가 있으면 책 자료의 thumb:[세로 자리, 확대]로 가린다
const thumb=(B,w,h)=>art(B,B.cover[0],w,h,.5,...(B.thumb||[.5,1]));
async function buildPaper(B,kind,box){
  const TITLE=B.title,QS=B.blanks,ROWS=B.grid,WORDS=B.find,OS=B.order,SS=sums(B);
  const page=(cls,html)=>{const d=document.createElement('div');d.className='pg '+cls;d.innerHTML=html;box.append(d);
    ++pageNo;if(cls!='p-cover')d.insertAdjacentHTML('beforeend',`<div class="foot"><span>${TITLE}</span><span>${pageNo}</span></div>`);return d};
  const play=(h,p,html)=>page('p-play',`<div class="band"><h2>${h}</h2><p>${p}</p></div><div class="in">${html}</div>`);
  if(kind=='key'){
    const hit=new Set(),f=ROWS.join('');
    WORDS.forEach(w=>{for(let i=0;i<25;i++)for(const st of [1,5]){const at=[...w].map((_,k)=>i+k*st);
      if((st==5||i%5+w.length<=5)&&at.every((p,k)=>f[p]==w[k]))at.forEach(p=>hit.add(p))}});
    const d=play('정답지',TITLE,`<div class="k-row"><div class="x-a" style="width:334px"><h3>빈칸에 글자 넣기</h3>${QS.map(q=>`<p>${q.text.replace(/_/g,`<b>${q.a}</b>`)}</p>`).join('')}</div>
      <div class="x-a" style="width:334px"><h3>숨은 낱말 찾기</h3><div class="k-g">${[...f].map((c,i)=>`<b class="${hit.has(i)?'hit':''}">${c}</b>`).join('')}</div></div></div>
      <div class="x-a"><h3>이야기 순서 맞추기</h3><div class="k-o"></div></div>
      <div class="x-a"><h3>줄거리 정리하기</h3>${SS.map(q=>`<p>${q.part}: ${q.text} <b>${q.t[q.a]}</b></p>`).join('')}</div>`);
    for(const o of [...OS].sort((a,b)=>a[1]-b[1])){const e=document.createElement('div');e.innerHTML=`<p><b>${o[1]}</b> ${o[2]}</p>`;e.prepend(await art(B,o[0],146,186));d.querySelector('.k-o').append(e)}
    return box;
  }
  // 표지
  const cv=page('p-cover',`<div class="t"><p>입문 창작도서</p><h1>${TITLE}</h1></div><div class="me"><div>이름<span style="width:170px"></span></div><div>읽은 날<span style="width:54px"></span>월<span style="width:54px"></span>일</div></div>`);
  const a=await art(B,B.cover[0],794,1123,B.cover[3]||.5,B.cover[1]||.5,B.cover[2]||1),g=a.getContext('2d'),gr=g.createLinearGradient(0,1080,0,1560);
  gr.addColorStop(0,'rgba(238,245,217,0)');gr.addColorStop(1,'rgba(238,245,217,1)');g.fillStyle=gr;g.fillRect(0,1080,a.width,a.height);a.className='art';cv.prepend(a);
  // 본문
  let no=0;
  for(const s of B.scenes){
    const ws=[];
    const lines=s.text.map(sayer(B,no)).map(t=>`<p>${t.replace(/\[(.+?)\]/g,(_,w)=>{ws.push(w);return w})}</p>`).join('');
    const d=page('p-story',`<div class="b"><h2><b>${++no}</b>${s.h}</h2><p class="cut">의미단위로 끊어 읽기 표시(<b> / </b>)를 하며 읽어 보세요.</p>${lines}</div>`+
      (ws.length?`<div class="w">${ws.map(w=>`<div><b>${w}</b>  ${B.words[w]}</div>`).join('')}</div>`:''));
    d.prepend(await art(B,s.img,432,512,.5,s.y??.5));d.insertAdjacentHTML('afterbegin',`<div class="sky ${s.tone}"></div>`);
  }
  // 놀이 1~4
  let d=play('빈칸에 글자 넣기','알맞은 글자를 골라 빈칸에 써요.',QS.map(q=>`<div class="x-q"><div><div class="l">${q.text.split('_').map(t=>`<span>${t}</span>`).join('<div class="h"></div>')}</div><div class="o">${q.t.map(c=>`<b>${c}</b>`).join('')}</div></div></div>`).join(''));
  for(const [i,e] of [...d.querySelectorAll('.x-q')].entries()){const [n,x,y,z]=QS[i].pic;e.prepend(await art(B,n,138,138,x,y,z))}
  play('숨은 낱말 찾기','낱말을 찾아 동그라미 쳐요. 오른쪽이나 아래로 이어져요.',`<div class="x-g">${[...ROWS.join('')].map(c=>`<b>${c}</b>`).join('')}</div><p class="x-h">따라 쓰고, 한 번 더 써요. 마지막 칸은 내 마음대로 써요.</p><div class="x-t">${WORDS.map(w=>`<div>${[...w].map(c=>`<b>${c}</b>`).join('')}${[...w].map(()=>'<div class="v" style="margin:0 0 0 -2px"></div>').join('')}</div>`).join('')}${WORDS.length%2?`<div>${'<div class="v" style="margin:0 0 0 -2px"></div>'.repeat(4)}</div>`:''}</div>`);
  d=play('이야기 순서 맞추기','먼저 일어난 일부터 동그라미 안에 1, 2, 3, 4를 써요.',`<div class="x-o">${OS.map(()=>'<div><i></i></div>').join('')}</div>`);
  for(const [i,e] of [...d.querySelectorAll('.x-o div')].entries())e.prepend(await art(B,OS[i][0],300,410));
  d=play('줄거리 정리하기','이야기에 맞는 말에 동그라미를 색칠해요.',SS.map(q=>`<div class="x-s"><div><span class="part">${q.part}</span><p>${q.text}</p>${q.t.map(c=>`<div class="c"><i></i>${c}</div>`).join('')}</div></div>`).join('')+'<p class="x-h">가장 재미있었던 일을 한 문장으로 써요.</p><div class="x-w"></div><div class="x-w"></div>');d.classList.add('p-sum');
  for(const [i,e] of [...d.querySelectorAll('.x-s')].entries()){const [n,x,y,z]=SS[i].pic;e.prepend(await art(B,n,154,168,x,y,z))}
  // 12쪽째: 한 편을 짝수 쪽으로 맞춰 다음 이야기 표지가 늘 오른쪽에 오게 한다
  const plain=t=>t.replace(/[\[\]]/g,'');
  d=play('문장 따라 쓰기','소리 내어 읽고 동그라미를 색칠해요. 그다음 또박또박 따라 써요.',B.write.map(t=>`<div class="x-r"><div class="h"><div><p>${t}</p><span>소리 내어 읽기<i></i><i></i><i></i></span></div></div>${[0,1,2].map(k=>`<div class="r">${Array.from({length:14},(_,i)=>`<b>${k?'':t[i]||''}</b>`).join('')}</div>`).join('')}</div>`).join(''));
  for(const [i,e] of [...d.querySelectorAll('.x-r .h')].entries()){const s=B.scenes.find(s=>s.text.some(t=>plain(t).includes(B.write[i])));e.prepend(await art(B,s.img,150,104,.5,s.y??.45))}
  return box;
}

// 묶음 책의 표지와 차례
async function buildFront(list,no,box){
  const c=document.createElement('div');c.className='pg p-cover';box.append(c);pageNo=1;
  c.style.background='#ffd45c';
  c.innerHTML=`<div class="t" style="top:96px"><p style="color:var(--ink)">교과기반독서</p><h1>입문 창작도서 ${no}권</h1></div><div class="v-g"></div><div class="me"><div style="white-space:nowrap">이름<span style="width:140px"></span></div><div style="white-space:nowrap">시작한 날<span style="width:46px"></span>월<span style="width:46px"></span>일</div></div>`;
  for(const B of list)c.querySelector('.v-g').append(await thumb(B,158,250));
  const d=document.createElement('div');d.className='pg p-play';box.append(d);pageNo=2;
  d.innerHTML=`<div class="band"><h2>차례</h2><p>다 읽은 책의 동그라미를 색칠해요.</p></div><div class="in v-c">${list.map((B,i)=>`<div><b>${B.title}<span>${6+i*12}쪽</span><i></i></b></div>`).join('')}</div>`;
  for(const [i,e] of [...d.querySelectorAll('.v-c div')].entries())e.prepend(await thumb(list[i],134,184));
  await buildReview(list,no,box);
  buildOmok(no,box);
}
// 차례 뒤 독서 소감표: 한 쪽에 네 편씩 두 쪽
// 독서 소감표 뒤 오목판 한 쪽 (빈 쪽은 넣지 않는다. 표지를 오른쪽에 두는 일은 인쇄팀에서 맞춘다)
function stone(g,x,y,r,dark){
  g.fillStyle=dark?'#24403f':'#fffefa';g.strokeStyle='#24403f';g.lineWidth=2.5;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();
  const f=dark?'#fffefa':'#24403f';g.fillStyle=f;g.strokeStyle=f;g.lineWidth=r*.1;g.lineCap='round';
  for(const k of [-1,1]){g.beginPath();g.arc(x+k*r*.34,y-r*.1,r*.1,0,7);g.fill()}
  g.beginPath();g.arc(x,y+r*.08,r*.26,.25,Math.PI-.25);g.stroke();
  g.fillStyle='rgba(240,130,110,.75)';for(const k of [-1,1]){g.beginPath();g.arc(x+k*r*.6,y+r*.2,r*.14,0,7);g.fill()}
}
const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w*2;c.height=h*2;c.style.width=w+'px';c.style.height=h+'px';const g=c.getContext('2d');g.scale(2,2);f(g);return c};
function buildOmok(no,box){
  {
    const [edge,face,line]=['#f6d9a0','#fdf0d2','#8a6a3a'];
    const d=document.createElement('div');d.className='pg p-play';box.append(d);
    d.innerHTML=`<div class="band"><h2>신나는 오목 놀이</h2><p>줄이 만나는 곳에 번갈아 돌을 그려요. 다섯 개를 먼저 나란히 이으면 이겨요!</p></div><div class="in o-in"><div class="o-n"><div>까만 돌<span></span></div><div>하얀 돌<span></span></div></div><div class="o-b"></div><div class="o-w">이긴 사람<span></span></div></div><div class="foot"><span>입문 창작도서 ${no}권</span><span>${++pageNo}</span></div>`;
    [...d.querySelectorAll('.o-n div')].forEach((e,i)=>e.prepend(paint(52,52,g=>stone(g,26,26,22,!i))));
    const W=700,N=15,S=44,O=(W-S*(N-1))/2;
    d.querySelector('.o-b').append(paint(W,W,g=>{
      const rr=(x,y,w,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+w,r);g.arcTo(x+w,y+w,x,y+w,r);g.arcTo(x,y+w,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
      g.fillStyle=edge;rr(0,0,W,38);g.fill();g.fillStyle=face;rr(14,14,W-28,28);g.fill();
      g.strokeStyle=line;for(let i=0;i<N;i++){g.lineWidth=i%(N-1)?1.4:3;const p=O+i*S;g.beginPath();g.moveTo(O,p);g.lineTo(W-O,p);g.moveTo(p,O);g.lineTo(p,W-O);g.stroke()}
      g.fillStyle=line;for(const [x,y] of [[3,3],[11,3],[7,7],[3,11],[11,11]]){g.beginPath();g.arc(O+x*S,O+y*S,5.5,0,7);g.fill()}
    }));
  }
}
const FEEL=['재미있어요','신나요','따뜻해요','놀라워요','슬퍼요'];
function stars(){
  const c=document.createElement('canvas'),n=5,s=40;c.width=n*s*2;c.height=s*2;c.style.width=n*s+'px';c.style.height=s+'px';
  const g=c.getContext('2d');g.scale(2,2);g.lineJoin='round';g.lineWidth=2.4;g.strokeStyle='#d99a1c';g.fillStyle='#fffefa';
  for(let k=0;k<n;k++){g.beginPath();for(let i=0;i<10;i++){const r=i%2?8.2:16,a=-Math.PI/2+i*Math.PI/5;g.lineTo(s*k+s/2+r*Math.cos(a),s/2+1.5+r*Math.sin(a))}g.closePath();g.fill();g.stroke()}
  return c;
}
async function buildReview(list,no,box){
  for(let p=0;p<list.length;p+=4){
    const L=list.slice(p,p+4),d=document.createElement('div');d.className='pg p-play';box.append(d);
    d.innerHTML=`<div class="band"><h2>나의 독서 소감표</h2><p>한 편을 읽을 때마다 별과 내 마음을 색칠하고, 느낀 점을 써요.</p></div><div class="in r-l">${L.map((B,i)=>`<div class="r-c c${i}"><div class="r-b"><h3>${B.title}</h3><div class="r-s"></div><div class="r-f">${FEEL.map(f=>`<span>${f}</span>`).join('')}</div><div class="r-w"><b>느낀 점</b></div><div class="r-w"></div></div></div>`).join('')}</div><div class="foot"><span>입문 창작도서 ${no}권</span><span>${++pageNo}</span></div>`;
    for(const [i,e] of [...d.querySelectorAll('.r-c')].entries()){e.prepend(await thumb(L[i],132,184));e.querySelector('.r-s').append(stars())}
  }
}
// 묶음 책의 뒤표지: 고래 그림과 책 이름, 오른쪽 아래에 책값 배지
const PRICE='14,000원',WHALE='/images/브레인문해력로고_투명.png';
async function buildBack(no,box){
  // 뒤표지가 양면 인쇄에서 맨 바깥에 오도록 바로 앞에 놀이 한 쪽을 둔다 (모두 103쪽)
  const f=document.createElement('div');f.className='pg p-play';box.append(f);
  f.innerHTML=`<div class="band"><h2>내가 좋아한 이야기</h2><p>가장 재미있었던 이야기를 그림으로 그려 봐요.</p></div><div class="in"><div class="f-n">책 이름<span></span></div><div class="f-d"></div><p class="x-h">왜 이 이야기가 좋았나요?</p><div class="x-w" style="height:44px"></div><div class="x-w"></div></div><div class="foot"><span>입문 창작도서 ${no}권</span><span>${++pageNo}</span></div>`;
  const d=document.createElement('div');d.className='pg p-back';box.append(d);
  d.innerHTML=`<p class="n">교과기반독서</p><h2>입문 창작도서 ${no}권</h2><p class="m">브레인문해력</p>`;
  const cv=(w,h,c)=>{const e=document.createElement('canvas');e.width=w*2;e.height=h*2;e.style.width=w+'px';e.style.height=h+'px';e.className=c;d.append(e);const g=e.getContext('2d');g.scale(2,2);return g};
  const i=await load(WHALE);let g=cv(400,400,'whale');
  g.fillStyle='#fffefa';g.beginPath();g.arc(200,200,200,0,7);g.fill();
  g.drawImage(i,440,260,1980,1130,40,109,320,182.6);
  g=cv(196,196,'price');g.translate(98,98);
  g.fillStyle='#d94f3a';g.beginPath();g.arc(0,0,88,0,7);g.fill();
  for(let k=0;k<20;k++){const a=k*Math.PI/10;g.beginPath();g.arc(86*Math.cos(a),86*Math.sin(a),11,0,7);g.fill()}
  g.strokeStyle='#fffefa';g.lineWidth=2.5;g.setLineDash([1,8]);g.lineCap='round';g.beginPath();g.arc(0,0,79,0,7);g.stroke();
  g.fillStyle='#fffefa';g.font='700 31px "둥근미소"';g.textAlign='center';g.textBaseline='alphabetic';
  const m=g.measureText(PRICE);g.fillText(PRICE,0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
}
// 책등은 원래 크기(11×303mm)와 선명한 글자를 지키려고 원본 PDF를 그대로 맨 뒤에 붙인다
async function saveWithSpine(pdf,no,file){
  if(!window.PDFLib)await script('/vendor/pdf-lib.min.js');
  const r=await fetch(encodeURI(`/images/입문창작도서/입문_창작도서_${no}권_교과기반독서_책등.pdf?v=20261231b`));if(!r.ok)throw new Error('책등 파일 없음');
  const out=await PDFLib.PDFDocument.load(pdf.output('arraybuffer')),spine=await PDFLib.PDFDocument.load(await r.arrayBuffer());
  (await out.copyPages(spine,[0])).forEach(p=>out.addPage(p));
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([await out.save()],{type:'application/pdf'}));a.download=file;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
let pageNo=0;
async function save(b,list,kind,name,volNo){
  const note=$('#note'),label=b.textContent,both=[$('#print'),$('#key')];both.forEach(x=>x.disabled=true);note.textContent='';
  const box=document.createElement('div');box.id='paper';document.body.append(box);
  try{
    b.textContent='만들고 있어요';
    if(!window.html2canvas)await script('/vendor/html2canvas.min.js');
    if(!window.jspdf)await script('/vendor/jspdf.umd.min.js');
    await Promise.all([document.fonts.load('400 20px "둥근미소"','가'),document.fonts.load('700 20px "둥근미소"','가'),document.fonts.load('400 20px "받아쓰기"','가')]);
    const pdf=new jspdf.jsPDF({unit:'mm',format:'a4',compress:true}),total=list.length*(kind=='key'?1:12)+(volNo?7:0);
    let done=0;
    // 한 편씩 만들고 바로 지워서 태블릿에서도 메모리가 넘치지 않게 한다
    const flush=async()=>{
      for(const p of [...box.children]){
        b.textContent=`만들고 있어요 ${done+1}/${total}`;
        const c=await html2canvas(p,{scale:2.2,backgroundColor:'#fff',logging:false,windowWidth:1200,ignoreElements:e=>e.matches('.cover,#story,#play,.v-top,.shelf')});
        if(done++)pdf.addPage();pdf.addImage(c.toDataURL('image/jpeg',.88),'JPEG',0,0,210,297);c.width=c.height=0;
      }
      box.textContent='';
    };
    pageNo=0;
    if(volNo){await buildFront(list,volNo,box);await flush()}
    for(const B of list){await buildPaper(B,kind,box);await flush()}
    if(volNo){await buildBack(volNo,box);await flush()}
    const file=name.replace(/ /g,'_')+(kind=='key'?'_정답지.pdf':'_학생용.pdf');
    if(volNo&&kind!='key')await saveWithSpine(pdf,volNo,file);else pdf.save(file);
    note.textContent='다 만들었어요. 내려받은 파일을 열어 인쇄해요.';
  }catch(e){console.error(e);note.textContent='파일을 만들지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.'}
  finally{box.remove();both.forEach(x=>x.disabled=false);b.textContent=label}
}

window.INTRO12={add(id,b){books[id]=b},books,show,volume};
})();
