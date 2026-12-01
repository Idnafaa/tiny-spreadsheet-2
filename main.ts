import fs from"node:fs";
const[VAL,DIV,REF,NAM,NAV,NUM,CIR]="#VALUE! #DIV/0! #REF! #NAME? #N/A #NUM! #CIRC!".split(" ").map(e=>({e}));
const I=v=>v?.e!==undefined;
const RX=/\s*(?:(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|("(?:[^"]|"")*")|(\d+(?:\.\d+)?)|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const R=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function P(src){
const tk=[];let m,p=0;RX.lastIndex=0;
while(m=RX.exec(src))tk.push(m);
const lvl=(s,o)=>()=>{let a=s();while(o.includes(tk[p]?.[5])){a=[5,tk[p++][5],a,s()]}return a};
const prim=()=>{
const t=tk[p++];
if(t[3])return[0,+t[3]];
if(t[2])return[0,t[2].slice(1,-1).replaceAll('""','"')];
if(t[1]){const a=t[1].replaceAll("$","").split(":").map(R),x=a[0],y=a[1]||a[0];return a[1]?[2,Math.min(x[0],y[0]),Math.min(x[1],y[1]),Math.max(x[0],y[0]),Math.max(x[1],y[1])]:[1,x[0],x[1]]}
if(t[4]){const w=t[4].toUpperCase();if(tk[p]?.[5]!="(")return{TRUE:[0,true],FALSE:[0,false]}[w]||[7];const g=[];for(p++;tk[p]?.[5]!=")";tk[p]?.[5]==","&&p++)g.push(cmp());p++;return[6,w,g]}
const e=cmp();p++;return e};
const unary=()=>{let o=tk[p]?.[5];if(o=="-"||o=="+"){p++;return[3,o,unary()]}let a=prim();for(;tk[p]?.[5]=="%";p++)a=[4,a];return a};
const cmp=lvl(lvl(lvl(lvl(lvl(unary,"^"),"*/"),"+-"),"&"),"=<><><=>=");
return cmp()}
function B(text){
const M=new Map,G=[];
for(const line of text.split("\n"))if(line){
const t=line.indexOf("\t"),f=line.slice(0,t),s=line.slice(t+1),[c,r]=R(f),x={c,r,q:f};
if(s[0]=="="){x.a=P(s.slice(1));G.push(x)}
else x.v=s[0]=="'"?s.slice(1):({TRUE:true,FALSE:false})[s]??(/^-?\d+(\.\d+)?$/.test(s)?+s:s);
M.set(c*1000+r,x)}
const V=(c,r)=>{const x=M.get(c*1000+r);if(!x)return null;if(!x.a||x.v!==undefined)return x.v;if(x.u)return x.z=1,CIR;x.u=1;const v=E(x.a);x.v=v??0;if(x.z)x.v=CIR;return x.v};
const J=x=>Number.isFinite(x)?x:NUM;
const N=v=>typeof v=="number"?v:v===null?0:I(v)?v:typeof v=="boolean"?+v:(m=>m?m[2]?+m[1]/100:+m[1]:VAL)(/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v));
const X=v=>typeof v=="string"?v:v===null?"":I(v)?v:typeof v=="boolean"?v?"TRUE":"FALSE":String(Number(v.toPrecision(15)));
const O=v=>typeof v=="boolean"?v:I(v)?v:v===null?false:typeof v=="number"?v!=0:({TRUE:true,FALSE:false})[v.toUpperCase()]??VAL;
const K=v=>typeof v=="number"?0:typeof v=="string"?1:2;
const C=(a,b)=>{if(a===null)a=b===null?0:[0,"",false][K(b)];if(b===null)b=[0,"",false][K(a)];const ra=K(a),rb=K(b);if(ra!=rb)return ra<rb?-1:1;if(ra==1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0};
const T=n=>n[0]==2?n:n[0]==1?[2,n[1],n[2],n[1],n[2]]:null;
const U=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(V(c,r));return o};
const D=(a,f)=>{const o=[];for(const x of a){const q=T(x);for(const v of q?U(q):[N(E(x))]){if(I(v))return v;if(typeof v=="number"||!q)o.push(v)}}return f(o)};
const L=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||I(x)||K(x)!=K(v))continue;const o=C(x,v);if(!t){if(!o)return k}else if(t==1?o<=0:o>=0)f=k;else break}return f};
const W=a=>{const v=N(E(a));return I(v)?v:Math.trunc(v)};
const H=(a,left)=>{if(a.length<1||a.length>2)return VAL;const t=X(E(a[0]));if(I(t))return t;const n=a.length==2?W(a[1]):1;if(I(n))return n;return n<0?VAL:left?t.slice(0,n):n==0?"":t.slice(-n)};
const Y=k=>a=>{if(a.length!=1)return VAL;let n=N(E(a[0]));if(I(n))return n;n=Math.floor(n);if(n<61||n>2958465)return NUM;const s=new Date(n*864e5-22091616e5).toISOString();return+s.slice(k?k==1?5:8:0,k?k==1?7:10:4)};
const Z={
SUM:a=>D(a,x=>J(x.reduce((s,y)=>s+y,0))),
AVERAGE:a=>D(a,x=>x.length?J(x.reduce((s,y)=>s+y,0)/x.length):DIV),
MIN:a=>D(a,x=>x.length?x.reduce((m,y)=>y<m?y:m):0),
MAX:a=>D(a,x=>x.length?x.reduce((m,y)=>y>m?y:m):0),
COUNT:a=>{let n=0;for(const x of a){const q=T(x);if(q)for(const v of U(q)){if(typeof v=="number")n++}else{const v=E(x);if(typeof v=="number"||typeof v=="boolean"||typeof v=="string"&&!I(N(v)))n++}}return n},
IF:a=>{if(a.length<2||a.length>3)return VAL;const c=O(E(a[0]));return I(c)?c:c?E(a[1]):a.length==3?E(a[2]):false},
VLOOKUP:a=>{if(a.length<3||a.length>4)return VAL;const v=E(a[0]);if(I(v))return v;if(v===null)return NAV;const q=T(a[1]);if(!q)return VAL;const c=W(a[2]);if(I(c))return c;const ap=a.length==4?O(E(a[3])):true;if(I(ap))return ap;if(c<1)return VAL;if(c>q[3]-q[1]+1)return REF;const k=L(v,U([2,q[1],q[2],q[1],q[4]]),ap?1:0);return k<0?NAV:V(q[1]+c-1,q[2]+k)},
INDEX:a=>{if(a.length<2||a.length>3)return VAL;const q=T(a[0]);if(!q)return VAL;let w=W(a[1]);if(I(w))return w;let j=1;if(a.length==3){j=W(a[2]);if(I(j))return j}else if(q[2]==q[4]&&q[3]>q[1]){j=w;w=1}if(w<1||j<1)return VAL;return w>q[4]-q[2]+1||j>q[3]-q[1]+1?REF:V(q[1]+j-1,q[2]+w-1)},
MATCH:a=>{if(a.length<2||a.length>3)return VAL;const v=E(a[0]);if(I(v))return v;if(v===null)return NAV;const q=T(a[1]);if(!q)return VAL;let t=1;if(a.length==3){t=W(a[2]);if(I(t))return t;t=Math.sign(t)}if(q[2]!=q[4]&&q[1]!=q[3])return NAV;const k=L(v,U(q),t);return k<0?NAV:k+1},
CONCAT:a=>{let s="";for(const x of a){const q=T(x);for(const v of q?U(q):[E(x)]){const t=X(v);if(I(t))return t;s+=t}}return s},
LEFT:a=>H(a,true),
RIGHT:a=>H(a,false),
LEN:a=>{if(a.length!=1)return VAL;const t=X(E(a[0]));return I(t)?t:t.length},
DATE:a=>{if(a.length!=3)return VAL;const p=a.map(W);for(const n of p)if(I(n))return n;if(p[0]<1900||p[0]>9999)return NUM;const s=(Date.UTC(p[0],p[1]-1,p[2])+22091616e5)/864e5;return s<61||s>2958465?NUM:s},
YEAR:Y(0),
MONTH:Y(1),
DAY:Y(2)};
function E(n){
const k=n[0];
if(k<2)return k?V(n[1],n[2]):n[1];
if(k==2)return VAL;
if(k==7)return NAM;
if(k==3){if(n[1]=="+")return E(n[2]);const x=N(E(n[2]));return I(x)?x:x==0?0:-x}
if(k==4){const x=N(E(n[1]));return I(x)?x:x/100}
if(k==6){const fn=Z[n[1]];return fn?fn(n[2]):NAM}
const a=E(n[2]),b=E(n[3]),op=n[1];
if(op=="&"){const s=X(a);if(I(s))return s;const t=X(b);return I(t)?t:s+t}
if("+-*/^".includes(op)){const x=N(a);if(I(x))return x;const y=N(b);if(I(y))return y;
if(op=="+")return J(x+y);if(op=="-")return J(x-y);if(op=="*")return J(x*y);if(op=="/")return y==0?DIV:J(x/y);
if(x==0&&y==0)return NUM;if(x==0&&y<0)return DIV;const p=Math.pow(x,y);return p!=p?NUM:J(p)}
if(I(a))return a;if(I(b))return b;const o=C(a,b);
if(op=="=")return o==0;if(op=="<>")return o!=0;if(op=="<")return o<0;if(op==">")return o>0;if(op=="<=")return o<=0;return o>=0}
const S=v=>I(v)?v.e:typeof v=="string"?JSON.stringify(v):typeof v=="boolean"?v?"TRUE":"FALSE":String(v);
return G.map(c=>c.q+"\t"+S(V(c.c,c.r))+"\n").join("")}
for(const id of fs.readdirSync("/input")){fs.mkdirSync("/output/"+id,{recursive:true});fs.writeFileSync("/output/"+id+"/values.txt",B(fs.readFileSync("/input/"+id+"/workbook.txt","utf8")));}
