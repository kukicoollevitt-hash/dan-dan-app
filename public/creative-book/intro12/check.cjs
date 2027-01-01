// 책 내용 점검: node check.cjs
const fs=require('fs'),path=require('path'),pub=path.join(__dirname,'../..');global.INTRO12={add(id,b){B[id]=b}};const B={};
for(const f of fs.readdirSync(__dirname))if(/^[a-z]+\d+\.js$/.test(f)&&f!='intro12.js')eval(fs.readFileSync(path.join(__dirname,f),'utf8'));
for(const [id,b] of Object.entries(B)){const e=[],bad=(c,m)=>c&&e.push(m);
 const has=n=>['NFC','NFD'].some(k=>fs.existsSync((pub+b.dir+'/'+n+'.jpg').normalize(k)));
 bad(b.scenes.length!=6,'장면 수');const used=new Set();
 const len=b.scenes.map((s,i)=>{const t=s.text.join('').replace(/[\[\]]/g,'');bad(!has(s.img),'그림 '+s.img);bad(s.text.length>8,'줄 '+(i+1));
  s.text.forEach(l=>{const n=l.replace(/[\[\]]/g,'').length;bad(n>25,`긴 줄 ${i+1}: ${l}`);(l.match(/\[(.+?)\]/g)||[]).forEach(w=>{w=w.slice(1,-1);bad(!b.words[w],'뜻 없음 '+w);bad(used.has(w),'낱말 겹침 '+w);used.add(w)});bad(/^[“‘]/.test(l)&&!/[”’]$/.test(l)&&!/[”’] /.test(l),'따옴표 '+l)});return t.replace(/\s/g,'').length});
 Object.keys(b.words).forEach(w=>bad(!used.has(w),'안 쓴 뜻 '+w));len.forEach((n,i)=>bad(n<88||n>125,`글자 수 ${i+1}: ${n}`));
 if(b.cut)b.scenes.forEach((s,i)=>s.text.forEach((l,k)=>{const c=(b.cut[i]||[])[k]||'';bad(c.replace(/\|/g,' ')!=l,`끊은 글이 본문과 다름 ${i+1}: ${l}`);bad(c.split('|').length>6,'덩어리 많음 '+l)}));
 const q=t=>t.replace(/[\[\]]/g,'');bad(!b.write||b.write.length!=3,'따라 쓰기 수');let last=0;(b.write||[]).forEach(w=>{const i=b.scenes.findIndex(s=>s.text.some(t=>q(t).includes(w)));bad(i<0,'이야기에 없는 문장 '+w);bad(w.length>14,'긴 따라 쓰기 '+w);bad(i<last,'따라 쓰기 순서 '+w);last=i});
 bad(b.blanks.length!=5,'빈칸 수');b.blanks.forEach(q=>bad(!q.t.includes(q.a)||new Set(q.t).size!=3||!has(q.pic[0])||!q.text.includes('_'),'빈칸 '+q.text));
 const g=b.grid.join('');bad(g.length!=25,'글자판');b.find.forEach(w=>{let n=0;for(let i=0;i<25;i++)for(const s of[1,5,-1,-5]){if(Math.abs(s)==1&&Math.floor(i/5)!=Math.floor((i+s*(w.length-1))/5))continue;if([...w].every((c,k)=>g[i+k*s]==c))n++}bad(n!=1,`낱말 ${w} ${n}번`);bad(w.length!=2,`낱말은 두 글자여야 교재 쓰기 칸이 한 쪽에 들어간다: ${w}`)});
 bad([...b.order].map(o=>o[1]).sort().join('')!='1234','순서');b.order.forEach(o=>bad(!has(o[0]),'순서 그림'));bad(b.sum.length!=3||b.sum.some(q=>q.t.length!=2||!has(q.pic[0])),'줄거리');
 console.log(id,b.title,len.join(' '),e.length?'\n  '+e.join('\n  '):'통과')}
