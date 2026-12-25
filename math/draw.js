// 수학 페이지 두 곳(초5, 중2)이 같이 쓰는 계산 도우미와 그림
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),P=a=>a[R(0,a.length-1)],nz=(a,b)=>{let v;do v=R(a,b);while(!v);return v};
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),lcm=(a,b)=>a*b/gcd(a,b),divs=n=>Array.from({length:n},(_,i)=>i+1).filter(d=>n%d===0);
// 조건에 맞을 때까지 다시 뽑기
const till=(f,ok)=>{let v;do v=f();while(!ok(...v));return v};
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=R(0,i);[a[i],a[j]]=[a[j],a[i]]}return a};
// 숫자·분수·거듭제곱 뒤의 조사를 읽는 소리에 맞춘다. 빈칸 @는 받침 없는 말로 읽는다
const JO={은:0,는:0,이:1,가:1,을:2,를:2,과:3,와:3,으로:4,로:4,이에요:5,예요:5},JP=[['은','는'],['이','가'],['을','를'],['과','와'],['으로','로'],['이에요','예요']];
const josa=s=>String(s).replace(/(\{[^{}]*\}|m\^2|\^(?:\d|\([^)]*\))+|\d|@|[□△])(\)*)(은\(는\)|이\(가\)|을\(를\)|와\(과\)|\(으\)로|으로|이에요|예요|은|는|이|가|을|를|과|와|로)(?=[\s.,!?”’)]|$)/g,(m,t,p,j)=>{
 const k=j[0]==='('?4:JO[j.replace(/\(.*/,'')],c=t[0]==='{'?t.slice(1).split('/')[0].at(-1):t.at(-1);
 if(t[0]==='{'&&!/\d/.test(c))return m;
 const b=t==='m^2'||/[@□△]/.test(c)?0:t[0]==='^'?1:'013678'.includes(c)?(k===4&&'178'.includes(c)?0:1):0;return t+p+JP[k][b?0:1]});
// 답 모양: F 기약분수, X 대분수
const F=(n,d)=>{if(d<0){n=-n;d=-d}const g=gcd(n,d);return d/g===1?n/g:[n/g,d/g]};
const X=(n,d)=>{const f=F(n,d);if(!Array.isArray(f)||f[0]<f[1])return f;return{m:[Math.floor(f[0]/f[1]),f[0]%f[1],f[1]]}};
const show=a=>Array.isArray(a)?(a[0]<0?`-{${-a[0]}/${a[1]}}`:`{${a[0]}/${a[1]}}`):a.m?`{${a.m[0]} ${a.m[1]}/${a.m[2]}}`:a.raw?`{${a.raw[0]}/${a.raw[1]}}`:String(a);
const fs=(n,d)=>show(F(n,d)),xs=(n,d)=>show(X(n,d));
// 다항식 글자: pl([3,'x'],[-5,'']) → 3x - 5
const pl=(...t)=>{let s='';for(const[c,v]of t){if(!c)continue;const k=Math.abs(c),b=(k===1&&v?'':k)+v;s+=s?(c<0?' - ':' + ')+b:(c<0?'-':'')+b}return s||'0'};
const par=n=>n<0?`(${n})`:String(n),sg=n=>n<0?` - ${-n}`:` + ${n}`;
// 그림
const CA='var(--era)',CB='#ffd23f',CG='#c3cddd',CI='#1b2438';
const svg=(h,s,w=340)=>`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" font-family="Noto Sans KR,sans-serif">${s}</svg>`;
const rc=(x,y,w,h,f,st=CI,sw=1.2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${st}" stroke-width="${sw}"/>`;
const ln=(a,b,c,d,s=CI,w=2,e='')=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${s}" stroke-width="${w}" ${e}/>`;
const tx=(x,y,t,z=15,f=CI,a='middle')=>`<text x="${x}" y="${y}" font-size="${z}" fill="${f}" text-anchor="${a}" font-weight="700">${String(t).replace(/-/g,'−')}</text>`;
const pg=(p,f,st=CI,e='')=>`<polygon points="${p.map(q=>q.join()).join(' ')}" fill="${f}" stroke="${st}" stroke-width="2" stroke-linejoin="round" ${e}/>`;
const cc=(x,y,r,f=CA,st=CI)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${st}" stroke-width="1.2"/>`;
// 분수 막대: n칸 가운데 k칸 색칠
const bar=(x,y,w,h,n,k,f=CA,k2=0,f2=CB)=>Array.from({length:n},(_,i)=>rc(x+w*i/n,y,w/n,h,i<k?f:i<k+k2?f2:'#fff')).join('')+rc(x,y,w,h,'none',CI,2.4);
// 네모 한 줄을 k개씩 묶기
const strip=(y,n,k,f)=>{const u=320/Math.max(n,18);let s='';for(let i=0;i<n;i++)s+=rc(10+i*u,y,u,u,i<n-n%k?f:'#fff');for(let i=0;i<=n;i+=k)s+=ln(10+i*u,y-6,10+i*u,y+u+6,CI,3);return s};
// 모눈
const grid=(x,y,c,r,u,col=CG)=>{let s='';for(let i=0;i<=c;i++)s+=ln(x+i*u,y,x+i*u,y+r*u,col,1);for(let i=0;i<=r;i++)s+=ln(x,y+i*u,x+c*u,y+i*u,col,1);return s};
// 좌표평면: l [기울기, y절편, 색, 점선], v 세로선, p [x,y,이름,색], sg 선분
const plane=({n=6,x0=-n,x1=n,y0=-n,y1=n,l=[],v=[],p=[],sg=[]})=>{const u=Math.min(320/(x1-x0),300/(y1-y0)),W=(x1-x0)*u,ox=(340-W)/2,H=(y1-y0)*u,X=x=>ox+(x-x0)*u,Y=y=>10+(y1-y)*u,st=(x1-x0)>14?2:1;let s='';
 for(let i=Math.ceil(x0/st)*st;i<=x1;i+=st)s+=ln(X(i),10,X(i),10+H,i?CG:CI,i?.8:1.8)+(i?tx(X(i),Math.min(Y(0)+13,H+20),i,10,'#46536e'):'');
 for(let i=Math.ceil(y0/st)*st;i<=y1;i+=st)s+=ln(ox,Y(i),ox+W,Y(i),i?CG:CI,i?.8:1.8)+(i?tx(X(0)-9,Y(i)+4,i,10,'#46536e'):'');
 s=`<clipPath id="cp"><rect x="${ox}" y="10" width="${W}" height="${H}"/></clipPath>`+s+'<g clip-path="url(#cp)">'+l.map(([a,b,c=CA,d])=>ln(X(x0),Y(a*x0+b),X(x1),Y(a*x1+b),c,3.5,d?'stroke-dasharray="6 5"':'')).join('')+v.map(([a,c=CA])=>ln(X(a),10,X(a),10+H,c,3.5)).join('')+'</g>';
 s+=sg.map(([a,b,c,d,col='#b3392a',t,dx=0,dy=0])=>ln(X(a),Y(b),X(c),Y(d),col,4)+(t?tx((X(a)+X(c))/2+dx,(Y(b)+Y(d))/2+dy,t,14,col):'')).join('');
 s+=p.filter(q=>q[0]>=x0&&q[0]<=x1&&q[1]>=y0&&q[1]<=y1).map(([a,b,t,c=CB])=>cc(X(a),Y(b),6,c)+(t?tx(X(a)+(X(a)>250?-9:9),Y(b)-9,t,13,CI,X(a)>250?'end':'start'):'')).join('');return svg(H+22,s)};
// 수직선: p [값, 이름, 색], r [시작, 방향, 끝점 포함]
const nline=(a,b,{p=[],r=null,h=90,arr=[]}={})=>{const X=v=>20+300*(v-a)/(b-a),y=h-34;let s=ln(8,y,332,y);for(let i=a;i<=b;i++)s+=ln(X(i),y-6,X(i),y+6,CI,1.6)+tx(X(i),y+24,i,b-a>14?10:13,'#46536e');
 if(r){const e=r[1]>0?332:8;s+=ln(X(r[0]),y-18,X(r[0]),y,CA,3)+ln(X(r[0]),y-18,e,y-18,CA,4)+cc(X(r[0]),y,6,r[2]?CA:'#fff',CA)}
 s+=arr.map(([f,t,c])=>{const m=(X(f)+X(t))/2;return`<path d="M${X(f)} ${y-10}Q${m} ${y-44} ${X(t)} ${y-10}" fill="none" stroke="${c}" stroke-width="2.5"/>`}).join('');
 return svg(h,s+p.map(([v,t,c=CB])=>cc(X(v),y,8,c)+tx(X(v),y-14,t,15)).join(''))};
