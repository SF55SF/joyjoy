// JOY2 V262: notify only after the matching production deployment is visible.
import {execFileSync} from 'node:child_process';
const origin='https://joyjoy.uz', key='b78a10690bb542f3a5ab6f40f3dc753a', sha=process.env.GITHUB_SHA;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const get=async path=>{const r=await fetch(new URL(path,origin),{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(path+' HTTP '+r.status);return r.text();};
if(!/^[a-f0-9]{40}$/.test(sha||''))throw Error('Missing GITHUB_SHA');
let ready=false;
for(let i=0;i<60;i++){
  try{ready=(await get('/joy2-indexnow-release.txt?v='+sha+'&attempt='+i)).trim()===sha && (await get('/'+key+'.txt?v='+sha)).trim()===key;}catch(e){console.log('Deployment check:',e.message);}
  if(ready)break;
  await sleep(10000);
}
if(!ready)throw Error('Production deployment not verified; no URLs submitted. Run workflow again after deployment.');
const locations=xml=>[...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map(m=>m[1].trim().replace(/&amp;/g,'&'));
const allowed=u=>u.origin===origin&&!u.search&&!u.hash&&/^\/(?:(?:en|uz)\/)?(?:listing\/[a-z0-9-]+\/|(?:offices|retail|warehouses|land|investment)\/)?$/.test(u.pathname);
const urls=new Set();
const index=await get('/sitemap-index.xml?v='+sha);
for(const loc of locations(index)){
 const u=new URL(loc);if(u.origin!==origin||!/^\/sitemap-\d+\.xml$/.test(u.pathname))continue;
 for(const link of locations(await get(u.pathname+'?v='+sha))){const page=new URL(link);if(allowed(page))urls.add(page.href);}
}
// Also notify URLs removed or unpublished in this push (404 is intentional).
const before=process.env.JOY2_BEFORE||'';
if(/^[a-f0-9]{40}$/.test(before)&&!/^0+$/.test(before)){
 const changed=execFileSync('git',['diff','--name-only',before,sha,'--','src/content/properties'],{encoding:'utf8'});
 for(const line of changed.split(/\r?\n/)){const m=line.match(/^src\/content\/properties\/([a-z0-9-]+)\.json$/);if(m)for(const p of ['/','/en/','/uz/'])urls.add(origin+p+'listing/'+m[1]+'/');}
}
if(!urls.size)throw Error('No public URLs discovered in sitemap');
// Check the release again immediately before submission.
if((await get('/joy2-indexnow-release.txt?v='+sha+'&final=1')).trim()!==sha)throw Error('Deployment changed; no URLs submitted');
const list=[...urls];
for(let i=0;i<list.length;i+=10000){
 const res=await fetch('https://api.indexnow.org/indexnow',{method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host:'joyjoy.uz',key,keyLocation:origin+'/'+key+'.txt',urlList:list.slice(i,i+10000)}),signal:AbortSignal.timeout(30000)});
 if(![200,202].includes(res.status))throw Error('IndexNow HTTP '+res.status+' '+(await res.text()).slice(0,500));
 console.log('IndexNow accepted:',res.status,Math.min(10000,list.length-i),'URLs');
}
