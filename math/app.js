// 수학 30일 공부 화면. 쪽마다 APP(이름, 저장 자리, 자료), UNITS, DAYS를 먼저 정해 둔다
{
const app=document.getElementById('app'),$=s=>app.querySelector(s),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// 수식 표시: {3/4} 분수, {2 3/4} 대분수, ^2 거듭제곱, °3 순환마디의 점, 글자 a b x y n은 기울임
const M=s=>josa(s).replace(/(\d+\.\d*°[\d°]*)|\{(?:(\d+) (?=\d+\/))?([^{}\/]+)\/([^{}]+)\}|\^\(([^)]+)\)|\^(\d+|[a-z□])|°(\d)|([A-Za-z]+)|([&<>"'-])/g,(m,z,w,n,d,e,f,o,l,c)=>
 z?`<span class="mx">${z.replace(/°(\d)/g,'<span class="dt">$1</span>')}</span>`:n?`<span class="mx">${w||''}<span class="fr"><span>${M(n)}</span><span>${M(d)}</span></span></span>`:e||f?`<sup>${M(e||f).replace(/m/g,'<i>m</i>')}</sup>`:o?`<span class="dt">${o}</span>`:l?/^[abxyn]+$/.test(l)?`<i>${l}</i>`:l:c==='-'?'−':esc(c));
const plain=s=>josa(s).replace(/@/g,'□').replace(/\{(\d+) (\d+\/\d+)\}/g,'$1과 $2').replace(/[{}°]/g,'');
if(!/github\.io$/.test(location.hostname))document.getElementById('home').hidden=true;
// 기록 (이 기기와 가족 구글 시트에 남아요)
let S={done:{},wrong:{},note:{},best:0,sentNote:{},queue:[]};
try{S={...S,...JSON.parse(localStorage.getItem(APP.key)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(APP.key,JSON.stringify(S))}catch{}};
// 독서 미션과 같은 구글 시트로 보낸다. 인터넷이 끊기면 모아 두었다가 다음에 보낸다
const SHEET_URL='https://script.google.com/macros/s/AKfycby09j_ItIOwAMypHBEK5njvHHKA0Os7PbyhNprIgtJ23z8HBfVdql_ScKXYlzC8aOYc/exec',LIVE=location.hostname==='family-07.github.io';
let sending=false;
async function flush(){if(sending||!LIVE)return;sending=true;try{while(S.queue.length){await fetch(SHEET_URL,{method:'POST',mode:'no-cors',keepalive:true,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(S.queue[0])});S.queue.shift();save()}}catch{}sending=false}
const send=row=>{if(!LIVE)return;S.queue.push({at:new Date().toISOString(),device:navigator.userAgent.slice(0,60),book:APP.name,...row});S.queue=S.queue.slice(-200);save();flush()};
const dayName=n=>`${n}일. ${DAYS[n-1].t}`,progress=()=>`마친 날 ${Object.keys(S.done).length}/29일`;
const count=r=>Object.values(r.ok).filter(Boolean).length;
const spent=r=>{const s=Math.round((Date.now()-r.t0)/1000);return`걸린 시간 ${s<60?s+'초':Math.round(s/60)+'분'}`};
const sendResult=(type,chapter,r,memo='')=>send({type,chapter,quiz:`${Object.keys(r.ok).length}문제 중 ${count(r)}개`,memo:[memo,spent(r),progress()].filter(Boolean).join(' · '),q:Object.keys(r.ok).filter(k=>!r.ok[k]).map(k=>`(${k.split('-')[0]}일) ${r.text[k]}`).join(' / ')});
const sendNotes=()=>{for(const n in S.note){const t=S.note[n].trim();if(t&&t!==S.sentNote[n]){S.sentNote[n]=t;send({type:'한 문장',chapter:dayName(n),events:t,memo:progress()})}}};
const era=n=>UNITS.find(e=>n>=e.d[0]&&n<=e.d[1]),stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const go=h=>{if(location.hash==='#'+h)route();else location.hash=h};
let onKey=null;
const page=(html,c)=>{onKey=null;document.documentElement.style.setProperty('--era',c||'#1d2b4f');app.innerHTML=html;scrollTo(0,0)};
// 첫 화면
function home(){
 const n=DAYS.findIndex((_,i)=>!S.done[i+1])+1,all=Object.keys(S.done).length,wr=Object.keys(S.wrong).length,d=DAYS[n-1];
 const row=i=>`<button class="day${S.done[i]?' on':''}" data-go="day=${i}"><span class="n">${i}</span><span class="tt">${M(DAYS[i-1].t)}</span><span class="st" aria-label="${S.done[i]?`별 ${S.done[i]}개`:'아직'}">${S.done[i]?stars(S.done[i]):''}</span></button>`+(i%5===0?`<button class="day rv" data-go="mix=${i}"><span class="tt"><b>${i-4}~${i}일 모아 풀기</b><br>섞어서 8문제</span></button>`:'');
 page(`<section id="hero"><div class="w">${n?`<p>${n}일째 · ${M(d.t)}</p><h1>${M(d.q)}</h1><button class="btn" data-go="day=${n}">${all?'이어서 공부하기':'공부 시작하기'}</button>`:`<p>29일 공부를 모두 마쳤어요</p><h1>이제 총정리 30문제에 도전해요</h1><button class="btn" data-go="test">총정리 풀기</button>`}</div></section>
 <main class="w"><div class="sum"><span>마친 날 <b>${all}일</b> / 29일</span>${S.best?`<span>총정리 최고 <b>${S.best}점</b></span>`:''}</div>
 ${wr?`<button class="btn sub" data-go="again">틀린 문제 다시 풀기 (${wr}개)</button>`:''}
 ${UNITS.map(e=>`<section class="era" style="--c:${e.c}"><h2>${e.n}</h2><p>${e.w}</p>${Array.from({length:e.d[1]-e.d[0]+1},(_,k)=>row(e.d[0]+k)).join('')}</section>`).join('')}
 <section class="era" style="--c:#1d2b4f"><h2>30일째, 총정리</h2><p>처음부터 끝까지 30문제</p><button class="btn sub" data-go="test">총정리 풀기</button></section>
 <details><summary>이 페이지를 만든 기준</summary>${APP.src} 공부 기록은 이 기기와 가족 구글 시트에 남아요.</details></main>`)}
const head=(n,st)=>`<div class="top"><div class="w"><p>${n}일째 · ${era(n).n}</p><h1>${M(DAYS[n-1].t)}</h1></div></div><div class="w steps">${[['why','원리'],['ex','따라 풀기'],['quiz','문제']].map(([k,t])=>`<button data-go="day=${n}&step=${k}"${k===st?' aria-current="step"':''}>${t}</button>`).join('')}</div>`;
// 움직여 보는 그림
const LAB={
 play(b,w){const v=w.sl.map(s=>s[3]);b.innerHTML=`<div class="pic"></div><p class="say" aria-live="polite"></p>`+w.sl.map((s,i)=>`<div class="sl"><span>${M(s[0])} <b></b></span><button data-i="${i}" data-s="-1" aria-label="줄이기">−</button><input type="range" min="${s[1]}" max="${s[2]}" step="${s[4]||1}" aria-label="${esc(s[0])}"><button data-i="${i}" data-s="1" aria-label="늘리기">+</button></div>`).join('');
  const f=()=>{const[g,t]=w.d(...v);b.querySelector('.pic').innerHTML=g;b.querySelector('.say').innerHTML=M(t);b.querySelectorAll('.sl').forEach((e,i)=>{e.querySelector('b').innerHTML=M(w.sl[i][5]?w.sl[i][5](v[i]):v[i]);e.querySelector('input').value=v[i]})};
  b.querySelectorAll('input').forEach((e,i)=>e.oninput=()=>{v[i]=+e.value;f()});
  b.querySelectorAll('.sl button').forEach(e=>e.onclick=()=>{const i=+e.dataset.i,s=w.sl[i];v[i]=Math.max(s[1],Math.min(s[2],+(v[i]+e.dataset.s*(s[4]||1)).toFixed(4)));f()});f()},
 // 한 장씩 넘기는 풀이 그림
 film(b,w){let i=0;const f=()=>{const[g,t]=w.f[i];b.innerHTML=`<div class="pic">${g}</div><p class="say" aria-live="polite">${M(t)}</p><div class="pick"><button${i?'':' disabled style="opacity:.4"'}>이전</button><button>${i<w.f.length-1?`다음 (${i+1}/${w.f.length})`:'처음부터'}</button></div>`;const[p,n]=b.querySelectorAll('button');p.onclick=()=>{i--;f()};n.onclick=()=>{i=(i+1)%w.f.length;f()}};f()},
 // 먼저 계산할 기호 누르기
 order(b,w){let k=0,t,msg;const pr={'+':1,'-':1,'×':2,'÷':2},st=()=>{t=w.e[k].split(' ');msg='먼저 계산할 기호를 눌러요.'};st();
  const f=()=>{b.innerHTML=`<div class="toks">${t.map((x,i)=>pr[x]?`<button data-i="${i}" aria-label="${x}">${M(x)}</button>`:`<span>${x}</span>`).join('')}</div><p class="say" aria-live="polite">${M(msg)}</p><div class="pick"><button>이 식 다시</button><button>다른 식</button></div>`;
   b.querySelectorAll('.toks button').forEach(e=>e.onclick=()=>{const i=+e.dataset.i,o=t[i],a=+t[i-1],c=+t[i+1],L=t[i-2],N=t[i+2];
    if(isNaN(a)||isNaN(c)){msg='옆에 괄호가 있어요. 괄호 안은 한 덩어리라서 먼저 구해야 해요.'}
    else if(pr[L]>=pr[o]&&pr[L]){msg=pr[L]>pr[o]?`${a}은(는) ${L==='×'?'곱셈':'나눗셈'}에 묶여 있어요. 묶음을 먼저 구해요.`:'같은 힘의 기호는 왼쪽부터 차례로 계산해요.'}
    else if(pr[N]>pr[o]){msg=`뒤의 ${c}은(는) ${N==='×'?'곱셈':'나눗셈'}에 묶여 있어요. 묶음을 먼저 구해요.`}
    else if(t.includes('(')&&!(t.slice(0,i).lastIndexOf('(')>t.slice(0,i).lastIndexOf(')'))){msg='괄호 안을 먼저 계산해요.'}
    else{const r=o==='+'?a+c:o==='-'?a-c:o==='×'?a*c:a/c;msg=`${a} ${o} ${c} = ${r}`;t.splice(i-1,3,String(r));const j=t.findIndex((x,q)=>x==='('&&t[q+2]===')');if(j>=0)t.splice(j,3,t[j+1]);msg+=t.length===1?`. 답은 ${t[0]}이에요!`:'. 다음은 무엇일까요?'}f()});
   const[x,y]=b.querySelectorAll('.pick button');x.onclick=()=>{st();f()};y.onclick=()=>{k=(k+1)%w.e.length;st();f()}};f()},
 // 두 수를 같은 수로 나누어 내려가기
 ladder(b,w){let k=0,r,msg;const st=()=>{r=[[null,...w.p[k]]];msg='두 수를 모두 나누어떨어지게 하는 수를 눌러요.'};st();
  const f=()=>{const[,A,B]=r[0],l=r.at(-1),g=r.slice(1).reduce((s,q)=>s*q[0],1),end=gcd(l[1],l[2])===1;
   b.innerHTML=`<table class="lad">${r.map((q,i)=>`<tr><td>${r[i+1]?r[i+1][0]:''}</td><td>${q[1]}</td><td>${q[2]}</td></tr>`).join('')}</table><p class="say" aria-live="polite">${M(end?`이제 1 말고는 같이 나눌 수 없어요. `+(w.l?`왼쪽 수와 아래 두 수를 모두 곱하면 ${g} × ${l[1]} × ${l[2]} = ${g*l[1]*l[2]}, ${A}와(과) ${B}의 최소공배수예요.`:`왼쪽에 모인 수를 곱하면 ${g}, ${A}와(과) ${B}의 최대공약수예요.`):msg)}</p><div class="pick">${end?'':[2,3,5,7].map(d=>`<button data-d="${d}">÷ ${d}</button>`).join('')}</div><div class="pick" style="margin-top:8px"><button data-n>다른 두 수</button></div>`;
   b.querySelectorAll('[data-d]').forEach(e=>e.onclick=()=>{const d=+e.dataset.d;if(l[1]%d||l[2]%d)msg=`${l[1]%d?l[1]:l[2]}은(는) ${d}(으)로 나누어떨어지지 않아요.`;else{r.push([d,l[1]/d,l[2]/d]);msg=`두 수 안에 똑같이 들어 있던 ${d}을(를) 꺼냈어요. 더 꺼낼 수 있을까요?`}f()});
   b.querySelector('[data-n]').onclick=()=>{k=(k+1)%w.p.length;st();f()}};f()}
};
function why(n){const d=DAYS[n-1],w=d.w;
 page(head(n,'why')+`<main class="w"><p class="ask">${M(d.q)}</p><section class="lab"><p class="try"><b>해 보기</b>${M(d.try)}</p><div class="box"></div></section>
 ${d.s.map(([h,p])=>`<section class="s"><h3>${M(h)}</h3><p>${M(p)}</p></section>`).join('')}<div class="key"><b>오늘의 원리</b>${M(d.key)}</div><button class="btn" data-go="day=${n}&step=ex">따라 풀기</button></main>`,era(n).c);
 LAB[w.sl?'play':w.f?'film':w.e?'order':'ladder']($('.box'),w)}
function ex(n){const d=DAYS[n-1],[q,...st]=d.ex;let i=0;
 page(head(n,'ex')+`<main class="w"><p class="exq">${M(q)}</p><p style="margin:0 0 10px">다음 단계를 먼저 생각해 보고 눌러요.</p><div id="sp" aria-live="polite"></div><button class="btn" id="nx">첫 단계 보기</button></main>`,era(n).c);
 const b=$('#nx');b.onclick=()=>{if(i>=st.length)return go(`day=${n}&step=quiz`);$('#sp').insertAdjacentHTML('beforeend',`<div class="stp"><p>${M(st[i][0])}</p><small>${M(st[i][1])}</small></div>`);i++;b.textContent=i<st.length?'다음 단계 보기':'이제 문제 풀기';b.scrollIntoView({block:'nearest',behavior:'smooth'})}}
// 답 칸
const SG=['<','>','=','≤','≥'],isSg=a=>SG.includes(a);
const cells=a=>isSg(a)||typeof a==='number'?1:Array.isArray(a)||a.raw?2:3;
const box=(j,l,s)=>`<span class="fd" role="button" tabindex="0" data-j="${j}" data-l="${l}"${s?' data-sg':''} aria-label="${l}"></span>`;
const field=(a,j)=>{const c=cells(a);return c===1?box(j,isSg(a)?'부등호 칸':'답 칸',isSg(a)):`<span style="white-space:nowrap">${c===3?box(j,'자연수 칸'):''}<span class="fb">${box(j+c-2,'분자 칸')}<hr>${box(j+c-1,'분모 칸')}</span></span>`};
const num=s=>/^-?(\d+\.?\d*|\.\d+)$/.test(s)?+s:NaN;
// 맞음 'ok', 값은 같지만 모양이 다름 'form', 틀림 'no'
function judge(a,v){if(isSg(a))return v[0]===a?'ok':'no';const x=v.map(num);if(x.some(isNaN))return'no';
 if(typeof a==='number')return Math.abs(x[0]-a)<1e-9?'ok':'no';
 if(Array.isArray(a)){if(x[0]===a[0]&&x[1]===a[1])return'ok';return x[1]&&x[0]*a[1]===x[1]*a[0]?'form':'no'}
 if(a.raw)return x[0]===a.raw[0]&&x[1]===a.raw[1]?'ok':'no'; // 약분하지 않은 그 분수여야 한다
 const[w,n,d]=a.m;if(x[0]===w&&x[1]===n&&x[2]===d)return'ok';return x[2]&&(x[0]*x[2]+x[1])*d===(w*d+n)*x[2]?'form':'no'}
// 풀 수 없는 숫자(bad)가 뽑히면 다시 뽑는다
const make=(d,k)=>{let g;do g=DAYS[d-1].g[k]();while(g.bad);return g};
// 문제 풀기: id는 '날-번호'. 숫자는 낼 때마다 새로 뽑는다
function run({title,ids,color,again=true,review=false,done}){
 const total=ids.length,res={ok:{},text:{},t0:Date.now()};let q=ids.map(id=>[id,true]),pass=0;
 page(`<main class="w" id="qz"></main>`,color);
 const next=()=>{if(!q.length){onKey=null;return done(res)}
  const[id,fresh]=q.shift(),[dn,k]=id.split('-'),g=make(dn,k),c=color||era(+dn).c;let tries=0,cur=0,over=false;
  if(!color)document.documentElement.style.setProperty('--era',c);if(fresh)res.text[id]=plain(g.q);
  let j=0;const at=g.a.map(a=>{const s=j;j+=cells(a);return s}),val=Array(j).fill('');let i=0;
  const html=josa(g.q).split('@').reduce((s,p,k)=>{if(!k)return M(p);const t=p.match(/^[가-힣.,)?]*/)[0];return s+`<span style="white-space:nowrap">${field(g.a[i],at[i++])}${t}</span>`+M(p.slice(t.length))},'');
  $('#qz').innerHTML=`<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${pass}" aria-label="${esc(title)}"><i style="width:${pass/total*100}%"></i></div><p style="margin:0;font-size:15px">${esc(title)}${fresh?'':' · 아까 틀린 문제예요. 숫자가 바뀌었어요.'}</p><div class="qq">${html}</div><div id="fb" aria-live="polite"></div><div id="pad"></div>`;scrollTo(0,0);
  // 자판
  $('#pad').innerHTML=['1','2','3','4','5','6','7','8','9','0','.','−','⌫'].map(x=>`<button data-k="${x}"${x==='⌫'?' aria-label="지우기"':x==='−'?' aria-label="빼기 기호"':''}>${x}</button>`).join('')+'<button class="go" data-k="확인">확인</button>';
  const fd=[...app.querySelectorAll('.fd')].sort((a,b)=>a.dataset.j-b.dataset.j);
  const sgKeys=()=>{const s='sg'in fd[cur].dataset;$('#pad').querySelectorAll('button:not(.go)').forEach((b,i)=>{const on=s?SG[i]:'1234567890.−⌫'[i];b.textContent=on||'';b.dataset.k=on||'';b.style.visibility=on?'':'hidden'})};
  const paint=()=>{fd.forEach((e,i)=>{e.textContent=val[i].replace('-','−');e.classList.toggle('cur',i===cur&&!over)});if(!over)sgKeys()};
  const pick=i=>{if(over)return;cur=i;paint()};
  fd.forEach((e,i)=>{e.onclick=()=>pick(i);e.onfocus=()=>pick(i)});
  const type=x=>{if(over)return;fd.forEach(e=>e.classList.remove('bad','good'));if(SG.includes(x)){if('sg'in fd[cur].dataset){val[cur]=x;if(cur<fd.length-1)cur++}}else if('sg'in fd[cur].dataset){if(x==='⌫')val[cur]=''}
   else if(x==='⌫')val[cur]=val[cur].slice(0,-1);else if(x==='−')val[cur]=val[cur].startsWith('-')?val[cur].slice(1):'-'+val[cur];else if(val[cur].length<8&&!(x==='.'&&val[cur].includes('.')))val[cur]+=x;paint()};
  const put=(h,b)=>{const e=$('#fb');e.innerHTML=`<div class="ex">${h}</div>${b?`<button class="btn">${b}</button>`:''}`;(b?e.querySelector('.btn'):e).scrollIntoView({block:b?'end':'nearest',behavior:'smooth'});if(b)e.querySelector('.btn').onclick=next};
  const check=()=>{if(over)return;const e=val.findIndex(v=>!v||v==='-');if(e>=0){cur=e;paint();put('빈칸을 모두 채워 주세요.');return}
   const jd=g.a.map((a,i)=>judge(a,val.slice(at[i],at[i]+cells(a))));
   if(!jd.includes('no')&&jd.includes('form')){put('크기는 맞아요. 이제 <b>더 약분할 수 없는 모양</b>으로 고쳐 써요. 대분수는 분수 부분이 1보다 작아야 해요.');return}
   const ok=jd.every(x=>x==='ok');tries++;
   g.a.forEach((a,i)=>{for(let t=at[i];t<at[i]+cells(a);t++)fd[t].classList.add(jd[i]==='no'?'bad':'good')});
   if(fresh&&tries===1){res.ok[id]=ok;if(!ok)S.wrong[id]=2;else if(review){S.wrong[id]=(S.wrong[id]||1)-1;if(S.wrong[id]<1)delete S.wrong[id]}save()}
   if(!ok&&tries===1&&again){cur=at[jd.indexOf('no')];paint();put(`<b class="h">다시 생각해 봐요</b>${M(g.h)}`);return}
   over=true;$('#pad').hidden=true;paint();if(ok||!again)pass++;else q.push([id,false]);
   put(`<b class="h">${ok?'맞았어요!':'아쉬워요.'}</b>${ok?'':`답은 ${g.a.map(a=>M(show(a))).join(', ')}. `}${M(g.x)}${!ok&&again?' 조금 뒤에 숫자를 바꿔 다시 나와요.':''}`,q.length?'다음 문제':'결과 보기')};
  $('#pad').onclick=e=>{const b=e.target.closest('button');if(!b)return;b.dataset.k==='확인'?check():b.dataset.k&&type(b.dataset.k)};
  onKey=e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='Enter'){if(over){if(document.activeElement?.closest?.('#fb'))return;$('#fb .btn').click()}else check();e.preventDefault()}else if(/^[0-9.<>=]$/.test(e.key))type(e.key);else if(e.key==='-')type('−');else if(e.key==='Backspace'){type('⌫');e.preventDefault()}else if(e.key==='ArrowRight')pick(Math.min(fd.length-1,cur+1));else if(e.key==='ArrowLeft')pick(Math.max(0,cur-1))};
  globalThis.NOW={g,id};paint()};
 next()}
addEventListener('keydown',e=>onKey?.(e));
const dayIds=n=>[0,1,2,3,4].map(k=>n+'-'+k);
function quiz(n){run({title:`${n}일째 문제`,ids:dayIds(n),color:era(n).c,done:r=>{
  const ok=count(r),s=ok===5?3:ok>=3?2:1;S.done[n]=Math.max(S.done[n]||0,s);save();sendResult('하루 퀴즈',dayName(n),r,`별 ${s}개`);
  $('#qz').innerHTML=`<div class="end"><div class="big" aria-label="별 ${s}개">${stars(s)}</div><h2>5문제 가운데 ${ok}개를 한 번에 맞혔어요</h2></div><label class="t" for="nt">${M(DAYS[n-1].q)}<br>내 말로 설명해 보세요</label><textarea id="nt" maxlength="120" placeholder="왜냐하면…"></textarea>
  ${n%5===0?`<button class="btn" data-go="mix=${n}">${n-4}~${n}일 모아 풀기</button><button class="btn sub" data-go="day=${n+1}">${n+1}일째로 가기</button>`:n<29?`<button class="btn" data-go="day=${n+1}">${n+1}일째로 가기</button>`:'<button class="btn" data-go="test">총정리 풀기</button>'}<button class="btn sub" data-go="">처음 화면으로</button>`;scrollTo(0,0);
  const t=$('#nt');t.value=S.note[n]||'';t.oninput=()=>{S.note[n]=t.value;save()};t.onchange=sendNotes}})}
const fin=(h,p,extra='')=>{$('#qz').innerHTML=`<div class="end"><div class="big">${h}</div><p>${p}</p></div>${extra}<button class="btn" data-go="">처음 화면으로</button>`;scrollTo(0,0)};
function mixed(n){const one=[n-4,n-3,n-2,n-1,n].map(d=>mix(dayIds(d))),ids=mix([...one.map(a=>a[0]),...mix(one.flatMap(a=>a.slice(1))).slice(0,3)]);
 run({title:`${n-4}~${n}일 모아 풀기`,ids,done:r=>{sendResult('모아 풀기',`${n-4}~${n}일`,r);fin(`8개 중 ${count(r)}개`,count(r)===8?'한 번에 모두 맞혔어요!':'틀린 문제는 처음 화면에서 다시 풀 수 있어요.')}})}
function again(){const ids=mix(Object.keys(S.wrong)).slice(0,10);if(!ids.length)return go('');
 run({title:'틀린 문제 다시 풀기',ids,review:true,done:r=>{const l=Object.keys(S.wrong).length;sendResult('틀린 문제 다시 풀기','',r,`남은 문제 ${l}개`);fin(l?`남은 문제 ${l}개`:'모두 풀었어요!',l?'같은 종류의 문제를 두 번 맞혀야 목록에서 사라져요.':'틀린 문제를 모두 익혔어요.')}})}
function test(){const x=R(1,29),ids=DAYS.flatMap((_,i)=>mix(dayIds(i+1)).slice(0,i+1===x?2:1));
 run({title:'총정리 30문제',ids,again:false,done:r=>{const c=count(r);S.best=Math.max(S.best,c);save();sendResult('총정리','30일. 총정리',r,`최고 ${S.best}점`);
  fin(`30점 중 ${c}점`,c>=27?'한 학기의 원리를 아주 잘 알고 있어요!':c>=20?'잘 잡았어요. 점수가 낮은 단원을 한 번 더 봐요.':'점수가 낮은 단원의 원리를 다시 보고 또 도전해요.',UNITS.map(e=>{const a=Object.entries(r.ok).filter(([k])=>{const d=+k.split('-')[0];return d>=e.d[0]&&d<=e.d[1]});return`<div class="pe"><span>${e.n}</span><b>${a.filter(v=>v[1]).length} / ${a.length}</b></div>`}).join('')+'<p></p>')}})}
app.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(b.dataset.go)});
function route(){sendNotes();const h=new URLSearchParams(location.hash.slice(1)),n=+h.get('day'),m=+h.get('mix');
 if(n>=1&&n<=29&&n%1===0){const s=h.get('step');return s==='ex'?ex(n):s==='quiz'?quiz(n):why(n)}
 if(m&&m%5===0&&m<=25)return mixed(m);if(h.has('again'))return again();if(h.has('test'))return test();home()}
addEventListener('online',flush);addEventListener('hashchange',route);route();flush();
}
