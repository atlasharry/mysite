// Usage: NAV_BASE=http://127.0.0.1:8000/ NAV_RESULT=/tmp/nav.json node tools/verify_navigation.cjs
// File preview: NAV_BASE=file:///absolute/path/to/mysite/index.html node tools/verify_navigation.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const origin = process.env.NAV_BASE || process.env.SITE_URL || 'http://localhost:8000/';
const results = [];
let browser, context, page;
const record = (name, ok, details) => { const item = {name,ok,details}; results.push(item); console.log((ok ? 'PASS ' : 'FAIL ') + name); if(!ok)console.error(details); };
async function check(name, fn) { try { record(name,true,await fn()); } catch(e){ record(name,false,e.message); } }
function assert(ok,message){ if(!ok)throw Error(message); }
async function home(language) {
  const homeUrl = new URL(origin);
  if (language) homeUrl.searchParams.set('lang', language);
  await page.goto(homeUrl.href, { waitUntil: 'domcontentloaded' });
  await page.locator('#aboutBody .about-photo').waitFor();
}
async function inertState(){return await page.evaluate(()=>({ inert: [...document.querySelectorAll('[inert]')].filter(x=>x.inert).map(x=>x.id||x.className||x.tagName), bodyPosition:document.body.style.position, navInert:document.getElementById('nav')?.inert,mainInert:document.querySelector('main')?.inert,footerInert:document.querySelector('footer')?.inert }));}
async function hashLink(selector, sectionHash) {
  const link = page.locator(selector).first();
  const href = await link.getAttribute('href');
  assert(href === sectionHash, `Unexpected internal link: ${href}`);
  await link.click();
  await page.waitForURL(url => url.hash === sectionHash);
  await page.locator(sectionHash).waitFor();
  return { href, url: page.url() };
}

async function sectionNavigation(sectionHash = '#research') {
  const menuToggle = page.locator('#menuToggle');
  if (await menuToggle.isVisible() && await menuToggle.getAttribute('aria-expanded') !== 'true') {
    await menuToggle.click();
  }
  return await hashLink(`#navLinks a[href="${sectionHash}"]`, sectionHash);
}

async function noResumeLinks() {
  const resumeLinks = await page.locator('a[href]').evaluateAll(anchors => anchors
    .filter(anchor => /resume|résumé|(?:^|\/)cv(?:[/.?#]|$)/i.test(anchor.getAttribute('href'))
      || /简历|r[ée]sum[ée]|curriculum vitae/i.test(anchor.textContent))
    .map(anchor => ({ href: anchor.getAttribute('href'), text: anchor.textContent.trim() })));
  assert(resumeLinks.length === 0, `Résumé links remain: ${JSON.stringify(resumeLinks)}`);
  assert(await page.locator('.resume-bar').count() === 0, 'Résumé callout remains');
  return { links: resumeLinks.length };
}

async function removedResumePages() {
  const removedRoutes = [
    'resume',
    'resume/',
    'resume/index.html',
    'resume/Harry-Yu-Resume-CN.pdf',
    'resume/Harry-Yu-Resume-EN.pdf'
  ];
  const checkedRoutes = [];
  for (const route of removedRoutes) {
    const removedUrl = new URL(route, origin);
    if (removedUrl.protocol === 'file:') {
      const exists = fs.existsSync(removedUrl);
      assert(!exists, `Removed résumé path still exists: ${removedUrl.href}`);
      checkedRoutes.push({ url: removedUrl.href, exists });
    } else {
      const response = await context.request.get(removedUrl.href);
      const status = response.status();
      assert(status === 404 || status === 410, `Removed résumé URL returned ${status}: ${removedUrl.href}`);
      checkedRoutes.push({ url: removedUrl.href, status });
    }
  }
  return checkedRoutes;
}
async function mainActive(){const s=await inertState();assert(!s.navInert&&!s.mainInert&&!s.footerInert&&s.bodyPosition!=='fixed',JSON.stringify(s));return s;}
async function travelClick(locator){const href=await locator.getAttribute('href');await locator.click();await page.waitForURL(u=>u.pathname.includes('/travel/'));await page.waitForLoadState('domcontentloaded');const title=await page.title(),url=page.url(); const h=await page.locator('.dhero h1').count(); assert(h>0,`Wrong diary target: ${JSON.stringify({href,url,title})}`);return {href,url,title};}
(async()=>{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});
 context=await browser.newContext({viewport:{width:1440,height:1000}});page=await context.newPage();page.setDefaultTimeout(7000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await check('load',async()=>{await home();return {url:page.url(),destinations:await page.locator('.destination-index a').count()};});
 await check('résumé links absent in both languages',async()=>{const checked=[];for(const lang of ['zh','en']){await home(lang);checked.push({lang,...await noResumeLinks()});}return checked;});
 await check('removed résumé pages unavailable',removedResumePages);
 await check('film close restores navigation',async()=>{await home();await page.locator('.film').first().click();await page.locator('#filmSheet').waitFor();await page.locator('.sheet-close').click();const state=await mainActive();return {state,navigation:await sectionNavigation()};});
 await check('nested film lightbox restores navigation',async()=>{await home();const i=await page.evaluate(()=>SITE.films.findIndex(f=>f.stills.length));assert(i>=0,'No film with stills');await page.locator('.film').nth(i).click();await page.locator('#filmSheet .swiper-slide-active').click();await page.locator('#lightbox').waitFor({state:'visible'});await page.locator('.lb-close').click();assert(await page.locator('#filmSheet').isVisible(),'Film closed with lightbox');await page.locator('.sheet-close').click();const state=await mainActive();return {state,navigation:await sectionNavigation('#about')};});
 await check('theme switch preserves links',async()=>{await home();await page.locator('#themeToggle').click();return {theme:await page.locator('html').getAttribute('data-theme'),navigation:await sectionNavigation(),...await noResumeLinks()};});
 await check('destination actual anchor',async()=>{await home();return await travelClick(page.locator('.destination-index a').first());});
 await check('diary photo close and return',async()=>{await home();await travelClick(page.locator('.destination-index a').first());await page.locator('.dhero-photos .print').first().click();await page.locator('.dlb').waitFor({state:'visible'});await page.locator('.dlb-x').click();const state=await inertState();assert(!state.inert.length&&state.bodyPosition!=='fixed',JSON.stringify(state));await page.locator('.dback').click();await page.locator('#mapWrap').waitFor();await page.locator('#aboutBody .about-photo').waitFor();return {state,returned:page.url(),navigation:await sectionNavigation('#about')};});
 await check('diary footer return',async()=>{await home();await travelClick(page.locator('.destination-index a').last());await page.locator('#footBack').click();await page.locator('#mapWrap').waitFor();return {url:page.url(),state:await mainActive()};});
 await check('nested film Escape restores navigation',async()=>{await home();const i=await page.evaluate(()=>SITE.films.findIndex(f=>f.stills.length));await page.locator('.film').nth(i).click();await page.locator('#filmSheet .swiper-slide-active').click();await page.locator('#lightbox').waitFor({state:'visible'});await page.keyboard.press('Escape');assert(await page.locator('#filmSheet').isVisible(),'Escape closed parent with child');await page.keyboard.press('Escape');await page.locator('#filmSheet').waitFor({state:'detached'});await page.locator('#navLinks a[href="#research"]').click();const navHash=new URL(page.url()).hash;assert(navHash==='#research','Nav did not work after dialogs');await page.locator('.footer-name').click();assert(new URL(page.url()).hash==='#top','Footer did not work after dialogs');return {navHash,state:await mainActive()};});
 await check('map direct marker actual click',async()=>{await home();const p=page.locator('.map-marker').first();const label=await p.getAttribute('aria-label');await p.click();await page.waitForURL(u=>u.pathname.includes('/travel/'));await page.locator('.dhero h1').waitFor();return {label,url:page.url(),title:await page.title()};});
 await check('map cluster chooser actual click',async()=>{await home();const p=page.locator('.map-cluster').first();const label=await p.getAttribute('aria-label');await p.click();await page.locator('.map-chooser a').first().waitFor();return {label,...await travelClick(page.locator('.map-chooser a').first())};});
 await check('mobile menu then navigation',async()=>{await page.setViewportSize({width:390,height:844});await home();await page.locator('#menuToggle').click();assert(await page.locator('#menuToggle').getAttribute('aria-expanded')==='true','Menu did not open');const navigation=await sectionNavigation();assert(await page.locator('#menuToggle').getAttribute('aria-expanded')==='false','Menu did not close');const state=await mainActive();return {state,navigation,footer:await hashLink('.footer-name','#top'),...await noResumeLinks()};});
 await check('all destination anchors',async()=>{await page.setViewportSize({width:1440,height:1000});await home();const ids=await page.locator('.destination-index a').evaluateAll(a=>a.map(x=>x.dataset.loc));const visited=[];for(const id of ids){await home();visited.push(await travelClick(page.locator(`.destination-index a[data-loc="${id}"]`)));}return {count:visited.length,visited};});
 record('page errors',errors.length===0,errors);
 await browser.close();if(process.env.NAV_RESULT)fs.writeFileSync(process.env.NAV_RESULT,JSON.stringify({origin,results},null,2));
 process.exitCode=results.every(x=>x.ok)?0:1;
})().catch(async e=>{console.error(e);if(browser)await browser.close();process.exitCode=1;});
