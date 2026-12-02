import f from'node:fs'
let h,u
const e=process.env,I=e.MAKEFUN_INPUT_DIR??'/input',O=e.MAKEFUN_OUTPUT_DIR??'/output',
fl=Math.floor,tr=Math.trunc,mn=Math.min,mx=Math.max,
T=c=>{throw{e:c}},
ty=v=>typeof v,
X=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/,
e1='#VALUE!',e2='#DIV/0!',e3='#NUM!',z0=[0,'',false],
cv=(v,m)=>{
ck(v);if(v==null)return z0[m]
if(m==0){
if(ty(v)!='string')return+v
const g=X.exec(v);if(!g)T(e1)
return g[1]/(g[2]?100:1)
}
if(m==1){
if(ty(v)=='string')return v
if(ty(v)=='boolean')return v?'TRUE':'FALSE'
return''+(+v.toPrecision(15)||0)
}
if(ty(v)!='string')return!!v
const u=v.toUpperCase()
return u=='TRUE'||u=='FALSE'?u=='TRUE':T(e1)
},
B=v=>ty(v)[0]=='n'?0:ty(v)[0]=='s'?1:2,
M=(a,b)=>{
if(a?.e)throw a;ck(b);if(a?.w)T(e1)
if(a==null)a=z0[B(b)];if(b==null)b=z0[B(a)]
const d=B(a)-B(b);if(d)return d
if(B(a)==1)a=a.toLowerCase(),b=b.toLowerCase()
return(a>b)-(a<b)
},
fin=x=>isFinite(x)?x:T(e3),
HP=(o,a,b)=>{
if('+-*/^'.includes(o)){a=cv(a(),0);b=cv(b(),0);if(o=='^'&&a==0&&b<=0)T(b?e2:e3);if(o=='/'&&b==0)T(e2);return fin({'+':a+b,'-':a-b,'*':a*b,'/':a/b,'^':a**b}[o]);}
const x=a();ck(x);const c=M(x,b());return{'=':c==0,'<>':c!=0,'<':c<0,'>':c>0,'<=':c<=0,'>=':c>=0}[o]
},
ck=v=>{if(v?.e)throw v;if(v?.w)T(e1);return v;},
L=(v,l,t)=>{
let f=-1
for(const[k,x]of l.entries()){
if(x==null||x?.e||B(x)-B(v))continue
const o=M(x,v);if(!o&&!t)return k
if(t&&(t>0?o<=0:o>=0))f=k;else if(t)break
}
return f
},
U=a=>{const o=[];for(const t of a){const v=t();if(v?.w)for(const x of v.a){if(x?.e)throw x;if(ty(x)=='number')o.push(x);}else o.push(cv(v,0));}return o;},
Z=s=>s<61||s>2958465?T(e3):s,
Y=(t,k)=>new Date((Z(fl(cv(t(),0)))-25569)*864e5).toJSON().slice(0,10).split('-').map(Number)[k],
D=(y,m,d)=>{
[y,m,d]=[y,m,d].map(t=>tr(cv(t(),0)))
if(y<1900||y>9999)T(e3)
return Z(fl(Date.UTC(y,m-1,d)/864e5)+25569)},
C=(a,l,h)=>a.length<l||a.length>h?T(e1):0,
S=(a,l)=>{
const s=cv(a[0](),1),k=a[1]?tr(cv(a[1](),0)):1
if(k<0)T(e1)
return l?s.slice(0,k):k==0?'':s.slice(-k)},
lk=a=>{
const x=a[0]();ck(x);if(x==null)T('#N/A')
const q=a[1]();if(!q?.w)T(e1)
return[x,q]
},
v=(l,h,fn)=>(...a)=>(C(a,l,h),fn(a)),
FN={
SUM:(...a)=>fin(U(a).reduce((s,y)=>s+y,0)),
AVERAGE:(...a)=>{const x=U(a);return fin(x.reduce((s,y)=>s+y,0)/(x.length||T(e2)))},
MIN:(...a)=>{const x=U(a);return x.length?mn(...x):0},
MAX:(...a)=>{const x=U(a);return x.length?mx(...x):0},
COUNT:(...a)=>{
let k=0
for(const t of a){try{
const v=t()
if(v?.w){for(const x of v.a)if(ty(x)=='number')k++;}
else if(v!=null&&!v.e&&(ty(v)!='string'||X.test(v)))k++
}catch{}}
return k
},
IF:v(2,3,a=>{const x=cv(a[0](),2)?a[1]():a[2]?a[2]():false;if(x?.w)T(e1);return x}),
VLOOKUP:(...a)=>{
C(a,3,4)
const[x,q]=lk(a)
const c=tr(cv(a[2](),0)),p=a[3]?cv(a[3](),2):true
if(c<1)T(e1);if(c>q.w)T('#REF!')
const f=L(x,q.a.filter((_,i)=>i%q.w==0),p?1:0)
if(f<0)T('#N/A')
return E(q.c+c-1,q.r+f)
},
INDEX:(...a)=>{
C(a,2,3)
const q=a[0]()
if(!q||!q.w)T(e1)
let y=tr(cv(a[1](),0)),z=a[2]?tr(cv(a[2](),0)):1
if(!a[2]&&q.h==1&&q.w>1)z=y,y=1
if(y<1||z<1)T(e1);if(y>q.h||z>q.w)T('#REF!')
return E(q.c+z-1,q.r+y-1)
},
MATCH:(...a)=>{
C(a,2,3)
const[x,q]=lk(a)
const t=a[2]?tr(cv(a[2](),0)):1
if(q.w>1&&q.h>1)T('#N/A')
const f=L(x,q.a,t);if(f<0)T('#N/A')
return f+1
},
CONCAT:(...a)=>{
let s=''
for(const t of a){const v=t()
if(v?.w)for(const x of v.a)s+=cv(x,1)
else s+=cv(v,1)}
return s
},
LEFT:v(1,2,a=>S(a,1)),
RIGHT:v(1,2,a=>S(a,0)),
LEN:v(1,1,a=>cv(a[0](),1).length),
DATE:v(3,3,a=>D(a[0],a[1],a[2])),
YEAR:v(1,1,a=>Y(a[0],0)),
MONTH:v(1,1,a=>Y(a[0],1)),
DAY:v(1,1,a=>Y(a[0],2))
},
Q=/\s*(?:(\d+(?:\.\d+)?)|"((?:[^"]|"")*)"|(\$?[A-Z]\$?[1-9]\d?\d?(?::\$?[A-Z]\$?[1-9]\d?\d?)?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/gy,
F=s=>[s.charCodeAt(0)&31,+s.slice(1)],
G=(f,k)=>'SUMAVERAGEMINMAXCOUNTCONCAT'.includes(f)||'VLOOKUP1INDEX0MATCH1'.includes(f+k),
K=(s,i=0)=>{
const t=[...s.matchAll(Q)];if(!t[0])return'0'
const is=v=>t[i]?.[5]==v
const una=()=>is('-')?(i++,'-cv('+una()+',0)'):is('+')?(i++,'ck('+una()+')'):prim()
const pct=()=>{let a=una();while(is('%'))i++,a='(cv('+a+',0)/100)';return a;}
const hh=(p,a,b)=>`HP('${p}',()=>${a},()=>${b})`
const OP=['=<> <><=>=','&','+-','*/','^']
const A=(p=0)=>{let a=p<4?A(p+1):pct();for(;p<5;){const o=t[i]?.[5];if(!o||!OP[p].includes(o))break;i++;const b=A(p+1);a=p==1?`(cv(${a},1)+cv(${b},1))`:hh(o,a,b);}return a;}
const prim=()=>{
const x=t[i++]
if(x[1])return x[1]
if(x[2]!=null)return JSON.stringify(x[2].replace(/""/g,'"'))
if(x[3]){
const[p,q=p]=x[3].replace(/\$/g,'').split(':').map(F);if(p==q)return`E(${p[0]},${p[1]})`
return`R(${mn(p[0],q[0])},${mn(p[1],q[1])},${mx(p[0],q[0])},${mx(p[1],q[1])})`
}
if(x[4]){
const w=x[4].toUpperCase()
if(is('(')){
const a=[]
for(i++;!is(')');is(',')&&i++){let c=A();if(G(w,a.length)&&c[0]=='E')c='R('+c.slice(2,-1)+','+c.slice(2,-1)+')';a.push('()=>'+c);}
i++
if(!Object.hasOwn(FN,w))return`T('#NAME?')`
return`FN.${w}(${a.join(',')})`
}
return{TRUE:'true',FALSE:'false'}[w]??`T('#NAME?')`
}
const y=A();return i++,'('+y+')'
};
return A()
},
E=(c,r)=>{
const x=h.get(r*32+c)
if(!x)return null
if(!x.f||x.v!==undefined)return x.v
if(u.has(x))T('#CIRC!')
u.add(x)
try{x.v=x.f(E,R,cv,HP,ck,T,FN);}
catch(y){x.v=y}
u.delete(x)
if(x.v?.w)x.v={e:e1}
if(x.v==null)x.v=0
return x.v
},
R=(a,b,c,d)=>{
const o=[]
for(let r=b;r<=d;r++)for(let q=a;q<=c;q++)o.push(E(q,r))
return{w:c-a+1,h:d-b+1,c:a,r:b,a:o}},
V=text=>{
h=new Map();u=new Set()
const out=[]
for(const l of text.split('\n')){
const t=l.indexOf('\t');if(t<0)continue
const r=l.slice(0,t),[c,n]=F(r),s=l.slice(t+1),x={}
if(s[0]=='='){
x.f=new Function('E,R,cv,HP,ck,T,FN','return '+K(s.slice(1)))
out.push([r,c,n])
}else{
x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s
}
h.set(n*32+c,x)
}
const fmt=v=>v?.e?v.e:ty(v)=='boolean'?v?'TRUE':'FALSE':ty(v)=='string'?JSON.stringify(v):''+v
return out.map(([r,c,n])=>r+'\t'+fmt(E(c,n))+'\n').join('')
}
f.readdirSync(I).map(d=>(f.mkdirSync(O+'/'+d,{recursive:true}),f.writeFileSync(O+'/'+d+'/values.txt',V(f.readFileSync(I+'/'+d+'/workbook.txt','utf8')))))
