// JOY2 V260: explicitly allowlisted public data only.
import { listings } from '../data/listings';
import { localizeListing } from '../data/listing-translations';
const origin='https://joyjoy.uz';
const langs=['ru','uz','en'] as const;
const positive=(n:unknown):number|null=>typeof n==='number'&&Number.isFinite(n)&&n>0?n:null;
const urlFor=(slug:string,lang:string)=>origin+(lang==='ru'?'':'/'+lang)+'/listing/'+slug+'/';
const clean=(v:unknown)=>String(v??'').replace(/[\r\n]+/g,' ').trim();
export function publicCatalog(){
 return listings.map(p=>({
  slug:p.slug,type:p.type,status:p.status,country:'UZ',areaSqm:p.area,askingPriceUsd:positive(p.priceUsd),
  languages:Object.fromEntries(langs.map(lang=>{const l=localizeListing(p,lang);return [lang,{url:urlFor(p.slug,lang),title:l.title,city:l.city,district:l.district,address:l.address,description:l.description,features:l.features}];})),
  units:(p.units||[]).filter(u=>u.published!==false).map(u=>{const rate=positive(u.pricePerSqm),area=positive(u.area);return {floor:clean(u.floor),areaSqm:area,pricePerSqmUsd:rate,totalPriceUsd:area!==null&&rate!==null?area*rate:null};})
 }));
}
export function catalogText(full=false){
 const lines=['# Joy² (JoyJoy)','', '> Commercial real estate for sale in Uzbekistan. Russian, Uzbek and English listings. Prices and availability must be confirmed with the broker. Null prices mean on request.','', '## Main pages','- [Russian](https://joyjoy.uz/)','- [Uzbek](https://joyjoy.uz/uz/)','- [English](https://joyjoy.uz/en/)','- [Public JSON catalog](https://joyjoy.uz/data/properties.json)','- [Full text catalog](https://joyjoy.uz/llms-full.txt)','', '- [Catalog analytics](https://joyjoy.uz/analytics/)','- [Catalog analytics EN](https://joyjoy.uz/en/analytics/)','- [Catalog analytics UZ](https://joyjoy.uz/uz/analytics/)','', '- [Property guides](https://joyjoy.uz/guides/)','- [Property guides EN](https://joyjoy.uz/en/guides/)','- [Property guides UZ](https://joyjoy.uz/uz/guides/)','', '## Published properties'];
 for(const p of publicCatalog()){
  for(const lang of langs){const l=p.languages[lang];lines.push('- ['+clean(l.title)+']('+l.url+') — '+lang+'; '+clean(l.city)+'; '+p.type+'; '+p.areaSqm+' m²');if(full){lines.push('  Address: '+clean(l.address),'  Description: '+clean(l.description),'  Asking price (USD): '+(p.askingPriceUsd??'on request'),'  Units: '+(p.units.length?p.units.map(u=>[u.floor,u.areaSqm+' m²',u.pricePerSqmUsd===null?'price on request':u.pricePerSqmUsd+' USD/m²'].filter(Boolean).join(', ')).join('; '):'not listed'));}}
 }
 return lines.join('\n')+'\n';
}
