// Lock every edition that is live or goes live within a day: read the sets from the
// previous build and write any missing days into PINNED in src/page.html.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const prev=process.argv[2],page='/root/work/src/page.html';
 const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+prev);await p.waitForTimeout(800);
 const sets=await p.evaluate(()=>{const la=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(Date.now()+60000+864e5));const [Y,M,D]=la.split("-").map(Number);const last=Math.max(1,Math.round((Date.UTC(Y,M-1,D)-Date.UTC(2026,11,14))/864e5)+1);const o={};for(let d=1;d<=last;d++)o[d]=daySet(d).map(i=>PROMPTS[i].q);return o});
 await b.close();
 let s=fs.readFileSync(page,'utf8');const m=s.match(/const PINNED=\{/);if(!m)throw "no PINNED";
 const add=Object.entries(sets).filter(([d])=>!new RegExp('[{,]'+d+':\\[').test(s.slice(m.index,m.index+20000).split('};')[0]));
 if(!add.length){console.log('pins: nothing new');return}
 s=s.replace('const PINNED={','const PINNED={'+add.map(([d,q])=>d+':'+JSON.stringify(q)).join(',')+',');
 fs.writeFileSync(page,s);console.log('pinned days',add.map(x=>x[0]).join(','));
})();
