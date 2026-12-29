// Real Chromium DOM, real popup, worker and studio. Tests feed the extension platform API
// from controlled pages so this is repeatable in headless shell without granting any host access.
import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {platform,tab} from './platform.mjs';

const {chromium}=createRequire(import.meta.url)('playwright');
const root=fileURLToPath(new URL('../',import.meta.url));
const base='0fb55ffa650eba1e1d31ee3ffb27e98e1e1d71c1';
const out=path.resolve(process.env.TRACE_EVIDENCE||'evidence');
fs.mkdirSync(out,{recursive:true});
const origin='http://127.0.0.1:4189/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
const context=await browser.newContext({viewport:{width:1440,height:920},reducedMotion:'reduce',locale:'en-GB'});
context.setDefaultTimeout(5000);
const {chrome,state,activate,send,read}=await platform(origin);
const external=[],errors=[];
const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json')));
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const screenshot=async (page,name,options={})=>page.screenshot({animations:'disabled',path:path.join(out,name+'.png'),...options});
const getBase=file=>execFileSync('git',['show',base+':'+file],{cwd:root,maxBuffer:6*1024*1024});
const baseline=process.env.TRACE_COMPARE==='1';
let studio;
context.on('page',page=>page.on('pageerror',e=>{errors.push(e.message);console.error(e);}));
await context.route('**/*',route=>{
  const url=route.request().url();
  if (!url.startsWith(origin)) {external.push(url);return route.abort();}
  const relative=new URL(url).pathname.slice(1);
  if (relative.startsWith('sample/')) return route.fulfill({contentType:'text/html',body:'<title>Canary title</title><h1>Paper study</h1><textarea>Private input</textarea><input type="password">'});
  const old=relative.startsWith('before/');
  const file=relative.replace(/^before\//,'');
  const type=types[path.extname(file)];
  if (!type || !/^[a-zA-Z0-9.\/-]+$/.test(file) || file.includes('..')) return route.abort();
  const headers=file.startsWith('capture/')?{'Content-Security-Policy':manifest.content_security_policy.extension_pages}:{};
  return route.fulfill({contentType:type,headers,body:old?getBase(file):fs.readFileSync(path.join(root,file))});
});
async function installUI(page) {
  await page.exposeFunction('fixtureSend',msg=>send(msg,{id:chrome.runtime.id,url:page.url()}));
  await page.exposeFunction('fixtureQuery',()=>[state.tab]);
  await page.exposeFunction('fixtureOpen',async ({url})=>{
    studio=await context.newPage();
    await installUI(studio);
    activate(tab(4,url));
    await studio.goto(url);
  });
  await page.addInitScript(prefix=>{
    window.chrome=window.chrome||{};
    Object.assign(window.chrome,{
      runtime:{connect:()=>({}),sendMessage:window.fixtureSend,getURL:path=>prefix+path},
      tabs:{query:window.fixtureQuery,create:window.fixtureOpen},
      storage:{onChanged:{addListener(fn){window.fixtureChanged=fn;}}}
    });
  },origin);
}
chrome.storage.onChanged.addListener(changes=>{
  if (studio && !studio.isClosed()) studio.evaluate(c=>window.fixtureChanged?.(c),changes).catch(()=>{});
});
async function openPopup(target,id) {
  await target.bringToFront();
  activate(tab(id,target.url()));
  const popup=await context.newPage();
  await installUI(popup);
  await popup.setViewportSize({width:340,height:640});
  await popup.goto(origin+manifest.action.default_popup);
  return popup;
}
async function step(p,selector,waitFor) {
  await p.locator('#'+selector).click();
  if (waitFor) await p.waitForSelector('#'+waitFor);
}
try {
  if (baseline) {
    for (const file of ['index.html','studio/index.html','studio.js','site-config.js','studio.css','filament.css','collections.css','process-atlas.css','thought-chains.css','favicon.svg','ted-slime-reference.jpg','flow-study.png'])
      assert.ok(getBase(file).equals(fs.readFileSync(path.join(root,file))),file);
    for (const [view,hash] of [['overview','overview'],['workflow','workflow/discover'],['story','story']]) {
      let previous;
      for(const mode of ['before','after']) {
        const page=await context.newPage();
        await page.goto(origin+(mode==='before'?'before/':'')+'index.html#/'+hash);
        await page.locator('.app').waitFor();
        await page.evaluate(()=>document.fonts.ready);
        await page.waitForTimeout(1100);
        const png=await screenshot(page,mode+'-'+view);
        if (previous) assert.ok(png.equals(previous),view+' pixel regression');
        previous=png;
        await page.close();
      }
      console.log('Identical rendered PNG:',view);
    }
  }
  // The unmodified demo imports a Google stylesheet. Block it on both sides of
  // the offline visual check, then separately require zero live-mode requests.
  for (const url of external) assert.equal(url,'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap');
  external.length=0;
  const a=await context.newPage(), b=await context.newPage(), c=await context.newPage();
  await a.goto(origin+'sample/ink?query=private#fragment');
  await b.goto(origin+'sample/grid');
  await c.goto(origin+'sample/unapproved');
  let popup=await openPopup(a,1);
  await popup.fill('#name','Paper & Light');
  await popup.click('#create button');
  await step(popup,'start','markers');
  await popup.fill('#label','Translucent layers');
  await step(popup,'save');
  await popup.getByText('Reference saved.').waitFor();
  await screenshot(popup,'popup',{clip:{x:0,y:0,width:340,height:Math.ceil(await popup.evaluate(()=>document.body.offsetHeight))}});
  await popup.close();
  await a.fill('textarea','Private input canary');
  await a.waitForTimeout(300);
  await c.bringToFront();activate(tab(3,c.url()));
  assert.equal((await read()).session.focus,null);
  popup=await openPopup(b,2);
  await step(popup,'allow','markers');
  await popup.close();
  popup=await openPopup(a,1);
  await popup.fill('#label','Keep the folded edge');
  await step(popup,'point');
  await popup.getByText('Turning point saved.').waitFor();
  await step(popup,'pause','resume');
  const paused=await read();
  activate(tab(2,b.url()));activate(tab(1,a.url()));
  assert.deepEqual((await read()).projects,paused.projects);
  await step(popup,'resume','markers');
  await popup.fill('#label','Final paper prototype');
  await step(popup,'deliver');
  await popup.getByText('Outcome saved.').waitFor();
  await step(popup,'end','start');
  assert.equal((await read()).session,null);
  assert.doesNotMatch(JSON.stringify(await read()),/Canary|private|fragment|input|sample|127\.0\.0\.1/i);
  await step(popup,'data','export');
  const exportFile=popup.waitForEvent('download');
  await step(popup,'export');
  const content=fs.readFileSync(await (await exportFile).path(),'utf8');
  const log=JSON.parse(content);
  assert.deepEqual(log.events.map(e=>e.type),['visit','save','visit','visit','point','visit','deliver']);
  assert.ok(log.events[0].ms>=250);
  await step(popup,'open');
  await context.waitForEvent('page',{predicate:p=>p===studio,timeout:500}).catch(()=>{});
  await studio.waitForSelector('#app:not([hidden]) [data-pin]');
  assert.equal(await studio.locator('[data-pin]').count(),6);
  assert.equal(await studio.locator('.plane:has([data-pin])').count(),4);
  await studio.waitForTimeout(1400);
  await screenshot(studio,'layers');
  assert.equal(await studio.locator('.scene .world').evaluate(el=>getComputedStyle(el).animationName),'none');
  await studio.click('[data-action="replay-growth"]');
  await studio.getByText(/Reduced motion is on/).waitFor();
  await studio.evaluate(()=>{window.testScene=document.querySelector('.scene');});
  for (let i=0;i<2;i++) {
    await studio.click('[data-action="merge"]');
    await studio.waitForSelector('.scene.merged .signature-card');
    await studio.click('[data-action="unmerge"]');
  }
  await studio.waitForTimeout(900);
  assert.ok(await studio.evaluate(()=>window.testScene===document.querySelector('.scene')));
  assert.equal(await studio.locator('.signature-card').count(),1);
  await studio.click('[data-live-map]');
  await studio.waitForSelector('[data-atlas-canvas]');
  assert.equal(await studio.locator('[data-atlas-node]').count(),6);
  await screenshot(studio,'map');
  const board=studio.locator('[data-atlas-canvas]');
  const box=await board.boundingBox();
  await studio.mouse.move(box.x+70,box.y+190);
  await studio.mouse.down();
  await studio.mouse.move(box.x+130,box.y+216,{steps:8});
  await studio.mouse.up();
  await studio.waitForFunction(()=>atlasState.panX===60 && atlasState.panY===26);
  await board.dispatchEvent('wheel',{ctrlKey:true,deltaY:-80,clientX:600,clientY:400});
  await studio.waitForFunction(()=>atlasState.zoom>1 && document.querySelector('.zoom-value').textContent!=='100%');
  await studio.click('[data-atlas-action="fit"]');
  await studio.waitForFunction(()=>atlasState.zoom===1 && atlasState.panX===0);
  await studio.click('[data-atlas-node="p1"]');
  await studio.waitForSelector('#atlas-edit-form');
  await studio.click('[data-atlas-action="arrange"]');
  const card=studio.locator('[data-atlas-node="p1"]');
  const pos=await card.boundingBox();
  const sourceLine=studio.locator('.atlas-lines .source-line').first();
  const pathBefore=await sourceLine.getAttribute('d');
  await studio.mouse.move(pos.x+30,pos.y+26);
  await studio.mouse.down();
  await studio.mouse.move(pos.x+70,pos.y+80,{steps:10});
  await studio.mouse.up();
  assert.notEqual(await sourceLine.getAttribute('d'),pathBefore);
  assert.ok(await studio.evaluate(()=>project().items.find(n=>n.id==='p1').position?.x>155));
  await studio.fill('[name="title"]','Light through vellum');
  await studio.click('#atlas-edit-form button[type="submit"]');
  await studio.waitForSelector('#notice.show');
  await studio.reload();
  await studio.waitForSelector('[data-pin="p1"][aria-label*="vellum"]');
  await studio.click('.tabs [data-action="workflow"]');
  await studio.click('[data-workflow-stage="0"]');
  await studio.waitForSelector('.thought-stage');
  assert.ok(studio.url().includes('/capture/studio.html?project='));
  await studio.reload();
  await studio.waitForSelector('.thought-stage');
  await screenshot(studio,'workflow');
  await studio.click('.tabs [data-action="story"]');
  await studio.getByText('Keep the folded edge',{exact:true}).first().waitFor();
  await screenshot(studio,'story');
  await studio.click('[data-atlas-action="signature"]');
  await studio.waitForSelector('.scene.merged');
  await studio.waitForTimeout(1300);
  assert.equal(await studio.locator('.signature-filament').first().evaluate(p=>parseFloat(getComputedStyle(p).strokeDashoffset)),0);
  await screenshot(studio,'signature');
  const svg=studio.waitForEvent('download');
  await studio.click('[data-action="export-svg"]');
  assert.match(fs.readFileSync(await (await svg).path(),'utf8'),/signature-filament/);
  await studio.click('[data-action="record"]');
  const dev=studio.waitForEvent('download');
  await studio.click('#device');
  const device=JSON.parse(fs.readFileSync(await (await dev).path(),'utf8'));
  assert.equal(device.nodes.length,6);
  assert.equal(device.edges.filter(e=>e.type==='sequence').length,2);
  assert.doesNotMatch(JSON.stringify(device),/vellum|Paper|private/);
  await studio.click('#samples');
  await studio.waitForSelector('[data-local-mode]');
  assert.equal(await studio.locator('[data-project]').count(),5);
  assert.ok(!(await studio.locator('body').innerText()).includes('Paper & Light'));
  await studio.click('[data-local-mode]');
  await studio.waitForSelector('[data-pin="p1"][aria-label*="vellum"]');
  assert.equal(await studio.locator('[data-project]').count(),1);
  await popup.setInputFiles('#file',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(content)});
  await popup.getByText('Imported as a separate project.').waitFor();
  assert.equal((await read()).projects.length,2);
  for (const n of [1,0]) {
    await step(popup,'clear','remove');
    await step(popup,'remove');
    await popup.getByText('Project cleared.').waitFor();
    assert.equal((await read()).projects.length,n);
  }
  await studio.getByText('No local project.').waitFor();
  assert.deepEqual(await popup.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('trace-edits'))),[]);
  const counts=(await import('./figma.mjs')).figmaFixture();
  await popup.setInputFiles('#file',{name:'counts.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(counts))});
  await popup.getByText('Imported as a separate project.').waitFor();
  await studio.waitForSelector('.plane[data-stage="2"] [data-pin="f1"]');
  assert.equal(await studio.locator('[data-pin]').count(),2);
  assert.equal(await studio.locator('.node-decision').count(),0);
  await step(popup,'clear','remove');
  await step(popup,'remove');
  await studio.getByText('No local project.').waitFor();
  assert.equal((await read()).session,null);
  console.log('Figma fixture → JSON import → 2 Develop nodes, no inferred decisions or browser grants.');
  if (process.env.TRACE_STRESS==='1') await (await import('./motion.mjs')).motionCheck(studio,send,origin);
  assert.deepEqual(external,[]);
  assert.deepEqual(errors,[]);
  console.log('Browser UI passed: popup → 7 events → 6 nodes on 4 layers → workflow, edit persistence, story, SVG, device JSON, restore, clear. No external requests.');
} catch (e) {
  for (const p of context.pages()) if (p.url().includes('/capture/')) console.error(p.url().split('?')[0],(await p.locator('body').innerText()).slice(0,550));
  throw e;
} finally { await browser.close(); }
