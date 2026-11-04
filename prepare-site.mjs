import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import './apply-scene.mjs';

const root=path.dirname(fileURLToPath(import.meta.url));
const dist=path.join(root,'dist');
const names=['index.html','site-config.js','studio.js','studio.css','filament.css','process-atlas.css','collections.css','thought-chains.css','flow-study.png','ted-slime-reference.jpg','favicon.svg'];
fs.mkdirSync(path.join(dist,'studio'),{recursive:true});
for(const name of names)fs.copyFileSync(path.join(root,name),path.join(dist,name));
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const studio=html.replace('<base href="./">','<base href="../">');
if(studio===html)throw Error('The relative base for the /studio/ entry is missing.');
fs.writeFileSync(path.join(dist,'studio','index.html'),studio);
fs.writeFileSync(path.join(dist,'.nojekyll'),'');
// Also keep the source-root edition directly publishable from a branch.
fs.mkdirSync(path.join(root,'studio'),{recursive:true});
fs.writeFileSync(path.join(root,'studio','index.html'),studio);
console.log('Built GitHub Pages assets in dist/. Root and /studio/ entries support repository subpaths.');

