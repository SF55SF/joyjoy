/* JOY2_V50_SEO: verify generated HTML, sitemap and reciprocal language links. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {propertySeo} from '../src/lib/joy2-seo.js';
const origin='https://joyjoy.uz';
const read=p=>fs.readFileSync(p,'utf8');
const decode=s=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
function attrs(tag){return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map(m=>[m[1].toLowerCase(),decode(m[2]??m[3]??m[4])]));}
function htmlPath(url){const u=new URL(url);assert.equal(u.origin,origin);assert.equal(u.search,'');assert.equal(u.hash,'');return path.join('dist',u.pathname.replace(/^\//,''),'index.html');}
function locations(xml){return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>decode(m[1].trim()));}
const index=locations(read('dist/sitemap-index.xml'));assert.ok(index.length,'empty sitemap index');
const urls=new Set();for(const link of index){const u=new URL(link);assert.equal(u.origin,origin);for(const url of locations(read(path.join('dist',u.pathname.replace(/^\//,'')))))urls.add(url);}
assert.ok(urls.size>0,'empty sitemap');
const forbidden=/^\/(?:admin(?:-login)?|api)(?:\/|$)|^\/(?:en\/|uz\/)?projects(?:\/|$)/;
for(const url of urls){
 const u=new URL(url);assert.ok(!forbidden.test(u.pathname),'non-public sitemap URL '+url);
 const file=htmlPath(url);assert.ok(fs.existsSync(file),'missing sitemap target '+url);
 const html=read(file),head=html.split(/<\/head\s*>/i)[0];
 const links=[...head.matchAll(/<link\b[^>]*>/gi)].map(m=>attrs(m[0]));
 const metas=[...head.matchAll(/<meta\b[^>]*>/gi)].map(m=>attrs(m[0]));
 const canon=links.filter(x=>x.rel==='canonical');assert.equal(canon.length,1,'canonical count '+url);assert.equal(canon[0].href,url,'canonical mismatch '+url);
 assert.ok(!metas.some(x=>x.name==='robots'&&/\bnoindex\b/i.test(x.content||'')),'noindex in sitemap '+url);
 assert.ok(metas.some(x=>x.name==='description'&&x.content?.trim()),'missing description '+url);
 const alternates=links.filter(x=>x.rel==='alternate'&&x.hreflang);
 const suffix=u.pathname.replace(/^\/(?:en|uz)\//,'/');
 for(const lang of ['ru','uz','en','x-default']){const expected=origin+(['en','uz'].includes(lang)?'/'+lang:'')+suffix;const found=alternates.filter(x=>x.hreflang===lang);assert.equal(found.length,1,'hreflang count '+lang+' '+url);assert.equal(found[0].href,expected,'hreflang mismatch '+url);assert.ok(urls.has(expected),'alternate missing from sitemap '+expected);}
 const graph=[...head.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(m=>attrs(m[1]).type==='application/ld+json').map(m=>JSON.parse(m[2]));
 assert.ok(graph.length,'missing JSON-LD '+url);
 if(/\/listing\//.test(u.pathname)){const nodes=graph.flatMap(g=>g['@graph']||[g]);assert.ok(nodes.some(n=>n['@type']==='BreadcrumbList'&&n.itemListElement?.length>=2),'missing breadcrumb '+url);}
}
for(const prefix of ['','en/','uz/']){const file='dist/'+prefix+'projects/index.html';if(fs.existsSync(file)){const head=read(file).split(/<\/head\s*>/i)[0];assert.ok([...head.matchAll(/<meta\b[^>]*>/gi)].map(m=>attrs(m[0])).some(x=>x.name==='robots'&&/noindex/.test(x.content||'')),'redirect indexable '+file);}}
const sample={slug:'test-office',title:'Test',description:'Office space',city:'Tashkent',type:'office',area:100,priceUsd:50000,images:[]};
assert.equal(propertySeo(sample,'en').structuredData[0].mainEntity.price,50000);
assert.equal(propertySeo({...sample,units:[{area:40,pricePerSqm:1000,published:true}]},'en').structuredData[0].mainEntity.price,40000);
assert.equal(propertySeo({...sample,units:[{area:40,pricePerSqm:0}]},'en').structuredData[0].mainEntity,undefined);
assert.equal(propertySeo({...sample,units:[{area:40,pricePerSqm:1000},{area:60,pricePerSqm:1100}]},'en').structuredData[0].mainEntity,undefined);
console.log('JOY2 V50 SEO OK: '+urls.size+' sitemap URLs; canonical, hreflang, JSON-LD and price tests passed');
