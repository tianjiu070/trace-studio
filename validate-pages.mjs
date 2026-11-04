import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {once} from 'node:events';

const read=name=>fs.readFileSync(new URL(name,import.meta.url),'utf8');
const compiled=read('dist/studio.js');
new vm.Script(compiled);
assert.ok(!compiled.includes("fetch('/api/preview"),'No domain-root-only API call on Pages');
assert.equal(read('dist/site-config.js').includes("previewEndpoint: ''"),true);
assert.ok(fs.existsSync(new URL('dist/.nojekyll',import.meta.url)));
assert.ok(!fs.existsSync(new URL('dist/.openai',import.meta.url)));
assert.ok(!fs.existsSync(new URL('dist/server',import.meta.url)));

let requests=[];
const ctx=vm.createContext({structuredClone,URL,URLSearchParams,AbortSignal,Set,Map,crypto:{randomUUID},
  localStorage:{getItem:()=>null,setItem(){}},document:{baseURI:'https://demo.github.io/trace-demo/',addEventListener(){},querySelectorAll:()=>[]},
  window:{TRACE_CONFIG:{previewEndpoint:''},addEventListener(){}},location:{hash:''},history:{pushState(){}},
  fetch:async(url,options)=>{requests.push({url,options});return Response.json({image:'https://example.com/cover.jpg',description:'A saved source cover'});}});
const label=read('studio.baseline.js').split('\n').find(x=>x.startsWith('function sourceLabel('));
vm.runInContext(read('studio.baseline.js').split('function projectWheel()')[0]+'\nfunction render(){};notify=()=>{};\n'+label+'\n'+read('process-atlas.js')+'\n'+read('collections.js')+'\n'+read('thought-chains.js'),ctx);
const run=code=>vm.runInContext(code,ctx);
run('db.project="serein";const web=project().items.find(v=>v.kind==="web");');
await run('requestSourcePreview(web)');
assert.equal(requests.length,0,'Pages does not fetch a nonexistent metadata endpoint');
assert.equal(run('thoughtState.metadata.get(web.id).staticHosting'),true);
const fallback=run('sourceVisual(web)');
assert.ok(fallback.includes('flow-study.png')&&!fallback.includes('loading website cover'),'Static fallback is visual and does not promise an endless load');
run('thoughtState.metadata.clear();window.TRACE_CONFIG.previewEndpoint="api/preview";');
await run('requestSourcePreview(web)');
assert.equal(requests.length,1);
assert.equal(new URL(requests[0].url).pathname,'/trace-demo/api/preview');
assert.equal(new URL(requests[0].url).searchParams.get('url'),run('web.url'));
assert.equal(requests[0].options.credentials,'omit');
assert.ok(run('sourceVisual(web)').includes('https://example.com/cover.jpg'));
run('delete web.preview;thoughtState.metadata.clear();window.TRACE_CONFIG.previewEndpoint="javascript:alert(1)";');
await run('requestSourcePreview(web)');
assert.equal(requests.length,1,'Unsupported metadata endpoint does not issue a request');
assert.equal(run('thoughtState.pending.size'),0);

async function checkHostedPaths(prefix){
  const child=spawn(process.execPath,['preview.mjs','--static','--port=0','--base='+prefix],{cwd:new URL('.',import.meta.url),stdio:['ignore','pipe','pipe']});
  let diagnostic='';
  child.stderr.on('data',chunk=>{diagnostic+=chunk;});
  try{
    const address=await new Promise((resolve,reject)=>{
      let output='';
      const timeout=setTimeout(()=>reject(new Error('Preview startup timed out: '+diagnostic)),8000);
      child.once('error',error=>{clearTimeout(timeout);reject(error);});
      child.once('exit',code=>{clearTimeout(timeout);reject(new Error('Preview exited '+code+': '+diagnostic));});
      child.stdout.on('data',chunk=>{output+=chunk;const match=output.match(/http:\/\/127\.0\.0\.1:\d+\/[^\s]*/);if(match){clearTimeout(timeout);resolve(match[0]);}});
    });
    for(const suffix of ['','studio/']){
      for(const hash of ['#/overview','#/workflow','#/workflow/discover','#/workflow/define','#/workflow/develop','#/workflow/deliver','#/story']){
        const response=await fetch(address+suffix+hash);
        assert.equal(response.status,200);
        const html=await response.text();
        const base=html.match(/<base href="([^"]+)"/)[1];
        const resolvedBase=new URL(base,address+suffix);
        assert.equal(resolvedBase.href,address,'The studio alias and root resolve to the same asset base');
        const refs=[...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m=>m[1]).filter(ref=>/\.(?:css|js|svg)$/.test(ref));
        for(const ref of refs){
          const asset=await fetch(new URL(ref,resolvedBase));
          assert.equal(asset.status,200,ref+' loads from '+prefix+suffix);
          assert.ok(!asset.headers.get('content-type')?.includes('text/html'),'Missing asset must not return HTML');
        }
      }
    }
    for(const media of ['flow-study.png','ted-slime-reference.jpg']){
      const response=await fetch(address+media);
      assert.equal(response.status,200);
      assert.equal((await response.arrayBuffer()).byteLength,fs.statSync(new URL(media,import.meta.url)).size);
    }
    assert.equal((await fetch(address+'api/preview?url=https://example.com')).status,404,'Test actually uses a static host');
    assert.equal((await fetch(address+'missing.css')).status,404);
  }finally{
    if(child.exitCode===null){const stopped=once(child,'exit');child.kill();await stopped;}
  }
}
await checkHostedPaths('/');
await checkHostedPaths('/trace-demo/');
console.log('Validated root and repository-subpath publication, both entry pages, seven hash routes, all linked assets, bundled media, and static/optional metadata behavior.');
