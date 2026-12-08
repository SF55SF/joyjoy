/* JOY2_V52_AGENT_TOOLS: optional, read-only public catalog access. */
(()=>{
 const context=document.modelContext;
 if(typeof context?.registerTool!=='function'||/^\/(?:admin(?:-login)?|api)(?:\/|$)/.test(location.pathname))return;
 const lang=['ru','uz','en'].includes(document.documentElement.lang)?document.documentElement.lang:'ru';
 const types=['office','retail','warehouse','land'];
 const positive=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
 const tool={name:'search_joy2_properties',description:'Find published commercial properties for sale in Uzbekistan. Returns public listing links, areas and advertised prices; availability and prices require confirmation. This tool does not send enquiries or change the site.',inputSchema:{type:'object',properties:{query:{type:'string',maxLength:120,description:'Property name, city or address'},type:{type:'string',enum:types},min_area_sqm:{type:'number',minimum:0},max_area_sqm:{type:'number',minimum:0},slug:{type:'string',maxLength:100,description:'Exact listing identifier, if known'}},additionalProperties:false},annotations:{readOnlyHint:true},async execute(input={},options={}){
  if(!input||typeof input!=='object'||Array.isArray(input)||Object.keys(input).some(k=>!['query','type','min_area_sqm','max_area_sqm','slug'].includes(k)))return {error:'Invalid search parameters'};
  const {query='',type,slug,min_area_sqm:min,max_area_sqm:max}=input;
  if(typeof query!=='string'||query.length>120||(type!==undefined&&!types.includes(type))||(slug!==undefined&&(typeof slug!=='string'||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||slug.length>100))||(min!==undefined&&!positive(min))||(max!==undefined&&!positive(max))||(min!==undefined&&max!==undefined&&min>max))return {error:'Invalid search parameters'};
  try{
   const response=await fetch('/data/properties.json',{credentials:'omit',signal:options.signal});if(!response.ok)throw Error('Catalog unavailable');
   const catalog=await response.json();if(!Array.isArray(catalog.properties))throw Error('Invalid catalog');
   const q=query.trim().toLowerCase();const inRange=a=>positive(a)&&(min===undefined||a>=min)&&(max===undefined||a<=max);
   const rows=[];for(const p of catalog.properties){const l=p.languages?.[lang];if(!l||!types.includes(p.type)||slug&&p.slug!==slug||type&&p.type!==type)continue;
    if(q&&![l.title,l.city,l.district,l.address,p.slug].join(' ').toLowerCase().includes(q))continue;
    const units=Array.isArray(p.units)?p.units:[];const matching=units.filter(u=>inRange(u.areaSqm));
    if((min!==undefined||max!==undefined)&&!(units.length?matching.length:inRange(p.areaSqm)))continue;
    rows.push({slug:p.slug,title:l.title,type:p.type,city:l.city,address:l.address,url:l.url,areaSqm:units.length?null:p.areaSqm,askingPriceUsd:units.length?null:p.askingPriceUsd,units:matching.map(u=>({floor:u.floor,areaSqm:u.areaSqm,pricePerSqmUsd:u.pricePerSqmUsd,totalPriceUsd:u.totalPriceUsd}))});
   }
   return {currency:'USD',notice:'Prices and availability require confirmation. Null means not applicable or on request.',total:rows.length,properties:rows.slice(0,30)};
  }catch(error){if(options.signal?.aborted)throw error;return {error:'Public catalog temporarily unavailable'};}
 }};
 try{Promise.resolve(context.registerTool(tool)).catch(()=>{});}catch{}
})();
