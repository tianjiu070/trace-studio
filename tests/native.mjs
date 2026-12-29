// Desktop Chromium smoke test, using a disposable Playwright profile and a local
// HTTP fixture. Run only on a private Xvfb display. No extension APIs are mocked.
import {strict as assert} from 'node:assert';
import {createServer} from 'node:http';
import {tmpdir} from 'node:os';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {setTimeout as wait} from 'node:timers/promises';
import {once} from 'node:events';
const {chromium}=createRequire(import.meta.url)('playwright');

if (process.env.TRACE_DISPOSABLE_X11!=='1' || !process.env.DISPLAY)
  throw Error('Only run this test in a disposable Xvfb display.');
const profile=mkdtempSync(join(tmpdir(),'trace-chromium-'));
const server=createServer((req,res)=>{
  res.writeHead(200,{'Content-Type':'text/html'});
  res.end('<title>TRACE fixture</title><h1>Paper study</h1><textarea>Canary</textarea>');
});
server.listen(0,'127.0.0.1');
await once(server,'listening');
const site='http://127.0.0.1:'+server.address().port;
const root=resolve('.');
let context, port;
async function until(fn,description) {
  const start=Date.now();
  do {
    const result=await fn();
    if (result) return result;
    await wait(150);
  } while(Date.now()-start<12000);
  throw Error('Timed out waiting for '+description);
}

async function popup(page) {
  await page.bringToFront();
  await page.waitForLoadState('load');
  await wait(400);
  // The same shortcut a person uses, so Chromium itself issues activeTab.
  const key=(...args)=>execFileSync('xdotool',args,{encoding:'utf8'}).trim();
  const id=key('search','--onlyvisible','--name','TRACE fixture').split('\n').at(-1);
  // Xvfb provides a display only. Activate via its window manager before
  // issuing the shortcut, so Chrome observes real foreground ownership.
  key('windowactivate','--sync',id);
  await until(()=>page.evaluate(()=>document.hasFocus()),'foreground browser window');
  key('key','--clearmodifiers','ctrl+shift+y');
  const target=await until(async()=>{
    const targets=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
    return targets.find(t=>t.url===extension+'capture/popup.html');
  },'toolbar popup');
  const ws=new WebSocket(target.webSocketDebuggerUrl);
  await once(ws,'open');
  let serial=0;
  function evaluate(expression) {
    const id=++serial;
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('Popup closed during check')),6000);
      const receive=({data})=>{
        const message=JSON.parse(data);
        if (message.id!==id) return;
        clearTimeout(timer);
        ws.removeEventListener('message',receive);
        if (message.error || message.result?.exceptionDetails) reject(Error('Popup evaluation failed'));
        else resolve(message.result.result.value);
      };
      ws.addEventListener('message',receive);
      ws.send(JSON.stringify({id,method:'Runtime.evaluate',params:{expression,returnByValue:true,userGesture:true,awaitPromise:true}}));
    });
  }
  const visible=async selector=>{
    try { await until(()=>evaluate('!!document.querySelector('+JSON.stringify(selector)+')?.getClientRects().length'),selector); }
    catch (error) {
      const info=await evaluate(`(async()=>{
        const win=await chrome.windows.getLastFocused();
        const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
        return {
          status:document.querySelector('#status').textContent,
          message:document.querySelector('#notice').textContent,
          focus:win.focused,popupFocus:document.hasFocus(),popups:(await chrome.runtime.getContexts({contextTypes:['POPUP']})).map(c=>({type:c.contextType,document:!!c.documentId,url:!!c.documentUrl,window:c.windowId})),type:win.type,window:win.id,tab:tab?.id,
          current:tab?.windowId,idle:await chrome.idle.queryState(60),
          hasURL:!!tab?.url,tabState:tab?.status,
          session:(await chrome.storage.session.get('session')).session
        };
      })()`);
      console.log('Popup diagnostics',JSON.stringify(info));
      throw error;
    }
  };
  return {
    visible,
    async click(selector) {
      await visible(selector);
      await evaluate('document.querySelector('+JSON.stringify(selector)+').click()');
    },
    async close() { ws.close(); key('key','Escape'); await wait(300); },
    evaluate
  };
}

let extension;
try {
  context=await chromium.launchPersistentContext(profile,{
    headless:false,viewport:{width:1152,height:760},
    args:['--disable-extensions-except='+root,'--load-extension='+root,
      '--remote-debugging-port=0','--disable-background-networking','--disable-sync','--no-first-run'],
    ignoreDefaultArgs:['--disable-extensions']
  });
  port=Number(readFileSync(join(profile,'DevToolsActivePort'),'utf8').split('\n')[0]);
  const worker=context.serviceWorkers()[0]||await context.waitForEvent('serviceworker',{timeout:15000});
  extension=worker.url().split('capture/worker.js')[0];
  assert.ok(extension.startsWith('chrome-extension://'));
  const badge=()=>worker.evaluate(()=>chrome.action.getBadgeText({}));
  const read=()=>worker.evaluate(async()=> (await chrome.storage.local.get('projects')).projects?.[0]?.events || []);
  const a=context.pages()[0],b=await context.newPage();
  await a.goto(site+'/a?query=canary');
  await b.goto(site+'/b');
  await wait(700);
  assert.deepEqual(await read(),[]);
  console.log('Manifest loaded. Worker idle by default.');
  const first=await popup(a);
  await first.visible('#name');
  await first.evaluate("document.querySelector('#name').value='Fold study'");
  await first.click('#create button');
  await first.click('#start');
  await first.visible('#markers');
  await first.evaluate("document.querySelector('#label').value='Translucent layers'");
  await first.click('#save');
  await until(async()=> (await read()).some(v=>v.type==='save'),'reference');
  await first.close();
  await until(async()=>await badge()==='REC','approved foreground recording');
  await wait(500);
  await b.bringToFront();
  await until(async()=>await badge()==='WAIT','unapproved tab excluded');
  const second=await popup(b);
  await second.click('#allow');
  await second.visible('#markers');
  await second.close();
  await wait(500);
  const third=await popup(a);
  await third.visible('#markers');
  await third.evaluate("document.querySelector('#label').value='Keep the folded edge'");
  await third.click('#point');
  await until(async()=> (await read()).some(v=>v.type==='point'),'decision');
  await third.click('#pause');
  await third.visible('#resume');
  assert.equal(await badge(),'II');
  await third.click('#resume');
  await third.visible('#markers');
  await third.evaluate("document.querySelector('#label').value='Final paper prototype'");
  await third.click('#deliver');
  await until(async()=> (await read()).some(v=>v.type==='deliver'),'outcome');
  await third.click('#end');
  await third.visible('#start');
  assert.equal(await badge(),'');
  const events=await read();
  assert.doesNotMatch(JSON.stringify(events),/canary|query|localhost|127\.0\.0\.1/);
  assert.ok(events.some(e=>e.type==='visit' && e.ms>=300));
  const visits=events.filter(e=>e.type==='visit').map(e=>e.page);
  assert.deepEqual(visits.filter((n,i)=>n!==visits[i-1]),[1,2,1]);
  console.log('Native actions passed. Approved visits:',visits,'Events:',events.length);
  const waitForStudio=context.waitForEvent('page',{predicate:p=>p.url().startsWith(extension+'capture/studio.html'),timeout:12000});
  await third.click('#open').catch(()=>{}); // opening a tab closes the popup
  const studio=await waitForStudio;
  await studio.waitForSelector('#app:not([hidden]) [data-pin]',{timeout:12000});
  assert.equal(await studio.locator('[data-pin]').count(),6);
  assert.equal(await studio.locator('.plane:has([data-pin])').count(),4);
  await studio.waitForFunction(()=>document.querySelectorAll('.thread-path[d]').length>100);
  await studio.screenshot({path:'evidence/native-layers.png',animations:'disabled'});
  await studio.click('[data-live-map]');
  assert.equal(await studio.locator('[data-atlas-node]').count(),6);
  await studio.screenshot({path:'evidence/native-map.png',animations:'disabled'});
  await studio.click('.tabs [data-action="story"]');
  await studio.getByText('Keep the folded edge',{exact:true}).first().waitFor();
  await studio.screenshot({path:'evidence/native-story.png',animations:'disabled'});
  await studio.click('[data-atlas-action="signature"]');
  await studio.waitForSelector('.scene.merged .signature-filament',{state:'attached'});
  await studio.screenshot({path:'evidence/native-signature.png',animations:'disabled'});
  console.log('PASS · Native Chrome extension → 4 layers → Trace Map with 6 nodes → Story → Signature.');
  // Start another session to check live refresh and revocation without altering
  // the completed screenshots. No mock input or automatic site permissions.
  const again=await popup(a);
  await again.click('#start');
  await again.visible('#markers');
  await again.close();
  await until(async()=>await badge()==='REC','new session');
  await a.reload();
  await until(async()=>await badge()==='WAIT','reload revocation');
  const gated=await popup(a);
  await gated.visible('#allow');
  assert.equal(await gated.evaluate("document.querySelector('#markers').hidden"),true);
  await gated.click('#end');
  await gated.visible('#start');
  await gated.close();
  assert.equal(await badge(),'');
  console.log('PASS · A reload revoked the tab. No new marker available before renewed consent.');
} finally {
  if (context) await context.close();
  server.close();
  rmSync(profile,{recursive:true,force:true});
}
