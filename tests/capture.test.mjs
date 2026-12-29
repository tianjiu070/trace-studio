import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {platform,tab} from './platform.mjs';
import {eligible,fingerprint,makeProject,archive,restore,approve,transition,start,mark,mapTrace,deviceTrace,MAX_BYTES} from '../capture/model.js';

test('incognito, privileged pages, sensitive routes and credentials are rejected',async()=>{
  for(const url of ['chrome://settings','file:///tmp/test','https://name:pass@example.org',
    'https://account.example.org','https://example.org/%6cogin','https://example.org/#/checkout',
    'https://example.org/?access_token=placeholder','https://example.org/?code=123',
    'https://example.org/oauth2/','https://example.org/reset-password','not a url'])
    assert.equal(eligible(tab(1,url)),null,url);
  for(const invalid of [{incognito:true},{status:'loading'},{active:false},{discarded:true}])
    assert.equal(eligible({...tab(1),...invalid}),null);
  const a=tab(1,'https://example.org/one?q=private#piece');
  assert.equal(await fingerprint(a,'salt'),await fingerprint(tab(2,'https://example.org/one'),'salt'));
  assert.notEqual(await fingerprint(a,'salt'),await fingerprint(a,'other'));
  assert.throws(()=>makeProject('https://example.org'));
});

test('only explicit markers create decisions; timing is bounded and weights use evidence',()=>{
  const p=makeProject('Test'),s=start(p);
  transition(p,s,7,10);
  assert.equal(p.events.length,0);
  assert.throws(()=>mark(p,s,7,'point','No',12));
  approve(p,s,7,'A');
  approve(p,s,8,'B');
  transition(p,s,7,100);
  transition(p,s,7,30100);
  mark(p,s,7,'save','Ink',30200);
  transition(p,s,8,30500);
  transition(p,s,7,32500);
  transition(p,s,7,200000);
  const records=mapTrace(p);
  assert.equal(records.items[0].ms,30400);
  assert.equal(records.items[0].visits,3);
  assert.equal(records.items[0].weight,4);
  assert.equal(records.items.filter(x=>x.stage===2).length,1);
  assert.ok(!records.items.some(x=>x.kind==='decision'));
  mark(p,s,7,'point','Follow ink',201000);
  mark(p,s,7,'deliver','Swatch',202000);
  const mapped=mapTrace(p);
  assert.deepEqual(new Set(mapped.items.map(v=>v.stage)),new Set([0,1,2,3]));
  assert.equal(mapped.items.at(-1).from,mapped.items.at(-2).id);
  const view=deviceTrace(mapped,()=>[25,50]);
  assert.equal(view.nodes[0].u,.25);
  assert.equal(view.edges.filter(e=>e.type==='sequence').length,2);
  assert.ok(!JSON.stringify(view).includes('Ink'));
  assert.deepEqual(archive(restore(JSON.stringify(archive(p)))),archive(p));
  assert.throws(()=>mark(p,s,7,'point','apiKey=private',202500));
});

test('strict archive validates size, order, types, schema and orphan events',()=>{
  const p=makeProject('Study'), valid={type:'visit',at:100,page:1,ms:40};
  const encode=events=>JSON.stringify({...archive(p),events});
  for (const invalid of ['undefined','{}','null',' '.repeat(MAX_BYTES+1),encode([null]),encode([{...valid,url:'https://example.org'}]),
    encode([{...valid,page:5}]),encode([{...valid,type:'click'}]),encode([{...valid,ms:-1}]),encode([{...valid,at:1.1}]),
    encode([{...valid,at:Date.now()+90000}]),encode([valid,{...valid,at:9}]),
    encode([{type:'point',at:1,page:1,label:'before visit'}]),encode([valid,{type:'save',at:101,page:1,label:'https://private.example'}]),
    encode(Array(4001).fill(valid))]) assert.throws(()=>restore(invalid));
  const imported=restore(encode([valid]));
  assert.notEqual(imported.id,p.id);
  assert.deepEqual(imported.pages,[null]);
});

test('manifest has no site access, scripts in pages or external connections',()=>{
  const m=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url)));
  assert.equal(m.incognito,'not_allowed');
  assert.equal(m.manifest_version,3);
  for(const key of ['host_permissions','optional_host_permissions','content_scripts','externally_connectable','web_accessible_resources'])
    assert.equal(m[key],undefined);
  assert.deepEqual(m.permissions,['activeTab','storage','idle','alarms']);
  assert.match(m.content_security_policy.extension_pages,/connect-src 'none'/);
});

test('worker serializes foreground, idle, pause, navigation revocation, import and clear',async()=>{
  const {state,chrome,send,read,activate}=await platform();
  const first={...tab(1,'https://example.org/work?q=canary'),title:'private title'};
  const second=tab(2);
  const proof = async t=>({challenge:'temporary',proof:await fingerprint(t,'temporary'),id:t.id});
  activate(first);
  assert.equal((await read()).session,null);
  assert.equal((await send({op:'create',name:'Blocked'},{id:'trace-test',url:'https://example.org'})).ok,false);
  const {selected:pid}=(await send({op:'create',name:'Paper'})).data;
  const fire=(op,props={})=>send({op,pid,...props});
  assert.equal((await fire('start',await proof(second))).ok,false);
  assert.ok((await fire('start',await proof(first))).ok);
  assert.equal(state.badge,'REC');
  assert.ok(state.alarm);
  const token=await proof(first);
  const saved=await Promise.all(['A','B'].map(label=>fire('save',{...token,label})));
  assert.ok(saved.every(r=>r.ok));
  activate(second);
  assert.equal((await read()).session.focus,null);
  assert.equal(state.badge,'WAIT');
  assert.equal((await fire('point',{id:2,label:'No'})).ok,false);
  assert.ok((await fire('allow',await proof(second))).ok);
  activate(first);
  const current=await read();
  assert.equal(current.projects[0].events.length,5);
  assert.equal(current.session.focus.id,1);
  await fire('pause');
  activate(second);
  assert.equal((await fire('save',{id:2,label:'No'})).ok,false);
  assert.equal((await read()).projects[0].events.length,5);
  assert.equal(state.badge,'II');
  assert.equal(state.alarm,null);
  assert.equal((await fire('clear')).ok,false);
  chrome.tabs.onUpdated.emit(1,{url:'https://example.org/private'});
  assert.ok((await fire('resume')).ok);
  assert.equal((await read()).session.grants[1],undefined);
  state.idle='idle';chrome.idle.onStateChanged.emit('idle');
  assert.equal((await read()).session.focus,null);
  state.idle='active';chrome.idle.onStateChanged.emit('active');
  assert.equal((await read()).session.focus.id,2);
  state.focus=false;chrome.windows.onFocusChanged.emit(-1);
  assert.equal((await read()).session.focus,null);
  state.focus=true;chrome.windows.onFocusChanged.emit(1);
  assert.equal((await read()).session.focus.id,2);
  chrome.tabs.onUpdated.emit(2,{status:'loading'});
  assert.deepEqual((await read()).session.grants,{});
  await fire('end');
  assert.equal((await read()).session,null);
  assert.equal(state.badge,'');
  const data = await chrome.storage.local.get('projects');
  assert.doesNotMatch(JSON.stringify(data),/canary|example\.org|private title/);
  const text=JSON.stringify(archive(data.projects[0]));
  assert.doesNotMatch(text,/salt|pages|grants|tabId/);
  assert.equal((await fire('import',{text:'{}'})).ok,false);
  assert.equal((await read()).projects.length,1);
  const copy=(await fire('import',{text})).data.selected;
  assert.notEqual(copy,pid);
  assert.equal((await read()).projects.length,2);
  await fire('clear',{pid:copy});await fire('clear');
  assert.deepEqual((await read()).projects,[]);
});

test('storage failure stops capture and leaves last durable archive intact',async()=>{
  const {chrome,send,read,activate,state}=await platform();
  activate(tab(9));
  const {selected:pid}=(await send({op:'create',name:'Study'})).data;
  await send({op:'start',pid,id:9,challenge:'test',proof:await fingerprint(tab(9),'test')});
  const previous=await read();
  chrome.storage.local.set=async()=>{throw new Error('quota');};
  assert.equal((await send({op:'save',id:9,pid,label:'Test',challenge:'test',proof:await fingerprint(tab(9),'test')})).ok,false);
  assert.equal((await read()).session,null);
  assert.deepEqual((await read()).projects,previous.projects);
  assert.equal(state.badge,'');
});

test('toolbar can authorize while it owns focus, but recording awaits browser focus',async()=>{
  const {activate,chrome,read,send,state}=await platform();
  const item=tab(1);
  activate(item);
  state.focus=false;
  const {selected:pid}=(await send({op:'create',name:'Study'})).data;
  const sender={id:chrome.runtime.id,url:chrome.runtime.getURL('capture/popup.html'),documentId:'ui'};
  const args={op:'start',pid,id:1,challenge:'A',proof:await fingerprint(item,'A'),popupFocused:true};
  assert.equal((await send(args,sender)).ok,false);
  chrome.runtime.getContexts=async()=>[{contextType:'POPUP',documentId:'ui',documentUrl:sender.url}];
  assert.equal((await send(args,{...sender,tab:{id:1}})).ok,false);
  assert.equal((await send(args,{...sender,documentId:'wrong'})).ok,false);
  assert.equal((await send({...args,popupFocused:false},sender)).ok,false);
  assert.equal((await send(args,{...sender,documentId:undefined})).ok,true);
  assert.equal((await read()).session.focus,null);
  assert.equal(state.badge,'WAIT');
  assert.equal((await send({...args,op:'save',label:'Paper'},sender)).ok,true);
  assert.equal((await read()).projects[0].events[0].ms,0);
  state.focus=true;
  chrome.windows.onFocusChanged.emit(1);
  const live=await read();
  assert.equal(live.session.focus.id,1);
  assert.equal(live.projects[0].events.length,2);
  assert.equal(state.badge,'REC');
});

test('Figma counts require opt-in and ignore remote changes and sensitive data',async()=>{
  (await import('./figma.mjs')).figmaFixture();
});
