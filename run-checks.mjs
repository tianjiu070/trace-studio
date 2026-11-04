import {spawnSync} from 'node:child_process';
const checks=['prepare-site.mjs','validate-filaments.mjs','validate-atlas.mjs','validate-collections.mjs','validate-thought-chains.mjs','validate-pages.mjs'];
for(const file of checks){
  const result=spawnSync(process.execPath,[file],{cwd:new URL('.',import.meta.url),stdio:'inherit'});
  if(result.error)throw result.error;
  if(result.status!==0)process.exit(result.status||1);
}
console.log('All TRACE GitHub Pages checks passed.');

