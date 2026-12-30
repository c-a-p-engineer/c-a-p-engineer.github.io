import {readFile,writeFile,mkdir,access,copyFile,readdir} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
// Provenance: the final Hugo tree before the Astro migration (ff230d7f1222dc3db4b46165739cc1c00b9ad112).
const legacy=JSON.parse(await readFile('src/data/hugo-legacy.json','utf8'));
const dist=resolve('dist'), origin='https://c-a-p-engineer.github.io';
const routes=new Map();
for(const [slug,data] of Object.entries(legacy)) for(const old of data.paths) routes.set(old,'/'+slug+'/');
// Older links still embedded in the archived articles. These exact aliases retain the original topic.
for (const [old,target] of Object.entries({
  '/tech/docker-schemaspy/':'/docker-schemaspy/',
  '/blog/2021-05-01-electron-error-no-sandbox/':'/electron-error-no-sandbox/',
  '/blog/2021-05-04-electron-hello-world/':'/electron-hello-world/',
  '/blog/2021-05-06-electron-pack/':'/electron-pack/',
  '/blog/2021-04-11-docker-ubuntu-remote-desktop/':'/docker-ubuntu-remote-desktop/',
  '/blog/2021-03-17-phpunit-hook/':'/phpunit-hook/',
  '/blog/2021-02-22-phpunit-xsltproc/':'/phpunit-xsltproc/',
})) routes.set(old,target);
routes.set('/tech/','/articles/');routes.set('/archive/','/articles/');
routes.set('/page/1/','/articles/');routes.set('/tech/page/1/','/articles/');
const pages=await readdir(join(dist,'articles','page'));
for(const page of pages.filter(p=>/^\d+$/.test(p))){
  routes.set('/page/'+page+'/','/articles/page/'+page+'/');
  routes.set('/tech/page/'+page+'/','/articles/page/'+page+'/');
}
const htmlPath=(route)=>join(dist,decodeURIComponent(route),'index.html');
const esc=(s)=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
let written=0;
for(const [old,target] of routes){
  if(old===target)continue;
  if(!old.startsWith('/')||!target.startsWith('/')||old.includes('..')||target.includes('..')) throw Error('Invalid legacy path');
  await access(htmlPath(target));
  try {await access(htmlPath(old)); throw Error('Refusing to overwrite existing page: '+old);}catch(e){if(e.code!=='ENOENT')throw e;}
  const url=esc(new URL(target,origin).href), path=htmlPath(old);
  await mkdir(dirname(path),{recursive:true});
  // GitHub Pages does not support custom HTTP redirects. A zero-second refresh is Google's permanent client-side redirect equivalent.
  await writeFile(path,`<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>記事の移転先</title><meta http-equiv="refresh" content="0;url=${url}"><link rel="canonical" href="${url}"></head><body><p>ページが移転しました。<a href="${url}">新しいページへ</a></p></body></html>\n`);
  written++;
}
await copyFile(join(dist,'rss.xml'),join(dist,'index.xml'));
console.log('Restored legacy URL redirects:',written);
