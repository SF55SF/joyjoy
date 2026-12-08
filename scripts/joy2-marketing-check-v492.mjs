import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../public/js/joy2-analytics-v49.js',import.meta.url),'utf8');
function fixture({choice='',catalog=true,privacy=false,config={ga4:'G-ABCDE123',metrica:'12345678'}}={}){
 const key='joy2-measurement-consent-v491-yandex';const data=new Map(choice?[[key,choice]]:[]),session=new Map(),tags=[],nodes=[],events={};let observer,top=1300;
 const store=m=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)});
 function el(tag){return {tag,style:{setProperty(k,v){this[k]=v;}},children:[],handlers:{},setAttribute(){},append(...items){this.children.push(...items);},addEventListener(k,f){(this.handlers[k]??=[]).push(f)},click(){for(const f of this.handlers.click||[])f();},remove(){this.removed=true;}};}
 const section={hidden:false,getBoundingClientRect:()=>({width:600,height:800,top,bottom:top+800,right:750})};const privacyHost=el('p');
 const document={currentScript:{dataset:config},documentElement:{lang:'ru',clientHeight:800,clientWidth:800},referrer:'',head:{append:x=>tags.push(x)},body:{append:x=>nodes.push(x)},querySelector:selector=>privacy&&selector==='footer .joy2-lead-privacy > p'?privacyHost:null,getElementById:id=>catalog&&id==='catalog'?section:null,createElement:el,addEventListener(){}};
 const window={addEventListener:(k,f)=>events[k]=f,removeEventListener(){}};
 class IntersectionObserver{constructor(fn){this.fn=fn;observer=this;}observe(){}disconnect(){this.disconnected=true;}}
 vm.runInNewContext(source,{window,document,location:{pathname:'/',origin:'https://joyjoy.uz',search:'',reload(){}},localStorage:store(data),sessionStorage:store(session),URLSearchParams,URL,WeakSet,Date,IntersectionObserver});
 return {data,tags,nodes,key,window,privacyHost,enter(){top=400;observer?.fn();},leave(){top=1300;observer?.fn();},get banner(){return nodes.find(n=>n.className==='joy2-catalog-consent-v492');}};
}
let f=fixture();assert.ok(f.banner);assert.equal(f.banner.hidden,true);assert.equal(f.tags.length,0);f.enter();assert.equal(f.banner.hidden,false);assert.equal(f.tags.length,0);f.leave();assert.equal(f.banner.hidden,true);f.enter();f.banner.children[1].click();assert.equal(f.data.get(f.key),'yes');assert.equal(f.tags.length,2);assert.equal(f.banner.removed,true);
f=fixture();f.enter();f.banner.children[2].click();assert.equal(f.data.get(f.key),'no');assert.equal(f.tags.length,0);assert.equal(f.banner.removed,true);f.nodes[0].click();assert.equal(f.tags.length,2,'footer can still enable measurement');
f=fixture({choice:'no'});assert.equal(f.banner,undefined);assert.equal(f.tags.length,0);
f=fixture({choice:'yes'});assert.equal(f.banner,undefined);assert.equal(f.tags.length,2);
f=fixture({catalog:false});assert.equal(f.banner,undefined);assert.equal(f.tags.length,0);
f=fixture({config:{}});assert.equal(f.nodes.length,0);assert.equal(f.tags.length,0);
console.log('JOY2 V49.2 catalog visibility, explicit accept, dismissal, saved choices and footer control OK');

// JOY2_V49_3_RIGHT_CONSENT
f=fixture({privacy:true});assert.equal(f.privacyHost.children.length,1);assert.equal(f.nodes.length,1,'no standalone consent control in the footer or body');f.enter();assert.match(f.banner.style.cssText,/right:var\(--joy493-right/);assert.equal(f.banner.style['--joy493-right'],'50.00px');assert.match(f.banner.children[1].style.cssText,/order:0/);assert.match(f.banner.children[0].style.cssText,/order:1/);assert.match(f.banner.children[2].style.cssText,/order:2/);assert.equal(f.banner.children[0].children.length,1);f.banner.children[1].click();assert.equal(f.tags.length,2);console.log('JOY2 V49.3 RIGHT CONSENT AND FOOTER CHECK OK');
