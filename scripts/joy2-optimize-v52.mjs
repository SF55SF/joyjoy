// JOY2_V52_IMAGE_OPTIMIZATION: optional Sharp already present in Astro's lockfile.
// Only marked catalog thumbnails; no original assets are changed. Fail open.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
const limit=8*1024*1024;
export function sourceKind(src){
 if(/^\/images\/[A-Za-z0-9_./-]+\.(?:jpe?g|png|webp)$/i.test(src)&&!src.split('/').includes('..'))return 'local';
 try{const u=new URL(src);if(u.protocol==='https:'&&u.hostname==='api.cmwp.uz'&&!u.port&&!u.username&&!u.password&&!u.search&&!u.hash&&/^\/storage\/projects\/previews\/[A-Za-z0-9_.-]+\.(?:jpe?g|png|webp)$/i.test(u.pathname))return 'remote';}catch{}
 return '';
}
const imageTag=/<img\b[^>]*\bdata-joy52-card-image(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?[^>]*>/gi;
const source=tag=>tag.match(/\bsrc\s*=\s*"([^"]+)"/i)?.[1]||'';
export function markedSources(html){return [...html.matchAll(imageTag)].map(m=>source(m[0])).filter(x=>sourceKind(x));}
export function rewrite(html,variants){return html.replace(imageTag,tag=>{const v=variants.get(source(tag));if(!v?.length||/\bsrcset\s*=/i.test(tag))return tag;const primary=v.at(-1);return tag.replace(/\bsrc\s*=\s*"[^"]+"/i,'src="'+primary.url+'" srcset="'+v.map(x=>x.url+' '+x.width+'w').join(', ')+'" sizes="(max-width: 999px) 80vw, 420px"');});}
async function readImage(root,src,budget){
 if(sourceKind(src)==='local'){const file=path.resolve(root,'.'+src);const stat=await fs.stat(file);if(!stat.isFile()||stat.size>limit)return null;return fs.readFile(file);}
 if(sourceKind(src)!=='remote'||budget.aborted)return null;
 const r=await fetch(src,{redirect:'error',signal:AbortSignal.any([budget,AbortSignal.timeout(6000)]),headers:{accept:'image/jpeg,image/png,image/webp'}});if(!r.ok||!/^image\/(?:jpeg|png|webp)(?:;|$)/i.test(r.headers.get('content-type')||'')||Number(r.headers.get('content-length')||0)>limit)return null;
 const reader=r.body?.getReader();if(!reader)return null;const chunks=[];let size=0;try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>limit){await reader.cancel();return null;}chunks.push(value);}}finally{reader.releaseLock();}return Buffer.concat(chunks);
}
async function walk(dir){const out=[];for(const d of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,d.name);if(d.isDirectory()&&!['admin','admin-login','_astro','images','videos'].includes(d.name))out.push(...await walk(p));else if(d.isFile()&&d.name.endsWith('.html'))out.push(p);}return out;}
export async function optimize(root='dist'){
 root=path.resolve(root);let sharp;try{sharp=(await import('sharp')).default;}catch{console.log('V52 image optimizer: optional Sharp unavailable; original images retained.');return;}
 const files=await walk(root),pages=await Promise.all(files.map(async p=>[p,await fs.readFile(p,'utf8')]));
 const sources=[...new Set(pages.flatMap(([,h])=>markedSources(h)))].slice(0,60),variants=new Map(),dir=path.join(root,'images','joy2-v52');
 await fs.mkdir(dir,{recursive:true});const budget=AbortSignal.timeout(22000);let cursor=0;
 async function task(){for(;;){const i=cursor++;if(i>=sources.length)return;const src=sources[i];try{const bytes=await readImage(root,src,budget);if(!bytes||bytes.length<12000)continue;const meta=await sharp(bytes,{limitInputPixels:24000000}).metadata();if(!meta.width||!meta.height||(meta.pages||1)>1)continue;const out=[];
   for(const width of [480,800]){const {data,info}=await sharp(bytes,{limitInputPixels:24000000}).rotate().resize({width,withoutEnlargement:true}).webp({quality:82}).toBuffer({resolveWithObject:true});if(data.length>=bytes.length||out.some(v=>v.width===info.width))continue;const hash=createHash('sha256').update(data).digest('hex').slice(0,24),name=hash+'.webp';await fs.writeFile(path.join(dir,name),data);out.push({url:'/images/joy2-v52/'+name,width:info.width});}if(out.length)variants.set(src,out.sort((a,b)=>a.width-b.width));
  }catch{/* unavailable remote or unsupported image: keep original URL */}}}
 await Promise.all(Array.from({length:4},task));
 for(const [file,html] of pages){const next=rewrite(html,variants);if(next!==html)await fs.writeFile(file,next);}
 console.log('V52 optimized catalog image sources:',variants.size,'of',sources.length,'; originals preserved on failure.');
}
if(process.argv[1]&&path.resolve(process.argv[1])===path.resolve(new URL(import.meta.url).pathname))await optimize();
