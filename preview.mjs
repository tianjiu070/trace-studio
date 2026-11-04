import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {websitePreview} from './preview-service.mjs';
const args=process.argv.slice(2);
const staticMode=args.includes('--static');
const root=path.dirname(fileURLToPath(import.meta.url));
const directory=staticMode?path.join(root,'dist'):root;
const port=Number(args.find(a=>a.startsWith('--port='))?.slice(7)||4190);
let prefix=args.find(a=>a.startsWith('--base='))?.slice(7)||'/';
prefix='/'+prefix.replace(/^\/+|\/+$/g,'')+'/';
if(prefix==='//')prefix='/';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};
const allowed=new Set(['index.html','studio/index.html','site-config.js','studio.js','studio.css','filament.css','process-atlas.css','collections.css','thought-chains.css','flow-study.png','ted-slime-reference.jpg','favicon.svg']);
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(!url.pathname.startsWith(prefix)){res.writeHead(404);res.end('Not found');return;}
  const relative=url.pathname.slice(prefix.length);
  if(!staticMode&&relative==='api/preview'){
    const response=await websitePreview(url.searchParams.get('url'));
    res.writeHead(response.status,{'Content-Type':'application/json'});res.end(await response.text());return;
  }
  if(!staticMode&&relative==='site-config.js'){
    res.writeHead(200,{'Content-Type':types['.js'],'Cache-Control':'no-store'});
    res.end('window.TRACE_CONFIG = {previewEndpoint: "api/preview"};');return;
  }
  const name=relative===''?'index.html':relative==='studio/'?'studio/index.html':relative;
  if(!allowed.has(name)||!fs.existsSync(path.join(directory,name))){res.writeHead(404);res.end('Not found');return;}
  res.writeHead(200,{'Content-Type':types[path.extname(name)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(path.join(directory,name)).pipe(res);
});
server.listen(port,'127.0.0.1',()=>console.log('TRACE '+(staticMode?'GitHub Pages':'local metadata')+' preview: http://127.0.0.1:'+server.address().port+prefix));

