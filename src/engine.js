const TIERS=[{n:"Larper",p:10,d:"The answer someone who moved here last month gives."},{n:"Try-Hard",p:15,d:"Trying to sound local. Close, but we can tell."},{n:"Outskirts",p:30,d:"You've been around. Not deep, but not a tourist."},{n:"Local",p:60,d:"Real LA. Pretty impressive."},{n:"Sweat",p:85,d:"You've definitely been there more than once."},{n:"LA Niche",p:100,d:"Born and raised. Nobody else thought of that."}];TIERS[-1]={n:"Trap",p:0,d:"Sounds right, isn't. Classic setup."};
const STOP=new Set("the of at and for de la los a an in".split(" "));
const GENERIC=new Set("school high middle elementary charter academy temple museum center coffee cafe caffe house bar day community prep college usd street avenue boulevard drive park canyon beach hills los angeles la camp christian magnet group hebrew".split(" "));
function norm(s){return s.toLowerCase().replace(/æ/g,"ae").replace(/œ/g,"oe").replace(/ø/g,"o").replace(/ß/g,"ss").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/&/g," and ").replace(/['’.]/g,"").replace(/[^a-z0-9]+/g," ").trim().replace(/^the /,"")}
function dl(a,b){const m=a.length,n=b.length;if(Math.abs(m-n)>3)return 9;const d=[];for(let i=0;i<=m;i++){d[i]=[i];for(let j=1;j<=n;j++)d[i][j]=i?0:j}
 for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){const c=a[i-1]==b[j-1]?0:1;d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);if(i>1&&j>1&&a[i-1]==b[j-2]&&a[i-2]==b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[m][n]}
function allow(len){return len>=12?4:len>=8?3:len>=5?2:len>=3?1:0}
// Shorthand that should always show the full name, in every prompt
const CANON={"cch":"Calabasas Coffee House","calabasas coffee house":"Calabasas Coffee House"};
const SLOP=["sonos","bonos","ronos"];
function build(p){const r=build0(p);if(p.gen2!=null){const have=new Set();r.forEach(a=>a.keys.forEach(k=>have.add(k)));for(const a of build(PROMPTS[p.gen2]))if(a.tier>=0&&!a.slop&&p.gf(a.name)&&!a.keys.some(k=>have.has(k))){r.push(a);a.keys.forEach(k=>have.add(k))}}if(!r.some(a=>a.slop))r.push({name:"Sonos",keys:SLOP.slice(),acr:new Set(),tier:-1,ex:1,slop:1});return r}
function build0(p){
 if(p.gen!=null)return build(PROMPTS[p.gen]).filter(a=>a.tier>=0&&p.gf(a.name));
 const out=[];const add=(list,fn)=>(list||[]).forEach((s,i)=>{const [name,...al0]=s.split("=");const sk=new Set(al0.filter(x=>x[0]=="?").map(x=>norm(x.slice(1))));const al=al0.map(x=>x[0]=="?"?x.slice(1):x);const keys=[name,...al].map(norm).filter(Boolean);keys.slice().forEach(k=>{const b=k.replace(/ (ave|avenue|blvd|boulevard|st|street|dr|drive|rd|road|way|pl|place|jr|sr|beach)$/,"");if(b!=k&&b.length>=4&&!keys.includes(b))keys.push(b)});
  const acr=new Set();[name,...al].filter(x=>x[0]!="~").map(norm).forEach(k=>{const w=k.split(" ");if(w.length>1){acr.add(w.map(x=>x[0]).join(""));const sw=w.filter(x=>!STOP.has(x));if(sw.length>1)acr.add(sw.map(x=>x[0]).join(""))}});
  keys.slice().forEach(k=>{const w=k.split(" "),w2=w.filter(x=>x.length>1&&!["jr","sr","dr","ii","iii"].includes(x));if(w2.length>=2&&w2.length<w.length){const k2=w2.join(" ");if(!keys.includes(k2))keys.push(k2)}});
  let disp=name;for(const k of keys){const c=CANON[k];if(c){disp=c;const n=norm(c);if(!keys.includes(n))keys.push(n);break}}
  out.push({name:disp,keys,acr,sk,tier:fn(i,list.length)})});
 if(p.l||p.r||p.x||p.o||p.h){add(p.t,()=>0);add(p.h,()=>1);add(p.l,()=>2);add(p.r,()=>3);add(p.x,()=>4);add(p.o,()=>5);add(p.d,()=>2);add(p.z,()=>-1)}
 else{add(p.t,()=>0);add(p.h,()=>1);add(p.o,()=>5);add(p.d,(i,n)=>i==n-1&&n>2?5:2+Math.min(2,Math.floor(i*3/Math.max(1,n-1))));add(p.z,()=>-1)}
 if(p.extra){const have=new Set();out.forEach(a=>a.keys.forEach(k=>have.add(k.replace(/ (ave|avenue|blvd|boulevard|st|street|dr|drive|rd|road|way|pl|place|ln|lane|ct|court)$/,""))));
  for(let s0 of p.extra){let xt;s0=s0.replace(/\^(\d)/,(m,d)=>{xt=+d;return""});const al=s0.split("=").slice(1).map(norm),s=s0.split("=")[0];const k=norm(s),b=k.replace(/ (ave|avenue|blvd|boulevard|st|street|dr|drive|rd|road|way|pl|place|ln|lane|ct|court|cir|circle|ter|terrace|trl|trail|pkwy|parkway)$/,"");if(have.has(b)||have.has(k))continue;
   const keys=[k,...al];if(b!=k&&b.length>=3&&!/^(the )?(yoga|pilates|fitness|gym|boxing|barre|cycle|dance|karate|studio)$/.test(b))keys.push(b);out.push({name:s,keys,acr:new Set(),tier:xt??p.extraTier??3,ex:1})}}
 // dedupe by name (keep first)
 const seen=new Set();return out.filter(a=>!seen.has(a.name)&&seen.add(a.name));
}
function scoreKey(q,qc,k,a){
 const kc=k.replace(/ /g,"");let s=0;
 if(qc==kc)return 100;
 if(/^\d+$/.test(qc))return 0; // numbers (zip codes, freeways) must be exact
 {const bag=x=>x.split(" ").filter(y=>y&&!STOP.has(y)).map(y=>y.length>3?y.replace(/s$/,""):y);
  const qb=bag(q),kb=bag(k);
  if(qb.length>1&&kb.length>1){const qs=qb.slice().sort().join(" "),ks=kb.slice().sort().join(" ");
   if(qs==ks)return 100; // right words, wrong order
   const hit=qb.filter(y=>kb.some(z=>z==y||(y.length>=4&&dl(y,z)<=allow(Math.max(y.length,z.length))))).length;
   if(hit==qb.length&&dl(qs.replace(/ /g,""),ks.replace(/ /g,""))<=allow(ks.length)&&qb.length==kb.length)s=Math.max(s,86);
   if(hit==qb.length&&kb.length-qb.length==1)s=Math.max(s,84)}}
 {const qw=q.split(" "),kw=k.split(" ").filter((w,i)=>!(i==0&&w=="the"));
  if(qw.length>=2&&kw.length>=qw.length&&qw.slice(0,-1).every((w,i)=>w==kw[i])){const l=qw[qw.length-1],m=kw[qw.length-1];
   if(l.length>=3&&m&&l.slice(0,2)==m.slice(0,2))s=Math.max(s,76)}}
 {const qw=q.split(" ").filter(w=>!STOP.has(w)),kw=k.split(" ").filter(w=>!STOP.has(w));
  if(qw.length>=2&&kw.length>=2){let j=0,hit=0;const wm=(x,y)=>x==y||(x.length>=3&&y.length>=3&&(dl(x,y)<=allow(Math.max(x.length,y.length))||x.slice(0,2)==y.slice(0,2)));
   for(const w of qw){while(j<kw.length&&!wm(w,kw[j]))j++;if(j<kw.length){hit++;j++}}
   if(hit==qw.length&&hit*2>=kw.length)s=Math.max(s,hit==kw.length?82:74)}}
 if(qc.length>=4){const kw=k.split(" ").filter(w=>!STOP.has(w)&&w.length>=4);
  if(kw.some(w=>w.startsWith(qc)||(qc.length>=5&&dl(qc,w.slice(0,qc.length))<=1)))s=Math.max(s,qc.length>=6?74:70);
  const d=dl(qc,kc);if(d/Math.max(qc.length,kc.length)<=.42)s=Math.max(s,Math.round(84-d*3))}
 if(!q.includes(" ")&&a.acr.has(qc))s=95;
 if(qc.length>=3){const d=dl(qc,kc);if(d<=allow(kc.length)&&d<=allow(qc.length+1))s=Math.max(s,90-d*8)}
 const w=k.split(" "),qw=q.split(" ");
 if(qc.length>=3&&w.length>1)for(let i=0;i+qw.length<=w.length;i++){const seg=w.slice(i,i+qw.length);
  if(qw.length==1&&GENERIC.has(seg[0]))continue;
  const sj=seg.join(""),d=dl(qc,sj);if(d==0)s=Math.max(s,82);else if(d<=allow(sj.length)-(sj.length<9?0:1)&&sj.length>=5)s=Math.max(s,72-d*4)}
 if(qc.length>=3&&kc.startsWith(qc))s=Math.max(s,60+Math.round(20*qc.length/kc.length));
 else if(qc.length>=3&&w.some(x=>x.startsWith(qc)&&!GENERIC.has(x)))s=Math.max(s,55);
 return s}

const FWSKIP=new Set("santa san west east north south los las the big little old new upper lower lake mount point palos pacific beverly culver long venice malibu hollywood sherman studio grand little first second third main park green black white brown red blue gold golden silver sweet spicy salmon chicken coffee cafe caffe house kale vegan organic".split(" "));
function firstWord(input,answers){
 const q=norm(input).replace(/^(the|westfield) /,"");const f=q.split(" ")[0];
 if(f.length<4||FWSKIP.has(f)||/^\d+$/.test(f))return[];
 const hits=new Map();
 for(const a of answers){for(const k of a.keys){const kf=k.split(" ")[0];if(kf.length<5||FWSKIP.has(kf)||kf[0]!=f[0])continue;const d=kf==f?0:dl(f,kf);if(d<=allow(kf.length)){const prev=hits.get(a);if(prev==null||d<prev)hits.set(a,d)}}}
 if(!hits.size)return[];
 const arr=[...hits].sort((x,y)=>x[1]-y[1]);
 if(arr.length==1)return[{a:arr[0][0],s:arr[0][1]==0?90:80}];
 return arr.slice(0,3).map(([a,d])=>({a,s:d==0?74:70}));
}
function match(input,answers){const r=matchX(input,answers),q=norm(String(input));
 if(!r.length||r[0].s<100){const qq=q.replace(/^(the|westfield) /,"");let best=null,bl=0;for(const a of answers){if(a.ex)continue;for(const k0 of a.keys){const k=k0.replace(/^the /,"");if(k.length<4||(!k.includes(" ")&&(FWSKIP.has(k)||GENERIC.has(k))))continue;if(qq.startsWith(k+" ")&&qq.slice(k.length+1).split(" ").length<=5&&k.length>bl){best=a;bl=k.length}}}if(best)return [{a:best,s:100},...r.filter(x=>x.a!=best)]}
 if(r.length&&r[0].s==100&&r[0].a.sk&&r[0].a.sk.has(q))return [{a:r[0].a,s:95},...r.slice(1)];
 if((!r.length||r[0].s<64)&&q.length>=2){const pre=answers.filter(a=>!a.ex&&a.tier>=0&&a.keys.some(k=>k.startsWith(q)||k.replace(/^the /,"").startsWith(q))).sort((a,b)=>a.name.length-b.name.length).slice(0,3);if(pre.length)return pre.map((a,i)=>({a,s:70-i}))}
 return r}
function matchX(input,answers){
 input=String(input).replace(/\bunified school district\b/gi,"unified").replace(/\bschool district\b/gi,"").replace(/\bcesar\b/gi,"caesar").replace(/\b(dairy[- ]?free|non[- ]?dairy)\b/gi,"vegan").replace(/\bcaeser\b/gi,"caesar");
 if(/^\s*kosher\s*$/i.test(input)){const MEAT=/chicken|beef|steak|schnitz|burger|shawarma|turkey|salmon|tuna|brisket|meatball|nugget|kebab|kabob|pastrami|lamb|short rib/i;return answers.filter(a=>!a.ex&&a.tier>=0&&MEAT.test(a.name)).slice(0,3).map((a,i)=>({a,s:74-i*2}))}
 let r0=match2(input,answers);if(r0.length&&r0[0].s>=90)return r0;
 {const fw=firstWord(input,answers);if(fw.length&&(!r0.length||fw[0].s>r0[0].s)){if(fw[0].s>=90)return fw;r0=fw}}
 const parts=String(input).split(/\s*(?:,|&|\+|\/|\band\b|\bwith\b|\bor\b)\s*/i).filter(x=>x&&x.trim().length>2);
 if(parts.length>1){let best=r0;for(const p of parts){const r=match2(p,answers);if(r.length&&(!best.length||r[0].s>best[0].s))best=r}return best}
 return r0}
function match2(input,answers){
 const r=match1(norm(input),answers);if(r.length&&r[0].s>=90)return r;
 const g=norm(input).replace(/^(kosher|organic|large|small|medium|iced|zip ?code|zip|the|westfield|north|south|east|west|n|s|e|w) /,"").replace(/ (zip ?code|zip)$/,"").replace(/ (mall|shopping center|center|plaza|location|store|shop|cafe|beach|park|hike|trail|ave|avenue|blvd|boulevard|st|street|dr|drive|rd|road|way|pl|place|ln|lane|ct|court)$/,"");
 if(g&&g!=norm(input)){const r2=match1(g,answers);if(r2.length&&(!r.length||r2[0].s>r[0].s))return r2}
 const g3=norm(input).replace(/\b(kosher|organic|please|pls)\b/g," ").replace(/\s+/g," ").trim();
 if(g3&&g3!=norm(input)){const r3=match1(g3,answers);if(r3.length&&(!r.length||r3[0].s>r[0].s))return r3}return r}
function match1(q,answers){
 if(!q)return[];const qc=q.replace(/ /g,"");
 const L=qc.length,near=k=>{const kc=k.replace(/ /g,"");return Math.abs(kc.length-L)<=4&&(kc[0]==qc[0]||kc[1]==qc[1]||kc[0]==qc[1])};
 return answers.filter(a=>!a.ex||a.keys.some(near)).map(a=>({a,s:Math.max(...a.keys.map(k=>scoreKey(q,qc,k,a)))})).filter(r=>r.s>=55)
  .sort((x,y)=>y.s-x.s||x.a.tier-y.a.tier||x.a.name.length-y.a.name.length).slice(0,4)}
if(typeof module!="undefined")module.exports={norm,dl,build,match,TIERS};
