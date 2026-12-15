const {chromium}=require('/opt/node-tools/node_modules/playwright');
const file=process.argv[2]||'index.html';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:720,height:1000}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/'+file);await p.waitForTimeout(500);await p.screenshot({path:'s1.png'});
await p.fill('#nm','test');await p.press('#nm','Enter');await p.waitForTimeout(300);
for(let i=0;i<7;i++){
 const ans=await p.evaluate(()=>{const q=document.querySelector('.prompt').textContent;const P=PROMPTS.find(x=>x.q==q);return (P.d||P.l||P.t)[0].split('=')[0]});
 await p.type('#ans',ans.slice(0,-1)+'x');await p.press('#ans','Enter');await p.waitForTimeout(150);
 if(await p.$('#sugs li'))await p.press('#ans','Enter');else{await p.fill('#ans',ans);await p.press('#ans','Enter')}
 await p.waitForTimeout(200);if(i==0)await p.screenshot({path:'s3.png'});await p.click('#nx');await p.waitForTimeout(150)}
await p.waitForTimeout(500);await p.screenshot({path:'s4.png',fullPage:true});
console.log('score',await p.textContent('.big'),'errors',errs);await b.close()})();
