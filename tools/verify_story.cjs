/* Original cinematic features must remain present and interactive. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.SITE_URL || 'http://localhost:8000';
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});try{
for(const width of [1440,390]){
 const p=await b.newPage({viewport:{width,height:900}}); const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base+'/?lang=zh&theme=light', {waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>document.querySelectorAll('.hero canvas').length===2 && document.querySelectorAll('.hc.gh').length===3);
 assert.equal(await p.locator('.hero canvas').count(),2,'Original long-exposure opener runs');
 assert.equal(await p.locator('.hc.gh').count(),3,'Name exposure appears');
 await p.waitForFunction(()=>document.querySelector('.hero').classList.contains('lit'));
 await p.waitForFunction(()=>document.querySelector('#onboard').classList.contains('show'));
 assert.equal(await p.locator('#onboard').evaluate(e=>getComputedStyle(e).pointerEvents),'none','Hint cannot intercept links');
 assert(await p.locator('#themeToggle').isVisible(),'Theme control visible on mobile as well');
 await p.locator('#themeToggle').click();
 await p.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
 await p.locator('#themeToggle').click();
 await p.waitForFunction(()=>document.documentElement.dataset.theme==='light');
 assert(await p.locator('.artwork .frame').first().evaluate(e=>parseFloat(getComputedStyle(e).padding)>0),'Frame restored');
 assert(await p.locator('.artwork .mat').first().evaluate(e=>parseFloat(getComputedStyle(e).padding)>0),'Mat restored');
 assert(await p.locator('.exhibit-intro').evaluate(e=>parseFloat(getComputedStyle(e).borderTopWidth)>0),'Exhibit panel restored');
 await p.locator('#travelBridge').evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}));
 await p.waitForTimeout(200);
 assert(await p.locator('#flight').evaluate(e=>+getComputedStyle(e).opacity>0),'Plane travels through bridge');
 assert.equal(await p.locator('#grainCanvas').count(),1,'Film grain transition restored');
 assert.equal(await p.locator('#astroWrap canvas').count(),1,'Astronomy stars restored');
 assert.deepEqual(errors,[]);console.log('PASS original intro, hint, plane, framed exhibit, star background: '+width);await p.close();
}
const intro=await b.newPage({viewport:{width:390,height:844}});
await intro.goto(base+'/?lang=zh&theme=light');
await intro.waitForFunction(()=>document.querySelectorAll('.hc.gh').length===3);
await intro.locator('#langToggle').click();
assert.equal(await intro.locator('.hc.gh').count(),3,'Language changes preserve the running name exposure');
await intro.waitForFunction(()=>document.querySelector('.hero').classList.contains('lit'));
assert.equal(await intro.locator('.hc.gh').count(),0,'Current name settles when the opener ends');
assert.equal(await intro.locator('.hero.exposing').count(),0,'Exposure state is cleaned up');
console.log('PASS language switch during the opening animation');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
