// 국어 30일: 초5와 중2가 함께 쓰는 프로그램. 학년마다 lessons.js와 저장하는 곳(INFO.key)이 달라서 기록이 섞이지 않는다.
{
const app=document.getElementById('app'),$=s=>app.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const LAST=DAYS.length,BOOK=INFO.book;
if(!/github\.io$/.test(location.hostname))document.getElementById('home').hidden=true;
// 기록 (이 휴대폰과 가족 구글 시트에 남아요)
let S={done:{},wrong:{},note:{},best:0,sentNote:{},queue:[]};
try{S={...S,...JSON.parse(localStorage.getItem(INFO.key)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(INFO.key,JSON.stringify(S))}catch{}};
// 독서 미션과 같은 구글 시트로 보낸다. 인터넷이 끊기면 모아 두었다가 다음에 보낸다
const SHEET_URL='https://script.google.com/macros/s/AKfycby09j_ItIOwAMypHBEK5njvHHKA0Os7PbyhNprIgtJ23z8HBfVdql_ScKXYlzC8aOYc/exec',LIVE=location.hostname==='family-07.github.io';
let sending=false;
async function flush(){if(sending||!LIVE)return;sending=true;try{while(S.queue.length){await fetch(SHEET_URL,{method:'POST',mode:'no-cors',keepalive:true,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(S.queue[0])});S.queue.shift();save()}}catch{}sending=false}
const send=row=>{if(!LIVE)return;S.queue.push({at:new Date().toISOString(),device:navigator.userAgent.slice(0,60),book:BOOK,...row});S.queue=S.queue.slice(-200);save();flush()};
const dayName=n=>`${n}일. ${DAYS[n-1].t}`,progress=()=>`마친 날 ${Object.keys(S.done).length}/${LAST}일`;
const took=ms=>{const s=Math.round(ms/1000);return s<60?`${s}초 걸림`:`${Math.floor(s/60)}분 ${s%60}초 걸림`};
const qText=id=>{const[d,j]=id.split('-');return`(${d}일) ${j==='k'?DAYS[d-1].k.q:DAYS[d-1].z[j][0]}`};
const sendResult=(type,chapter,r,ms,memo='')=>{const v=Object.values(r);send({type,chapter,quiz:`${v.length}문제 중 ${v.filter(Boolean).length}개`,memo:[memo,took(ms),progress()].filter(Boolean).join(' · '),q:Object.keys(r).filter(k=>!r[k]).map(qText).join(' / ')})};
const sendNotes=()=>{for(const n in S.note){const t=S.note[n].trim();if(t&&t!==S.sentNote[n]){S.sentNote[n]=t;send({type:'글쓰기',chapter:dayName(n),events:t,q:DAYS[n-1].w.q,memo:progress()})}}};
const era=n=>ERAS.find(e=>n>=e.d[0]&&n<=e.d[1]),stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const go=h=>{if(location.hash==='#'+h)route();else location.hash=h};
const page=(title,html,c)=>{document.getElementById('hd').textContent=title;document.documentElement.style.setProperty('--era',c||INFO.color);app.innerHTML=html;scrollTo(0,0)};
// 읽을 글
const text=x=>`<section class="txt${x.v?' v':''}"><h3>${esc(x.t)}</h3>${x.by?`<small>${esc(x.by)}</small>`:''}${x.tb?`<table>${x.tb.map((r,i)=>`<tr>${r.map((c,j)=>i&&j?`<td>${esc(c)}</td>`:`<th scope="${i?'row':'col'}">${esc(c)}</th>`).join('')}</tr>`).join('')}</table>`:''}${x.p.map(p=>`<p>${esc(p)}</p>`).join('')}</section>`;
// 첫 화면
function home(){
 const n=DAYS.findIndex((_,i)=>!S.done[i+1])+1,all=Object.keys(S.done).length,wr=Object.keys(S.wrong).length,d=DAYS[n-1];
 const row=i=>{const w=(S.note[i]||'').trim();return`<button class="day${S.done[i]?' on':''}" data-go="day=${i}"><span class="n">${i}</span><span class="tt">${esc(DAYS[i-1].t)}</span><span class="st">${S.done[i]?`<span role="img" aria-label="별 ${S.done[i]}개">${stars(S.done[i])}</span>`:''}${w?'<br>글 씀':''}</span></button>`+(i%5===0?`<button class="day rv" data-go="mix=${i}"><span class="tt"><b>${i-4}~${i}일 모아 풀기</b><br>섞어서 8문제</span></button>`:'')};
 page(BOOK,`<section id="hero"><div class="w">${n?`<p>${INFO.name} 1학기 · ${n}일째</p><h1>${esc(d.t)}</h1><p class="q">${esc(d.q)}</p><button class="btn" data-go="day=${n}">${all?'이어서 공부하기':'공부 시작하기'}</button>`:`<h1>${LAST}일 공부를 모두 마쳤어요</h1><p class="q">이제 총정리 30문제에 도전해요.</p><button class="btn" data-go="test">총정리 풀기</button>`}</div></section>
 <main class="w"><div class="sum"><span>마친 날 <b>${all}일</b> / ${LAST}일</span>${S.best?`<span>총정리 최고 <b>${S.best}점</b></span>`:''}</div>
 ${wr?`<button class="btn sub" data-go="again">틀린 문제 다시 풀기 (${wr}개)</button>`:''}
 ${ERAS.map(e=>`<section class="era" style="--c:${e.c}"><h2>${e.n}</h2><p>${e.w}</p>${Array.from({length:e.d[1]-e.d[0]+1},(_,k)=>row(e.d[0]+k)).join('')}</section>`).join('')}
 <section class="era" style="--c:${INFO.color}"><h2>30일째, 총정리</h2><p>처음부터 끝까지 30문제</p><button class="btn sub" data-go="test">총정리 풀기</button></section>
 <details class="src"><summary>이 페이지를 만든 자료</summary><p>${INFO.about}</p><p>공부 기록은 이 휴대폰과 가족 구글 시트에 남아요. 학년마다 따로 저장돼요.</p></details></main>`)}
// 하루 공부
const head=(n,st)=>{const d=DAYS[n-1];return`<div class="top"><div class="w"><p>${n}일째 · ${esc(d.y)}</p><h1>${esc(d.t)}</h1></div></div><div class="w steps">${[['read','배우기'],['text','글 읽기'],['quiz','퀴즈']].map(([k,t])=>`<button data-go="day=${n}&step=${k}"${k===st?' aria-current="step"':''}>${t}</button>`).join('')}</div>`};
function read(n){const d=DAYS[n-1];
 page(BOOK,head(n,'read')+`<main class="w"><p class="ask">${esc(d.q)}</p>${d.s.map(([h,p])=>`<section class="s"><h3>${esc(h)}</h3><p>${esc(p)}</p></section>`).join('')}
 ${d.ex?`<dl class="cmp">${d.ex.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`:'<p></p>'}
 <button class="btn" data-go="day=${n}&step=text">글 읽기</button>
 <details class="src"><summary>교육과정과 확인한 자료</summary>${d.c.map(c=>`[${c}] ${esc(STD[c])}`).join('<br>')}${(d.src||[]).map(([t,u])=>`<br><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`).join('')}</details></main>`,era(n).c)}
function reading(n){page(BOOK,head(n,'text')+`<main class="w">${text(DAYS[n-1].x)}<button class="btn" data-go="day=${n}&step=quiz">퀴즈 풀기</button></main>`,era(n).c)}
// 문제 풀기: id는 '날-번호', 모두 고르기는 '날-k'
function run({title,ids,color,again=true,review=false,done}){
 const total=ids.length,t0=Date.now();let q=ids.map(id=>[id,true]),pass=0;const first={};
 const next=()=>{if(!q.length)return done(first,Date.now()-t0);const[id,fresh]=q.shift(),[dn,k]=id.split('-'),d=DAYS[dn-1],many=k==='k';document.documentElement.style.setProperty('--era',color||era(+dn).c);
  const z=many?[d.k.q]:d.z[k],good=many?d.k.a:[z[1]],op=mix(many?[...d.k.a,...d.k.b]:z.slice(1,5));
  $('#qz').innerHTML=`<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${pass}" aria-label="맞힌 문제"><i style="width:${pass/total*100}%"></i></div>${fresh?'':'<p style="margin:0">아까 틀린 문제예요.</p>'}<h2 class="qq">${esc(z[0])}</h2>${many?'<p style="margin:0 0 10px">여러 개를 고른 다음 확인을 눌러요.</p>':''}<details><summary>글 보기: ${esc(d.x.t)}</summary>${text(d.x)}</details>
  <div id="bd">${op.map(t=>`<button class="op"${many?' aria-pressed="false"':''}>${esc(t)}</button>`).join('')}${many?'<button class="btn" id="ck" disabled>확인</button>':''}</div><div id="fb" aria-live="polite"></div>`;scrollTo(0,0);
  const bs=[...app.querySelectorAll('.op')];
  const end=picked=>{const ok=picked.length===good.length&&picked.every(t=>good.includes(t));
   bs.forEach((b,i)=>{b.disabled=true;if(good.includes(op[i]))b.classList.add('ok');else if(picked.includes(op[i]))b.classList.add('no')});$('#ck')?.remove();
   if(fresh){first[id]=ok;if(!ok)S.wrong[id]=2;else if(review){S.wrong[id]=(S.wrong[id]||1)-1;if(S.wrong[id]<1)delete S.wrong[id]}save()}
   if(ok||!again)pass++;else q.push([id,false]);
   const ex=many?d.k.ex:z[5];$('#fb').innerHTML=`<div class="ex"><b>${ok?'맞았어요!':'아쉬워요.'}</b>${ok?'':many?'초록색이 모두 답이에요. ':`답은 ‘${esc(z[1])}’. `}${esc(ex)}${!ok&&again?' 조금 뒤에 다시 나와요.':''}</div><button class="btn">${q.length?'다음 문제':'결과 보기'}</button>`;const b=$('#fb .btn');b.onclick=next;b.scrollIntoView({block:'nearest',behavior:'smooth'})};
  if(many){const on=()=>op.filter((_,i)=>bs[i].getAttribute('aria-pressed')==='true');bs.forEach(b=>b.onclick=()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');$('#ck').disabled=!on().length});$('#ck').onclick=()=>end(on())}
  else bs.forEach((b,i)=>b.onclick=()=>end([op[i]]))};
 page(title,`<main class="w" id="qz"></main>`,color);next()}
const dayIds=n=>['0','1','2','3','k'].map(k=>n+'-'+k);
function quiz(n){run({title:`${n}일째 퀴즈`,ids:mix(dayIds(n)),color:era(n).c,done:(r,ms)=>{
  const ok=Object.values(r).filter(Boolean).length,s=ok===5?3:ok>=3?2:1,w=DAYS[n-1].w;S.done[n]=Math.max(S.done[n]||0,s);save();sendResult('하루 퀴즈',dayName(n),r,ms,`별 ${s}개`);
  $('#qz').innerHTML=`<div class="end"><div class="big" role="img" aria-label="별 ${s}개">${stars(s)}</div><h2>5문제 가운데 ${ok}개를 한 번에 맞혔어요</h2></div><label for="nt">${esc(w.q)}</label><textarea id="nt" maxlength="300"></textarea><button class="btn sub" id="mo">예시 보기</button><div id="mx" aria-live="polite"></div><p></p>
  ${n%5===0?`<button class="btn" data-go="mix=${n}">${n-4}~${n}일 모아 풀기</button><button class="btn sub" data-go="day=${n+1}">${n+1}일째로 가기</button>`:n<LAST?`<button class="btn" data-go="day=${n+1}">${n+1}일째로 가기</button>`:'<button class="btn" data-go="test">총정리 풀기</button>'}<button class="btn sub" data-go="">처음 화면으로</button>`;scrollTo(0,0);
  // 예시는 내 글을 먼저 쓴 다음에 볼 수 있다
  const t=$('#nt'),enough=()=>t.value.trim().length>=10;t.value=S.note[n]||'';t.oninput=()=>{S.note[n]=t.value;save()};t.onchange=sendNotes;
  $('#mo').onclick=()=>{if(!enough()){$('#mx').innerHTML='<div class="ex">먼저 내 글을 열 글자 넘게 써요. 그다음에 예시를 볼 수 있어요.</div>';return}$('#mx').innerHTML=`<div class="ex"><b>이렇게 쓸 수도 있어요</b>${esc(w.m)}<br>내 글과 견주어 보고, 고치고 싶은 곳은 위에서 고쳐요.</div>`}}})}
const fin=(h,p,extra='')=>{$('#qz').innerHTML=`<div class="end"><div class="big">${h}</div><p>${p}</p></div>${extra}<button class="btn" data-go="">처음 화면으로</button>`;scrollTo(0,0)};
const count=r=>Object.values(r).filter(Boolean).length;
function mixed(n){const ds=[n-4,n-3,n-2,n-1,n],one=ds.map(d=>mix(dayIds(d))),ids=mix([...one.map(a=>a[0]),...mix(one.flatMap(a=>a.slice(1))).slice(0,3)]);
 run({title:`${n-4}~${n}일 모아 풀기`,ids,done:(r,ms)=>{sendResult('모아 풀기',`${n-4}~${n}일`,r,ms);fin(`8개 중 ${count(r)}개`,count(r)===8?'한 번에 모두 맞혔어요!':'틀린 문제는 처음 화면에서 다시 풀 수 있어요.')}})}
function again(){const ids=mix(Object.keys(S.wrong)).slice(0,10);if(!ids.length)return go('');
 run({title:'틀린 문제 다시',ids,review:true,done:(r,ms)=>{const l=Object.keys(S.wrong).length;sendResult('틀린 문제 다시 풀기','',r,ms,`남은 문제 ${l}개`);fin(l?`남은 문제 ${l}개`:'모두 풀었어요!',l?'같은 문제를 여러 번 맞혀야 목록에서 사라져요.':'틀린 문제를 모두 익혔어요.')}})}
function test(){const x=1+(Math.random()*LAST|0),ids=DAYS.flatMap((_,i)=>mix(dayIds(i+1)).slice(0,i+1===x?2:1));
 run({title:'총정리 30문제',ids,again:false,done:(r,ms)=>{const c=count(r);S.best=Math.max(S.best,c);save();sendResult('총정리','30일. 총정리',r,ms,`최고 ${S.best}점`);
  fin(`30점 중 ${c}점`,c>=27?'1학기 국어를 아주 잘 알고 있어요!':c>=20?'잘하고 있어요. 점수가 낮은 묶음을 한 번 더 봐요.':'점수가 낮은 묶음을 다시 읽고 또 도전해요.',ERAS.map(e=>{const a=Object.entries(r).filter(([k])=>{const d=+k.split('-')[0];return d>=e.d[0]&&d<=e.d[1]});return`<div class="pe"><span>${e.n}</span><b>${a.filter(v=>v[1]).length} / ${a.length}</b></div>`}).join('')+'<p></p>')}})}
app.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(b.dataset.go)});
function route(){sendNotes();const h=new URLSearchParams(location.hash.slice(1)),n=+h.get('day'),m=+h.get('mix');
 if(n>=1&&n<=LAST&&n%1===0)return({text:reading,quiz}[h.get('step')]||read)(n);
 if(m&&m%5===0&&m<=25)return mixed(m);if(h.has('again'))return again();if(h.has('test'))return test();home()}
addEventListener('online',flush);addEventListener('hashchange',route);addEventListener('pagehide',sendNotes);route();flush();
}
