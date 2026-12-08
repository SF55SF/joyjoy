import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {cleanTag,cleanEntry,attributionLines} from '../functions/joy2-attribution-v49.js';
assert.equal(cleanTag('google'), 'google');
assert.equal(cleanTag('офисы Ташкент'), 'офисы Ташкент');
for(const v of ['someone@example.com','+998 99 630 83 68','foo\nbar','https://bad.example/','x'.repeat(65)])assert.equal(cleanTag(v),'');
for(const v of ['//evil.example/','/admin/','/api/lead/','/?x=1','/listing/abc/?x=1'])assert.equal(cleanEntry(v),'');
assert.deepEqual(attributionLines({utm_source:'google',utm_medium:'cpc',utm_campaign:'office',entry:'/listing/test/',phone:'123',utm_term:'x@y.com'}),['utm_source: google','utm_medium: cpc','utm_campaign: office','Страница входа: /listing/test/']);
const code=fs.readFileSync(new URL('../public/js/joy2-analytics-v49.js',import.meta.url),'utf8');
function fake(config={},accepted=false){const listeners={},writes=[],tags=[],buttons=[],storage=new Map(accepted?[['joy2-measurement-consent-v49','yes']]:[]),session=new Map();const store=m=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>{m.set(k,v);writes.push(k);},removeItem:k=>m.delete(k)});const win={addEventListener:(k,f)=>listeners[k]=f};const document={currentScript:{dataset:config},documentElement:{lang:'ru'},head:{append:x=>tags.push(x)},body:{append:x=>buttons.push(x)},querySelector:()=>null,addEventListener:()=>{},createElement:()=>({style:{},setAttribute(){},addEventListener(k,f){this[k]=f;}})};vm.runInNewContext(code,{window:win,document,location:{pathname:'/listing/test/',search:'?utm_source=google&utm_term=a%40b.com&yclid=1234567890123456&private=secret',origin:'https://joyjoy.uz',reload(){}},localStorage:store(storage),sessionStorage:store(session),URLSearchParams,URL,WeakSet,Date});return {win,listeners,writes,tags,buttons};}
let f=fake();assert.equal(f.tags.length,0);assert.equal(f.buttons.length,0);assert.equal(f.writes.length,0);assert.equal(f.win.joy2LeadAttribution().utm_source,'google');assert.equal(f.win.joy2LeadAttribution().utm_term,undefined);
f=fake({ga4:'G-ABCDE123',ads:'AW-123456',label:'test-label'});assert.equal(f.tags.length,0);assert.equal(f.buttons.length,1);f.listeners['joy2:lead-result']({detail:{ok:true,slug:'test'}});assert.equal(f.win.dataLayer,undefined);f.buttons[0].click();assert.equal(f.tags.length,1);f.listeners['joy2:lead-result']({detail:{ok:true,slug:'test',phone:'private'}});const entries=f.win.dataLayer.map(x=>Array.from(x));assert.equal(entries.filter(x=>x[1]==='generate_lead').length,1);assert.equal(entries.filter(x=>x[1]==='conversion').length,1);assert.ok(!JSON.stringify(entries).includes('private'));
console.log('JOY2 V49: attribution validation, consent and conversion events OK');

f=fake({metrica:'12345678'},true);assert.equal(f.tags.length,0,'Google-only consent must not enable Yandex');assert.equal(f.buttons.length,1);
f.buttons[0].click();assert.equal(f.tags.length,1);assert.equal(f.tags[0].src,'https://mc.yandex.ru/metrika/tag.js');assert.equal(f.win.gtag,undefined);
f.listeners['joy2:lead-result']({detail:{ok:true,slug:'test',phone:'private'}});f.listeners['joy2:lead-result']({detail:{ok:false,slug:'test',code:'LEAD_CLIENT_NETWORK'}});
let ym=f.win.ym.a.map(x=>Array.from(x));assert.equal(ym.filter(x=>x[1]==='init').length,1);assert.equal(ym.find(x=>x[1]==='init')[2].webvisor,false);assert.equal(ym.filter(x=>x[1]==='hit').length,1);assert.match(ym.find(x=>x[1]==='hit')[2],/yclid=1234567890123456/);assert.ok(!JSON.stringify(ym).includes('secret'));assert.ok(!JSON.stringify(ym).includes('private'));assert.ok(!JSON.stringify(ym).includes('a%40b.com'));assert.equal(ym.filter(x=>x[2]==='generate_lead').length,1);assert.equal(ym.filter(x=>x[2]==='lead_error').length,1);assert.equal(ym.filter(x=>x[2]==='view_property').length,1);
f.buttons[0].click();f.listeners['joy2:lead-result']({detail:{ok:true,slug:'test'}});assert.equal(f.win.ym.a.length,ym.length);
f=fake({metrica:'12345678',ga4:'G-ABCDE123',ads:'AW-123456',label:'test-label'});f.buttons[0].click();assert.equal(f.tags.length,2);f.listeners['joy2:lead-result']({detail:{ok:true,slug:'test'}});assert.equal(f.win.ym.a.filter(x=>x[2]==='generate_lead').length,1);assert.equal(f.win.dataLayer.filter(x=>x[1]==='generate_lead').length,1);
f=fake({metrica:'invalid'});assert.equal(f.tags.length,0);assert.equal(f.buttons.length,0);
console.log('JOY2 V49.1: Yandex-only, combined consent, conversion and privacy checks OK');
