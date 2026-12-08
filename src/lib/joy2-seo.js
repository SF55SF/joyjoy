// JOY2_V244_STAGE2: read-only JSON-LD for individual property pages.
const base='https://joyjoy.uz';
const absolute=(s)=>{if(typeof s!=='string'||!s.trim())return null;try{const u=new URL(s,base);return ['https:','http:'].includes(u.protocol)?u.href:null;}catch{return null;}};
const text=(s)=>String(s??'').trim();
export function propertySeo(listing,lang='ru'){
  const slug=text(listing.slug);if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))throw Error('Invalid property slug');
  const prefix=lang==='en'?'/en':lang==='uz'?'/uz':'';
  const url=base+prefix+'/listing/'+slug+'/';
  const image=Array.isArray(listing.images)?listing.images.map(absolute).find(Boolean):null;
  const location=[text(listing.district),text(listing.city), 'Uzbekistan'].filter(Boolean).join(', ');
  const place={ '@type':'Place',name:text(listing.title),address:{'@type':'PostalAddress',streetAddress:text(listing.address),addressLocality:text(listing.city),addressRegion:text(listing.district)||undefined,addressCountry:'UZ'},...((Number.isFinite(Number(listing.lat))&&Number.isFinite(Number(listing.lng))&&listing.lat!=null&&listing.lng!=null)?{geo:{'@type':'GeoCoordinates',latitude:Number(listing.lat),longitude:Number(listing.lng)}}:{})};
  const page={'@type':['WebPage','RealEstateListing'],'@id':url+'#webpage',url,name:text(listing.title)+' — Joy²',description:text(listing.description),inLanguage:lang,about:place,isPartOf:{'@id':base+'/#website'},...(image?{primaryImageOfPage:image}:{})};
  // JOY2 V260: public, factual property attributes only.
  const types={office:{ru:'Офис',uz:'Ofis',en:'Office'},retail:{ru:'Торговое помещение',uz:'Savdo maydoni',en:'Retail'},warehouse:{ru:'Склад',uz:'Ombor',en:'Warehouse'},land:{ru:'Земельный участок',uz:'Yer uchastkasi',en:'Land'}};
  const propertyType=types[listing.type]?.[lang]||listing.type;
  place.additionalProperty=[{'@type':'PropertyValue',name:'Property type',value:propertyType},...(Number.isFinite(listing.area)&&listing.area>0?[{'@type':'PropertyValue',name:'Area',value:listing.area,unitCode:'MTK'}]:[])];
  // JOY2_V50_SEO: one advertised unit can have a factual total price; never present a multi-unit asking price as the price of the whole building.
  const units=Array.isArray(listing.units)?listing.units.filter(u=>u&&u.published!==false):[];
  const positive=n=>typeof n==='number'&&Number.isFinite(n)&&n>0;
  const area=units.length===1?units[0].area:units.length===0?listing.area:null;
  place.additionalProperty=place.additionalProperty.filter(p=>p.name!=='Area');
  if(positive(area))place.additionalProperty.push({'@type':'PropertyValue',name:'Area',value:area,unitCode:'MTK'});
  const amount=units.length===1?(positive(units[0].area)&&positive(units[0].pricePerSqm)?units[0].area*units[0].pricePerSqm:null):units.length===0?listing.priceUsd:null;
  if(typeof amount==='number'&&Number.isFinite(amount)&&amount>0){page.mainEntity={'@type':'Offer',url,priceCurrency:'USD',price:amount,itemOffered:place};}
  const home={ru:'Главная',uz:'Bosh sahifa',en:'Home'}[lang]||'Home';
  const categories={office:{path:'offices',ru:'Офисы',uz:'Ofislar',en:'Offices'},retail:{path:'retail',ru:'Торговые помещения',uz:'Savdo maydonlari',en:'Retail'},warehouse:{path:'warehouses',ru:'Склады',uz:'Omborlar',en:'Warehouses'},land:{path:'land',ru:'Земельные участки',uz:'Yer uchastkalari',en:'Land'}};
  const category=categories[listing.type];
  const trail=[{name:home,item:base+prefix+'/'},...(category?[{name:category[lang]||category.en,item:base+prefix+'/'+category.path+'/'}]:[]),{name:text(listing.title),item:url}];
  const breadcrumb={'@type':'BreadcrumbList','@id':url+'#breadcrumb',itemListElement:trail.map((x,i)=>({'@type':'ListItem',position:i+1,...x}))};
  page.breadcrumb={'@id':breadcrumb['@id']};
  const normalize=v=>text(v).replace(/\s+/g,' ');
  const city=normalize(listing.city),name=normalize(listing.title);
  const title=[name,city&&!name.toLowerCase().includes(city.toLowerCase())?city:''].filter(Boolean).join(' · ')+' — Joy²';
  const raw=normalize(listing.description)||[name,city,propertyType].filter(Boolean).join(' · ');
  const cut=Array.from(raw);let description=raw;
  if(cut.length>170){const part=cut.slice(0,167).join('');const boundary=part.lastIndexOf(' ');description=(boundary>115?part.slice(0,boundary):part).trimEnd()+'…';}
  return {image,structuredData:[page,breadcrumb],location,title,description};
}
