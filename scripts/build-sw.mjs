import {readdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
async function walk(dir,prefix=''){let out=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=prefix+e.name;out.push(...(e.isDirectory()?await walk(dir+'/'+e.name,p+'/'):[p]));}return out;}
const files=(await walk('dist')).filter(x=>x!=='sw.js').sort();const hash=createHash('sha256');for(const f of files)hash.update(await readFile('dist/'+f));
await writeFile('dist/sw.js',`const CACHE='civilpass-'+${JSON.stringify(hash.digest('hex').slice(0,16))};
const FILES=${JSON.stringify(['./',...files.filter(f=>f!=='index.html').map(f=>'./'+f)])};
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('civilpass-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;event.respondWith((async()=>{try{const cache=await caches.open(CACHE);if(event.request.mode==='navigate'){return await cache.match('./')||await fetch(event.request);}return await cache.match(event.request)||await fetch(event.request);}catch{return fetch(event.request);}})());});`);
