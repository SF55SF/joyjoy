// JOY2_V52_REGRESSION: source, media failure state, public agent tool and optimized output.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {sourceKind,markedSources,rewrite} from './joy2-optimize-v52.mjs';
const read=p=>fs.readFileSync(p,'utf8');
const video=read('public/js/joy2-home-video-v25.js');
const catalog=read('src/components/JoyCatalog.astro');
const refine=read('public/js/joy2-catalog-refine.js');
const hero=read('public/js/joy2-hero-investment-original-cards-v2.js');
const css=read('src/styles/investment.css');
assert.match(video,/JOY2_V52_MEDIA_SINGLE_FALLBACK/);
assert.match(video,/avc1\.64001f/);assert.doesNotMatch(video,/data-joy41-fallback-mp4/);
assert.doesNotMatch(video,/video\.src=choices\[index\]\.url;video\.load\(\)/);
const fn=video.match(/function fallback\(\)\{[\s\S]*?\n \}/)?.[0];assert.ok(fn);
const runFallback=new Function('sourceIndex','choices','video','selectSource','isVisible','play',fn+';return fallback()');
for(const code of [undefined,1,2,3,4]){let selected=0,played=0;const result=runFallback(0,[1,2],{error:code===undefined?null:{code}},()=>{selected++;return true;},()=>true,()=>played++);assert.equal(result,[3,4].includes(code));assert.equal(selected,[3,4].includes(code)?1:0);assert.equal(played,selected);}
assert.equal(runFallback(1,[1,2],{error:{code:4}},()=>{throw Error('third request');},()=>true,()=>{}),false);
assert.match(catalog,/joy2-hero-reserve-v52/);assert.match(video,/joy2:hero-ready-v52/);assert.match(hero,/joy2:hero-ready-v52/);assert.match(css,/JOY2_V52_PREPAINT_GEOMETRY/);
assert.match(css,/height:var\(--joy28-mobile-tail,max\(0px,calc\(100svh - 420px\)\)\)/);
assert.doesNotMatch(refine,/card\.setAttribute\('role','link'\)/);assert.match(refine,/card\.querySelector\('h3 a'\)/);assert.ok(catalog.includes('JSON.stringify(joy2UnifiedCardDataV1).replace(/</g,"\\\\u003c")'));
assert.match(read('src/layouts/BaseLayout.astro'),/joy2-agent-tools-v52\.js\?v=52/);
assert.equal(sourceKind('/images/joyjoy/p.jpg'),'local');assert.equal(sourceKind('/images/../private.jpg'),'');assert.equal(sourceKind('https://api.cmwp.uz/storage/projects/previews/a.jpg'),'remote');assert.equal(sourceKind('https://api.cmwp.uz.evil.example/storage/projects/previews/a.jpg'),'');assert.equal(sourceKind('https://api.cmwp.uz/storage/projects/previews/a.jpg?secret=x'),'');
const original='<img data-joy52-card-image="1" src="/images/joyjoy/p.jpg" width="800" height="560"><img src="/images/joyjoy/other.jpg">';
assert.deepEqual(markedSources(original),['/images/joyjoy/p.jpg']);const mapped=rewrite(original,new Map([['/images/joyjoy/p.jpg',[{url:'/images/joy2-v52/a.webp',width:480},{url:'/images/joy2-v52/b.webp',width:800}]]]));assert.match(mapped,/srcset="\/images\/joy2-v52\/a.webp 480w, \/images\/joy2-v52\/b.webp 800w"/);assert.match(mapped,/other\.jpg/);assert.equal(rewrite(original,new Map()),original);
const agent=read('public/js/joy2-agent-tools-v52.js');let registered,requests=0;const fixture={properties:[{slug:'daho',type:'retail',areaSqm:388,askingPriceUsd:1746000,languages:{ru:{title:'DAHO',city:'Ташкент',address:'Центр',url:'https://joyjoy.uz/listing/daho/'}},units:[{floor:'1',areaSqm:363,pricePerSqmUsd:7000,totalPriceUsd:2541000}]}]};
const ctx={document:{documentElement:{lang:'ru'},modelContext:{registerTool:t=>{registered=t;}}},location:{pathname:'/'},fetch:async(url,options)=>{assert.equal(url,'/data/properties.json');assert.equal(options.credentials,'omit');requests++;return {ok:true,json:async()=>fixture};}};vm.runInNewContext(agent,ctx);assert.ok(registered);assert.equal(registered.annotations.readOnlyHint,true);assert.equal(requests,0);const a=await registered.execute({type:'retail',min_area_sqm:300});assert.equal(a.total,1);assert.equal(a.properties[0].askingPriceUsd,null);assert.equal(a.properties[0].units[0].totalPriceUsd,2541000);assert.equal((await registered.execute({min_area_sqm:400})).total,0);assert.ok((await registered.execute({type:'unknown'})).error);assert.ok((await registered.execute({min_area_sqm:100,max_area_sqm:10})).error);assert.equal(requests,2);registered=undefined;vm.runInNewContext(agent,{...ctx,location:{pathname:'/admin/'}});assert.equal(registered,undefined);vm.runInNewContext(agent,{...ctx,document:{documentElement:{lang:'ru'}}});
for(const p of ['dist/index.html','dist/uz/index.html','dist/en/index.html']){const h=read(p);assert.match(h,/joy2-agent-tools-v52\.js\?v=52/);assert.match(h,/joy2-home-video-v25\.js\?v=52/);assert.match(h,/joy2-catalog-refine\.js\?v=52/);assert.doesNotMatch(h,/<article\b[^>]*\brole=["']link["']/i);}
console.log('JOY2 V52: one fallback, hero startup, native card links, safe JSON, public agent and thumbnail checks OK');

// JOY2_V52_1_AGENT_ARIA: the unavailable Telegram icon is decorative, not a link.
for(const p of ['dist/index.html','dist/uz/index.html','dist/en/index.html']){const h=read(p);for(const tag of h.match(/<span\b[^>]*class=["'][^"']*\bjj-telegram-unavailable\b[^"']*["'][^>]*>/gi)||[]){assert.doesNotMatch(tag,/\baria-label\s*=/i);assert.match(tag,/\baria-hidden=["']true["']/i);}}
console.log('JOY2 V52.1 inactive Telegram ARIA check OK');

// JOY2_V522_DESKTOP_PREPAINT regression: the existing V16 scale precedes header markup.
const v522Catalog=read('src/components/JoyCatalog.astro');
const v522Script=v522Catalog.match(/JOY2_V522_DESKTOP_PREPAINT[^\n]*\n\{!projects&&!category&&<script is:inline>\n([\s\S]*?)\n<\/script>\}/)?.[1];
assert.ok(v522Script,'desktop prepaint script missing');
assert.ok(v522Catalog.indexOf('JOY2_V522_DESKTOP_PREPAINT')<v522Catalog.indexOf('<header class:list='));
for(const [w,h] of [[1280,720],[1366,768],[1920,1080],[2560,1000],[1024,600],[390,844]]){
 const props=new Map(),attrs=new Set(),classes=new Set();
 const body={setAttribute:k=>attrs.add(k),classList:{add:k=>classes.add(k)},style:{setProperty:(k,v)=>props.set(k,v)}};
 const root={clientWidth:w,clientHeight:h};
 vm.runInNewContext(v522Script,{document:{body,documentElement:root},window:{innerWidth:w,innerHeight:h},matchMedia:()=>({matches:w>=1000})});
 if(w<1000){assert.equal(props.size,0);assert.equal(classes.size,0);continue;}
 const ratio=Number(props.get('--joy2-v233-ratio'));
 assert.equal(ratio,Math.max(.01,Math.floor(Math.min(w/1760,Math.max(w/1760*.75,h/850))*10000)/10000));
 assert.ok(attrs.has('data-joy2-desktop-fit-v16'));assert.ok(classes.has('joy2-v233-fit'));
 assert.ok(Math.abs(parseFloat(props.get('--joy27-film-height'))*ratio-h)<.01);
 assert.ok(Math.abs(parseFloat(props.get('--joy27-film-top'))*ratio-h/2)<.01);
 assert.ok(Math.abs(parseFloat(props.get('--joy522-initial-tail'))*ratio-h/2)<.01);
}
assert.match(read('src/styles/investment.css'),/JOY2_V522_DESKTOP_RESERVATION/);
assert.match(read('public/js/joy2-hero-investment-original-cards-v2.js'),/JOY2_V522_CENTER/);
for(const p of ['dist/index.html','dist/uz/index.html','dist/en/index.html'])assert.match(read(p),/joy2-hero-investment-original-cards-v2\.js\?v=52\.2/);
console.log('JOY2 V52.2 desktop prepaint scale and geometry OK');
