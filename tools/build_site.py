# Build the standalone website version (Supabase leaderboard) into site/index.html
import re,sys
root=sys.argv[1] if len(sys.argv)>1 else '.'
p=open(root+'/src/page.html').read()
a=p.index('async function post(){');b=p.index('function start(data){')
sb='''const SB_URL="https://jqalruhjccenwunfbocq.supabase.co",SB_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpxYWxydWhqY2Nlbnd1bmZib2NxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczNjYzMDAsImV4cCI6MjExMjk0MjMwMH0.a0ErjRlCJ-czU_FFxinwuJ6WULmmVgYNgVdT9MdeaEw";
const sbh={apikey:SB_KEY,Authorization:"Bearer "+SB_KEY,"Content-Type":"application/json"};
const _miss=new Set();
function logMiss(q,g){const k=q+"|"+g.toLowerCase();if(S.practice&&false)return;if(_miss.has(k)||SB_URL.startsWith("__"))return;_miss.add(k);
 fetch(SB_URL+"/rest/v1/misses",{method:"POST",headers:{...sbh,Prefer:"return=minimal"},body:JSON.stringify({day:la,prompt:q,guess:g,device:uid||null})}).catch(()=>{})}
async function post(){
 const name=store.get("kla-name");if(!uid||!name||SB_URL.startsWith("__"))return;
 try{const r=await fetch(SB_URL+"/rest/v1/scores",{method:"POST",headers:{...sbh,Prefer:"return=minimal"},body:JSON.stringify({device:uid,day:la,name,pts:total(),ans:picks()})});
  if(!r.ok&&r.status!=409)throw 0;load()}catch(e){boardNote="Couldn't save your score to the board.";drawBoard()}
}
function save(){if(!S.practice)store.set("kla-"+la,S)}
async function load(){
 try{const r=await fetch(SB_URL+"/rest/v1/scores?select=device,name,pts&day=eq."+la+"&limit=5000",{headers:sbh});if(!r.ok)throw 0;
  board=(await r.json()).map(v=>({id:v.device,name:String(v.name||"Driver").slice(0,24),pts:Math.max(0,Math.min(700,Number(v.pts)||0))}));drawBoard()}
 catch(e){if(!board){boardNote="The leaderboard can't be reached right now.";drawBoard()}}
}
async function crowd(){
 try{const r=await fetch(SB_URL+"/rest/v1/scores?select=device,ans&limit=50000",{headers:sbh});if(!r.ok)return;
  const by={};(await r.json()).forEach(v=>{if(Array.isArray(v.ans))v.ans.forEach(k=>{if(typeof k=="string")(by[k]=by[k]||new Set).add(v.device)})});
  const c={};for(const k in by)c[k]=by[k].size;CROWD=c}catch(e){}
}
function connect(){
 uid=store.get("kla-device");if(!uid){uid=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2));store.set("kla-device",uid)}
 if(SB_URL.startsWith("__")){boardNote="Leaderboard not set up yet.";drawBoard();return}
 if(S.phase=="done"&&!S.practice)post();
 load();setInterval(load,15000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)load()});crowd();
}
'''
p=p[:a]+sb+p[b:]
p=p.replace('function logMiss(q,g){}\n','',1)
p=p.replace('window.claude?.hot?.snapshot?.(()=>S);\n','')
p=p.replace('window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});','start({});')
SEO="""<title>KrilLAion · the daily LA trivia game</title>
<meta name="description" content="KrilLAion is a free daily Los Angeles trivia game. Seven Name-a prompts about LA, 25 seconds each, and the more niche your answer, the more you score. Drive down Sunset to Pacific Coast Highway.">
<link rel="canonical" href="https://krillaion.online/">
<meta name="twitter:title" content="KrilLAion · the daily LA trivia game">
<meta name="keywords" content="KrilLAion, Krillaion, LA Krillion, Krillion LA, Krillion Los Angeles, LA trivia, Los Angeles trivia game, daily LA game, LA niche, LA quiz">
<meta property="og:title" content="KrilLAion · the daily LA trivia game">
<meta property="og:description" content="Seven LA prompts a day. The more niche your answer, the more you score.">
<meta property="og:type" content="website"><meta property="og:url" content="https://krillaion.online/"><meta property="og:image" content="https://krillaion.online/icon.svg">
<meta name="twitter:card" content="summary">
<meta name="google-site-verification" content="82uck0y31Lsuj_1nK2TXnPSbNBUhfjDyIOzBwlrHSjI" />
<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebApplication","name":"KrilLAion","alternateName":["Krillaion","LA Krillion","Krillion LA","LA trivia game"],"url":"https://krillaion.online/","applicationCategory":"GameApplication","description":"A free daily Los Angeles trivia game where rarer answers score more.","offers":{"@type":"Offer","price":"0"}}</script>"""
p=p.replace('<title>KrilLAion</title>',SEO,1)
p=p.replace('/*DATA*/',open(root+'/src/data.js').read()).replace('/*EXTRAS*/',open(root+'/src/extras.js').read()).replace('/*ENGINE*/',open(root+'/src/engine.js').read().replace('if(typeof module!="undefined")module.exports={norm,dl,build,match,TIERS};',''))
p=re.sub(r'<meta name="claude:search"[^>]*>\n','',p)
import time
BUILD=str(int(time.time()))
p=p.replace('/*BUILD*/','const BUILD="'+BUILD+'";')
open(root+'/site/index.html','w').write(p)
open(root+'/site/version.txt','w').write(BUILD)
print('ok')
