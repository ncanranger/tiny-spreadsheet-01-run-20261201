import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
import{join}from'node:path';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const fl=Math.floor,tr=Math.trunc;
const fail=c=>{throw{e:c}};
const isE=v=>v&&v.e;
const numRe=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const cv=(v,m)=>{
  if(isE(v))throw v;
  if(v&&v.w)fail('#VALUE!');
  if(v==null)return m==0?0:m==1?'':false;
  if(m==0){
    if(typeof v=='number')return v;
    if(typeof v=='boolean')return v?1:0;
    const g=numRe.exec(v);
    if(!g)fail('#VALUE!');
    return Number(g[1])/(g[2]?100:1);
  }
  if(m==1){
    if(typeof v=='string')return v;
    if(typeof v=='boolean')return v?'TRUE':'FALSE';
    return v===0?'0':String(Number(v.toPrecision(15)));
  }
  if(typeof v=='boolean')return v;
  if(typeof v=='number')return v!==0;
  const u=v.toUpperCase();
  if(u=='TRUE')return true;
  if(u=='FALSE')return false;
  fail('#VALUE!');
};
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const cmp=(a,b)=>{
  if(isE(a))throw a;
  if(isE(b))throw b;
  if(a&&a.w||b&&b.w)fail('#VALUE!');
  if(a==null)a=typeof b=='number'?0:typeof b=='string'?'':false;
  if(b==null)b=typeof a=='number'?0:typeof a=='string'?'':false;
  const x=rk(a),y=rk(b);
  if(x!=y)return x-y;
  if(x==1){a=a.toLowerCase();b=b.toLowerCase();}
  return a<b?-1:a>b?1:0;
};
const fin=x=>{if(!Number.isFinite(x))fail('#NUM!');return x;};
const arith=(o,a,b)=>{
  a=cv(a(),0);b=cv(b(),0);
  const r=o=='+'?a+b:o=='-'?a-b:o=='*'?a*b:o=='/'?a/b:a**b;
  if(o=='/'&&b==0)fail('#DIV/0!');
  if(o=='^'&&a==0&&b==0)fail('#NUM!');
  if(o=='^'&&a==0&&b<0)fail('#DIV/0!');
  if(Number.isNaN(r))fail('#NUM!');
  return fin(r);
};
const cmpOp=(o,a,b)=>{
  const x=a();
  if(isE(x))throw x;
  if(x&&x.w)fail('#VALUE!');
  const c=cmp(x,b());
  return o=='='?c==0:o=='<>'?c!=0:o=='<'?c<0:o=='>'?c>0:o=='<='?c<=0:c>=0;
};
const idn=v=>{if(v&&v.w)fail('#VALUE!');return v;};
const noName=()=>fail('#NAME?');
const look=(v,l,t)=>{
  let f=-1;
  for(let k=0;k<l.length;k++){
    const x=l[k];
    if(x==null||isE(x)||rk(x)!=rk(v))continue;
    const o=cmp(x,v);
    if(t==0){if(o==0)return k;}
    else if(t>0?o<=0:o>=0)f=k;
    else break;
  }
  return f;
};
const nums=a=>{
  const o=[];
  for(const t of a){
    const v=t();
    if(v&&v.w){for(const x of v.a){if(isE(x))throw x;if(typeof x=='number')o.push(x);}}
    else o.push(cv(v,0));
  }
  return o;
};
const ymd=(t,k)=>{
  const s=fl(cv(t(),0));
  if(!(s>=61&&s<=2958465))fail('#NUM!');
  const d=new Date((s-25569)*864e5);
  return k==0?d.getUTCFullYear():k==1?d.getUTCMonth()+1:d.getUTCDate();
};
const mkDate=(y,m,d)=>{
  y=tr(cv(y(),0));m=tr(cv(m(),0));d=tr(cv(d(),0));
  if(y<1900||y>9999)fail('#NUM!');
  const s=fl(Date.UTC(y,m-1,d)/864e5)+25569;
  if(!(s>=61&&s<=2958465))fail('#NUM!');
  return s;
};
const chk=(a,l,h)=>{if(a.length<l||a.length>h)fail('#VALUE!');};
const side=(a,l)=>{
  const s=cv(a[0](),1),k=a[1]?tr(cv(a[1](),0)):1;
  if(k<0)fail('#VALUE!');
  return l?s.slice(0,k):k==0?'':s.slice(-k);
};
const FN={
  SUM:(...a)=>fin(nums(a).reduce((s,y)=>s+y,0)),
  AVERAGE:(...a)=>{const x=nums(a);if(!x.length)fail('#DIV/0!');return fin(x.reduce((s,y)=>s+y,0)/x.length);},
  MIN:(...a)=>{const x=nums(a);return x.length?x.reduce((m,y)=>y<m?y:m):0;},
  MAX:(...a)=>{const x=nums(a);return x.length?x.reduce((m,y)=>y>m?y:m):0;},
  COUNT:(...a)=>{
    let k=0;
    for(const t of a){
      let v;
      try{v=t();}catch(y){continue;}
      if(v&&v.w){for(const x of v.a)if(typeof x=='number')k++;}
      else if(typeof v=='number'||typeof v=='boolean'||(typeof v=='string'&&numRe.test(v)))k++;
    }
    return k;
  },
  IF:(...a)=>{chk(a,2,3);const v=cv(a[0](),2)?a[1]():a[2]?a[2]():false;if(v&&v.w)fail('#VALUE!');return v;},
  VLOOKUP:(...a)=>{
    chk(a,3,4);
    const x=a[0]();
    if(isE(x))throw x;
    if(x&&x.w)fail('#VALUE!');
    if(x==null)fail('#N/A');
    const q=a[1]();
    if(!q||!q.w)fail('#VALUE!');
    const c=tr(cv(a[2](),0)),p=a[3]?cv(a[3](),2):true;
    if(c<1)fail('#VALUE!');
    if(c>q.w)fail('#REF!');
    const ks=[];
    for(let i=0;i<q.a.length;i+=q.w)ks.push(q.a[i]);
    const f=look(x,ks,p?1:0);
    if(f<0)fail('#N/A');
    return cell(q.c+c-1,q.r+f);
  },
  INDEX:(...a)=>{
    chk(a,2,3);
    const q=a[0]();
    if(!q||!q.w)fail('#VALUE!');
    let y=tr(cv(a[1](),0)),z=1;
    if(a[2])z=tr(cv(a[2](),0));
    else if(q.h==1&&q.w>1){z=y;y=1;}
    if(y<1||z<1)fail('#VALUE!');
    if(y>q.h||z>q.w)fail('#REF!');
    return cell(q.c+z-1,q.r+y-1);
  },
  MATCH:(...a)=>{
    chk(a,2,3);
    const x=a[0]();
    if(isE(x))throw x;
    if(x&&x.w)fail('#VALUE!');
    if(x==null)fail('#N/A');
    const q=a[1]();
    if(!q||!q.w)fail('#VALUE!');
    const t=a[2]?Math.sign(tr(cv(a[2](),0))):1;
    if(q.w>1&&q.h>1)fail('#N/A');
    const f=look(x,q.a,t);
    if(f<0)fail('#N/A');
    return f+1;
  },
  CONCAT:(...a)=>{
    let s='';
    for(const t of a){
      const v=t();
      if(v&&v.w)for(const x of v.a)s+=cv(x,1);
      else s+=cv(v,1);
    }
    return s;
  },
  LEFT:(...a)=>{chk(a,1,2);return side(a,1);},
  RIGHT:(...a)=>{chk(a,1,2);return side(a,0);},
  LEN:(...a)=>{chk(a,1,1);return cv(a[0](),1).length;},
  DATE:(...a)=>{chk(a,3,3);return mkDate(a[0],a[1],a[2]);},
  YEAR:(...a)=>{chk(a,1,1);return ymd(a[0],0);},
  MONTH:(...a)=>{chk(a,1,1);return ymd(a[0],1);},
  DAY:(...a)=>{chk(a,1,1);return ymd(a[0],2);}
};
const tok=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const refOf=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const isRangeArg=(f,k)=>'SUM AVERAGE MIN MAX COUNT CONCAT'.includes(f)||f=='VLOOKUP'&&k==1||f=='INDEX'&&k==0||f=='MATCH'&&k==1;
function compile(s){
  const t=[];let m,i=0;
  tok.lastIndex=0;
  while(tok.lastIndex<s.length&&(m=tok.exec(s)))t.push(m);
  if(!t.length)return '0';
  const is=v=>t[i]?.[5]==v;
  const lvl=(n,ops,em)=>()=>{let a=n();while(t[i]&&ops.includes(t[i][5])){const p=t[i++][5];a=em(p,a,n());}return a;};
  const prim=()=>{
    const x=t[i++];
    if(x[1])return x[1];
    if(x[2])return JSON.stringify(x[2].slice(1,-1).replaceAll('""','"'));
    if(x[3]){
      const [p,q=p]=x[3].replaceAll('$','').split(':').map(refOf);
      if(p==q)return `cell(${p[0]},${p[1]})`;
      return `range(${Math.min(p[0],q[0])},${Math.min(p[1],q[1])},${Math.max(p[0],q[0])},${Math.max(p[1],q[1])})`;
    }
    if(x[4]){
      const w=x[4].toUpperCase();
      if(is('(')){
        const a=[];let k=0;
        for(i++;!is(')');is(',')&&i++){
          let c=lvl0();
          if(isRangeArg(w,k)&&/^cell\(\d+,\d+\)$/.test(c))c=c.replace(/^cell\((\d+),(\d+)\)$/,'range($1,$2,$1,$2)');
          a.push('()=>'+c);k++;
        }
        i++;
        if(!Object.hasOwn(FN,w))return'noName()';
        return `FN.${w}(${a.join(',')})`;
      }
      return w=='TRUE'?'true':w=='FALSE'?'false':'noName()';
    }
    const y=lvl0();i++;
    return '('+y+')';
  };
  const una=()=>{
    if(is('-')){i++;return '(-cv('+una()+',0))';}
    if(is('+')){i++;return 'idn('+una()+')';}
    return prim();
  };
  const pct=()=>{let a=una();for(;is('%');i++)a='(cv('+a+',0)/100)';return a;};
  const lvl0=lvl(lvl(lvl(lvl(lvl(pct,['^'],(p,a,b)=>`arith('^',()=>${a},()=>${b})`),['*','/'],(p,a,b)=>`arith('${p}',()=>${a},()=>${b})`),['+','-'],(p,a,b)=>`arith('${p}',()=>${a},()=>${b})`),['&'],(p,a,b)=>`(cv(${a},1)+cv(${b},1))`),['=','<>','<','>','<=','>='],(p,a,b)=>`cmpOp('${p}',()=>${a},()=>${b})`);
  return lvl0();
}
let sheet,busy;
const cell=(c,r)=>{
  const x=sheet.get(r*32+c);
  if(!x)return null;
  if(!x.a)return x.v;
  if(busy.has(x))throw{e:'#CIRC!'};
  if(x.v===undefined){
    busy.add(x);
    try{x.v=x.f(cell,range,cv,arith,cmpOp,idn,noName,FN);}
    catch(y){x.v=y;}
    busy.delete(x);
    if(x.v&&x.v.w)x.v={e:'#VALUE!'};
    if(x.v==null)x.v=0;
  }
  return x.v;
};
const range=(a,b,c,d)=>{
  const o=[];
  for(let r=b;r<=d;r++)for(let q=a;q<=c;q++)o.push(cell(q,r));
  return{w:c-a+1,h:d-b+1,c:a,r:b,a:o};
};
function evaluate(text){
  sheet=new Map();busy=new Set();
  const out=[];
  for(const l of text.split('\n')){
    if(!l)continue;
    const t=l.indexOf('\t');
    if(t<0)continue;
    const r=l.slice(0,t),s=l.slice(t+1),c=r.charCodeAt(0)-64,n=+r.slice(1),x={c,r:n};
    if(s[0]=='='){
      x.f=new Function('cell','range','cv','arith','cmpOp','idn','noName','FN','return('+compile(s.slice(1))+')');
      x.a=1;out.push(r);
    }else{
      x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
    }
    sheet.set(n*32+c,x);
  }
  const fmt=v=>isE(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):v==null?'0':String(v==0?0:v);
  return out.map(r=>{const[c,n]=refOf(r);return r+'\t'+fmt(cell(c,n))+'\n';}).join('');
}
for(const id of readdirSync(I).sort()){
  mkdirSync(join(O,id),{recursive:true});
  writeFileSync(join(O,id,'values.txt'),evaluate(readFileSync(join(I,id,'workbook.txt'),'utf8')));
}
