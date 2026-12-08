import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../public/js/joy2-analytics-v49.js',import.meta.url),'utf8');
function fixture({choice='',catalog=true,config={ga4:'G-ABCDE123',metrica:'12345678'}}={}){
 const key='joy2-measurement-consent-v491-yandex';const data=new Map(choice?[[key,choice]]:[]),session=new Map(),tags=[],nodes=[],events={};let observer,top=1300;
 const store=m=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)});
 function el(tag){return {tag,style:{},children:[],handlers:{},setAttribute(){},append(...items){this.children.push(...items);},addEventListener(k,f){(this.handlers[k]??=[]).push(f)},click(){for(const f of this.handlers.click||[])f();},remove(){this.removed=true;}};}
 const section={hidden:false,getBoundingClientRect:()=>({width:600,height:800,top,bottom:top+800})};
 const document={currentScript:{dataset:config},documentElement:{lang:'ru',clientHeight:800},referrer:'',head:{append:x=>tags.push(x)},body:{append:x=>nodes.push(x)},querySelector:()=>null,getElementById:id=>catalog&&id==='catalog'?section:null,createElement:el,addEventListener(){}};
 const window={addEventListener:(k,f)=>events[k]=f,removeEventListener(){}};
 class IntersectionObserver{constructor(fn){this.fn=fn;observer=this;}observe(){}disconnect(){this.disconnected=true;}}
 vm.runInNewContext(source,{window,document,location:{pathname:'/',origin:'https://joyjoy.uz',search:'',reload(){}},localStorage:store(data),sessionStorage:store(session),URLSearchParams,URL,WeakSet,Date,IntersectionObserver});
 return {data,tags,nodes,key,window,enter(){top=400;observer?.fn();},leave(){top=1300;observer?.fn();},get banner(){return nodes.find(n=>n.className==='joy2-catalog-consent-v492');}};
}
let f=fixture();assert.ok(f.banner);assert.equal(f.banner.hidden,true);assert.equal(f.tags.length,0);f.enter();assert.equal(f.banner.hidden,false);assert.equal(f.tags.length,0);f.leave();assert.equal(f.banner.hidden,true);f.enter();f.banner.children[1].click();assert.equal(f.data.get(f.key),'yes');assert.equal(f.tags.length,2);assert.equal(f.banner.removed,true);
f=fixture();f.enter();f.banner.children[2].click();assert.equal(f.data.get(f.key),'no');assert.equal(f.tags.length,0);assert.equal(f.banner.removed,true);f.nodes[0].click();assert.equal(f.tags.length,2,'footer can still enable measurement');
f=fixture({choice:'no'});assert.equal(f.banner,undefined);assert.equal(f.tags.length,0);
f=fixture({choice:'yes'});assert.equal(f.banner,undefined);assert.equal(f.tags.length,2);
f=fixture({catalog:false});assert.equal(f.banner,undefined);assert.equal(f.tags.length,0);
f=fixture({config:{}});assert.equal(f.nodes.length,0);assert.equal(f.tags.length,0);
console.log('JOY2 V49.2 catalog visibility, explicit accept, dismissal, saved choices and footer control OK');
