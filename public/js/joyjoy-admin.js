import {calculateInvestment,investmentFields,validateProperty,propertyErrorMessage,validateInvestment} from './joyjoy-investment-model.js?v=259';
import {loadFx,lastFx} from './joyjoy-fx.js';
const root=document.querySelector('[data-joyjoy-admin]');
// JOY2_LOCAL_ADMIN_PREVIEW_V34
const JOY2_DEV_ADMIN = root?.dataset.joy2AdminLocal === 'true';
const JOY2_DEV_DATA = (()=>{if(!JOY2_DEV_ADMIN)return new Map();try{const raw=document.getElementById('joy2-dev-admin-seed')?.textContent||'[]';return new Map(JSON.parse(raw).map(p=>[p.slug,p]));}catch(e){console.error('Local admin seed:',e);return new Map();}})();
const JOY2_DEV_SAVED = (()=>{if(!JOY2_DEV_ADMIN)return new Map();try{return new Map(JSON.parse(sessionStorage.getItem('joy2-dev-admin-drafts-v34')||'[]'));}catch{return new Map();}})();

if(root){
 const form=root.querySelector('form'),status=root.querySelector('[data-save-status]'),list=root.querySelector('[data-property-list]'),listStatus=root.querySelector('[data-list-status]'),save=form.querySelector('[data-save-property]');
 let current=null,sha=null,isNew=false,dirty=false,busy=false,loadId=0;
 const field=k=>form.elements.namedItem(k);
 // JOY2_V55_ADDRESS_LIMIT: validate the complete displayed address in RU/UZ/EN.
 const addressLimit=45, addressLangs=['ru','uz','en'];
 const addressFallbacks=JSON.parse(document.getElementById('joy2-v55-address-fallbacks')?.textContent||'{}');
 const districtNames={'Новый Ташкент':{uz:'Yangi Toshkent',en:'New Tashkent'},'Яшнабадский район':{uz:'Yashnobod tumani',en:'Yashnabad district'},'Миробод / Минор':{uz:'Mirobod / Minor',en:'Mirobod / Minor'}};
 const addressInput=(lang,key)=>field((lang==='ru'?'':lang+'_')+key);
 const addressValue=(lang,key)=>String(addressInput(lang,key)?.value||'').trim();
 function addressCheck(lang){
  const baseDistrict=addressValue('ru','district'),baseAddress=addressValue('ru','address');
  const fallback=addressFallbacks[current?.slug||field('slug').value]?.[lang]||'';
  const district=lang==='ru'?baseDistrict:addressValue(lang,'district')||(fallback?(districtNames[baseDistrict]?.[lang]||baseDistrict):baseDistrict);
  const address=lang==='ru'?baseAddress:addressValue(lang,'address')||fallback||baseAddress;
  const value=[district,address].filter(Boolean).join(' · ');
  const count=Array.from(value).length;
  return {lang,count,ok:count<=addressLimit&&!/[\r\n\u2028\u2029]/u.test(value)};
 }
 const addressHints=new Map();
 for(const lang of addressLangs){
  const input=addressInput(lang,'address');if(!input)continue;
  const hint=document.createElement('small');hint.dataset.joy2AddressLimit=lang;hint.style.display='block';hint.style.marginTop='4px';
  input.after(hint);addressHints.set(lang,hint);
 }
 function refreshAddressLimits(){
  const results=addressLangs.map(addressCheck);
  for(const r of results){const hint=addressHints.get(r.lang);if(!hint)continue;
   hint.textContent='Район + адрес: '+r.count+' / '+addressLimit+' символов'+(r.ok?'':' — сократите до одной строки');
   hint.style.color=r.ok?'':'#a62e32';
  }
  return results;
 }
 function validateAddressBeforeSave(){
  const errors=refreshAddressLimits().filter(r=>!r.ok);if(!errors.length)return true;
  const input=addressInput(errors[0].lang,'address');
  for(let node=input;node&&node!==form;node=node.parentElement)if(node.tagName==='DETAILS')node.open=true;
  setStatus('Сохранение невозможно: район + адрес должны содержать не более '+addressLimit+' символов и не иметь переносов строк. Проверьте '+errors.map(r=>r.lang.toUpperCase()+' ('+r.count+'/'+addressLimit+')').join(', ')+'.',true);
  input?.focus();return false;
 }
 form.addEventListener('input',refreshAddressLimits);
 form.addEventListener('change',refreshAddressLimits);

 // JOY2_ADMIN_TENANCY_V13: UI fields are created once in the actual live admin form.
 const tenantSelectOptions=[['','Без статуса'],['leased','С арендаторами'],['preliminary','Предварительные условия аренды']];
 function ensureTenancyUI(){
  if(!form)return;
  if(!form.querySelector('[name="tenancyStatus"]')){
   const fs=document.createElement('fieldset');fs.dataset.joy2PropertyTenancy='';
   const legend=document.createElement('legend');legend.textContent='Арендный статус объекта';fs.append(legend);
   const label=document.createElement('label');label.className='jj-admin-wide';
   const title=document.createElement('span');title.textContent='Дополнительный флаг на карточке';
   const select=document.createElement('select');select.name='tenancyStatus';
   for(const [value,name] of tenantSelectOptions){const opt=document.createElement('option');opt.value=value;opt.textContent=name;select.append(opt);}
   label.append(title,select);fs.append(label);
   const target=form.querySelector('[data-investment-editor]')||form.querySelector('.jj-admin-model-preview');
   if(target)target.before(fs);else form.append(fs);
  }
  if(!form.querySelector('[data-joy2-investment-unit-tenancies]')){
   const fs=document.createElement('fieldset');fs.dataset.joy2InvestmentUnitTenancies='';fs.hidden=true;
   const legend=document.createElement('legend');legend.textContent='Арендный статус инвестиционных помещений';fs.append(legend);
   const content=document.createElement('div');content.dataset.joy2InvestmentUnitFields='';content.className='jj-admin-fields';fs.append(content);
   const target=form.querySelector('[data-investment-editor]')||form.querySelector('.jj-admin-model-preview');
   if(target)target.after(fs);else form.append(fs);
  }
 }
 ensureTenancyUI();
 function renderUnitTenancies(p){
  ensureTenancyUI();
  const section=form.querySelector('[data-joy2-investment-unit-tenancies]');
  const holder=form.querySelector('[data-joy2-investment-unit-fields]');
  if(!section||!holder)return;
  holder.replaceChildren();
  const rows=(Array.isArray(p.units)?p.units:[]).map((u,i)=>({u,i})).filter(({u})=>u.investment&&u.investment.published===true);
  section.hidden=rows.length===0;
  for(const {u,i} of rows){
   const label=document.createElement('label');const title=document.createElement('span');
   title.textContent=[u.block,u.number].filter(Boolean).join(' · ')||('Помещение '+(i+1));
   const select=document.createElement('select');select.dataset.unitTenancy=String(i);
   for(const [value,name] of tenantSelectOptions){const opt=document.createElement('option');opt.value=value;opt.textContent=name;select.append(opt);}
   select.value=u.tenancyStatus||'';label.append(title,select);holder.append(label);
  }
 }

 const nullable=k=>field(k).value.trim()===''?null:field(k).valueAsNumber;
 const lines=k=>field(k).value.split('\n').map(x=>x.trim()).filter(Boolean);
 const showInvestment=()=>{root.querySelector('[data-investment-editor]').hidden=true;};
 function setStatus(text,error=false){if(JOY2_DEV_ADMIN&&/Сохранено в GitHub/.test(text))text='Локально сохранено в этой вкладке. Cloudflare/GitHub не изменены.';status.textContent=text;status.dataset.error=String(error);}
 async function api(url,options){
   if(JOY2_DEV_ADMIN){
     const method=(options?.method||'GET').toUpperCase();
     const requestPath=new URL(url,location.href);
     if(requestPath.pathname==='/api/admin/properties'){
       if(method==='GET'&&requestPath.searchParams.has('slug')){const slug=requestPath.searchParams.get('slug');const data=JOY2_DEV_SAVED.get(slug)||JOY2_DEV_DATA.get(slug);if(!data)throw Error('Объект не найден в локальном режиме: '+slug);return {property:structuredClone(data),sha:'local-preview'};}
       if(method==='GET')return {items:[...new Map([...JOY2_DEV_DATA,...JOY2_DEV_SAVED]).values()].map(p=>({slug:p.slug,title:p.title}))};
       if(method==='POST'){const body=JSON.parse(options?.body||'{}');const p=structuredClone(body.property);JOY2_DEV_SAVED.set(p.slug,p);try{sessionStorage.setItem('joy2-dev-admin-drafts-v34',JSON.stringify([...JOY2_DEV_SAVED]));}catch{}return {sha:'local-preview',commit:'LOCALPREVIEW',unchanged:false};}
     }
     if(requestPath.pathname==='/api/admin/translate')throw Error('Перевод через Cloudflare временно отключён.');
     if(requestPath.pathname==='/api/admin/property-media')throw Error('Загрузка файлов через Cloudflare временно отключена. Используй ссылки на файлы в полях изображений.');
     if(requestPath.pathname==='/api/admin/logout')return {ok:true};
     throw Error('Cloudflare API отключён в локальном режиме: '+requestPath.pathname);
   }
   const res=await fetch(url,{credentials:'same-origin',...options});let body;try{body=await res.json();}catch{throw Error('API недоступен. В StackBlitz preview доступны страницы, но сохранение работает на Cloudflare Pages.');}if(!res.ok)throw Error(res.status===401?'Сессия истекла. Откройте /admin-login/ и войдите снова.':body.error||'Ошибка API');return body;}
 function read(){
  const p={...current,slug:field('slug').value.trim(),published:field('published').checked,showCatalog:true,insestproject:field('insestproject').checked};
  // JOY2_CONTACTS_TELEGRAM_V2: saved in the same property JSON.
  p.contacts={...(current?.contacts||{}),name:field('contactName').value.trim(),phone:field('contactPhone').value.trim(),telegram:field('contactTelegram').value.trim()};
  for(const key of ['title','city','district','address','description','type','status','sourceUrl'])p[key]=field(key).value.trim();
  if(!p.status)p.status=null; // V259: unspecified construction stage
  for(const key of ['area','priceUsd'])p[key]=nullable(key);
  for(const key of ['lat','lng'])p[key]=nullable(key);
  p.images=lines('images').slice(0,1);p.planImages=lines('planImages');p.features=lines('features');
  p.translations={};for(const lang of ['uz','en']){const row={};for(const key of ['title','city','district','address','description','features']){const value=field(lang+'_'+key).value.trim();if(value)row[key]=key==='features'?lines(lang+'_'+key):value;}if(Object.keys(row).length)p.translations[lang]=row;}
  p.investment={...(current.investment||{}),currency:'USD',published:field('modelPublished').checked};
  for(const key of investmentFields)p.investment[key]=nullable(key);
  delete p.investment.transactionCosts;delete p.investment.otherCosts; // JOY2_REMOVE_TRANSACTION_OTHER_V155
  for(const key of ['rentBasis','asOf','sourceNote','rentCurrency'])p.investment[key]=field(key).value.trim();
  for(const key of ['usdUzs','uzsDevaluation'])p.investment[key]=nullable(key);
  if(field('unitsJson'))p.units=JSON.parse(field('unitsJson').value||'[]');
  // Computed designation. An empty or invalid model never makes the object investment-grade.
  p.insestproject=Array.isArray(p.units)&&p.units.length?p.units.some(u=>u.published!==false&&u.investment?.published===true&&validateInvestment(u.investment).length===0&&String(u.investment.sourceNote||'').trim()&&String(u.investment.asOf||'').trim()):p.investment.published===true;
  if(Array.isArray(p.units)&&p.units.length)p.investment.published=false;
  return p;
 }
 function showValidationV259(p,errors){
  form.querySelectorAll('[data-joy259-invalid]').forEach(el=>{el.removeAttribute('data-joy259-invalid');el.removeAttribute('aria-invalid');});
  const marked=[];const mark=el=>{if(!el)return;el.setAttribute('data-joy259-invalid','');el.setAttribute('aria-invalid','true');for(let n=el.parentElement;n&&n!==form;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;marked.push(el);};
  const messages=[];
  for(const key of errors){if(key.startsWith('units.'))continue;const el=field(key.replace(/^investment\./,''));if(key==='coordinates'){mark(field('address'));continue;}if(key==='slug'&&el)el.closest('label')?.style.setProperty('display','block','important');mark(el);}
  if(errors.some(k=>k.startsWith('units.'))){for(const [i,unit] of (p.units||[]).entries()){const problems=validateProperty({...p,units:[unit]}).filter(k=>k.startsWith('units.'));if(!problems.length)continue;const card=form.querySelector('[data-joy2-unit="'+i+'"]');messages.push('Помещение №'+(i+1)+': '+propertyErrorMessage(problems));for(const key of problems){if(key==='units.area')mark(card?.querySelector('[data-joy259-field="area"]'));else if(key==='units.price')mark(card?.querySelector('[data-joy259-field="pricePerSqm"]'));else if(key==='units.investment.incomplete'){const model=unit.investment||{};for(const k of validateInvestment(model))mark(card?.querySelector('[data-joy259-field="'+k+'"]'));if(!String(model.sourceNote||'').trim())mark(card?.querySelector('[data-joy259-field="sourceNote"]'));if(!model.asOf)mark(card?.querySelector('[data-joy259-field="asOf"]'));if(!['assumption','asking','contract'].includes(model.rentBasis))mark(card?.querySelector('[data-joy259-field="rentBasis"]'));mark(card?.querySelector('.jj-unit-admin-model'));}else mark(card);}}}
  setStatus(propertyErrorMessage(errors)+(messages.length?' · '+messages.join(' · '):''),true);
  const first=marked.find(el=>el.getClientRects().length>0);(first||status).scrollIntoView({block:'center',behavior:'instant'});if(first?.matches('input,select,textarea'))first.focus({preventScroll:true});
 }
 form.addEventListener('input',e=>{e.target.removeAttribute?.('data-joy259-invalid');e.target.removeAttribute?.('aria-invalid');});
 function preview(){const r=calculateInvestment(read().investment);root.querySelector('[data-admin-model-status]').textContent=r.ok?'Предпросмотр по введённым параметрам':'Для расчёта заполните все числовые параметры. Цена и площадь — больше нуля; заполняемость 0–100%.';for(const el of root.querySelectorAll('[data-admin-result]')){const k=el.dataset.adminResult;el.textContent=!r.ok?'—':k==='paybackYears'?(r[k]===null?'Не окупается':r[k].toLocaleString('ru-RU',{maximumFractionDigits:1})+' лет'):['yieldPercent','irrPercent'].includes(k)?(r[k]===null?'—':r[k].toLocaleString('ru-RU',{maximumFractionDigits:2})+'%'):r[k].toLocaleString('ru-RU',{style:'currency',currency:'USD',maximumFractionDigits:0});}}
 function render(p,version,creating=false){
  form.reset();field('slug').dataset.manuallyEdited='false';current=p;sha=version;isNew=creating;
  // JOY2_CONTACTS_TELEGRAM_V2: legacy contact keys remain readable.
  field('contactName').value=p.contacts?.name||p.contactName||'';
  field('contactPhone').value=p.contacts?.phone||p.contactPhone||p.phone||'';
  field('contactTelegram').value=p.contacts?.telegram||p.telegramUrl||p.telegram||'';
  for(const key of ['slug','title','city','district','address','description','type','status','sourceUrl','area','priceUsd','lat','lng'])field(key).value=p[key]??'';
  field('slug').readOnly=!creating;field('slug').closest('label')?.style.removeProperty('display');field('published').checked=p.published!==false;field('insestproject').checked=p.insestproject===true;
  for(const k of ['images','features','planImages'])field(k).value=(k==='images'?(p[k]||[]).slice(0,1):(p[k]||[])).join('\n');
  for(const lang of ['uz','en'])for(const k of ['title','city','district','address','description','features']){const value=p.translations?.[lang]?.[k];field(lang+'_'+k).value=Array.isArray(value)?value.join('\n'):value??'';}
  if(field('unitsJson')){field('unitsJson').value=JSON.stringify(p.units||[]);window.dispatchEvent(new CustomEvent('joyjoy:units-loaded',{detail:{units:p.units||[]}}));}
  const m=p.investment||{};for(const k of investmentFields)field(k).value=m[k]??'';
  for(const k of ['rentBasis','asOf','sourceNote','rentCurrency'])field(k).value=m[k]??(k==='rentCurrency'?'USD':'');
  for(const k of ['usdUzs','uzsDevaluation'])field(k).value=m[k]??'';field('modelPublished').checked=m.published===true;showInvestment();const fx=lastFx();if(fx){field('usdUzs').value=fx.usdUzs;field('uzsDevaluation').value=fx.annualDevaluation;}
  root.querySelector('[data-editor-title]').textContent=p.title||'Новый объект';form.hidden=false;const deleteControl=root.querySelector('[data-delete-property]');if(deleteControl)deleteControl.hidden=creating;dirty=false;refreshAddressLimits();preview();refreshMedia();refreshPlanMedia();refreshPreview();
 }
 function discard(){return !dirty||window.confirm('Есть несохранённые правки. Перейти без сохранения?');}
 async function load(slug){if(busy||!discard())return;const id=++loadId;setStatus('Загружаем актуальную версию…');try{const data=await api('/api/admin/properties?slug='+encodeURIComponent(slug));if(id!==loadId)return;render(data.property,data.sha);setStatus('Загружено из GitHub. Изменения пока не сохранены.');list.querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',b.dataset.slug===slug?'true':'false'));}catch(e){setStatus(e.message,true);}}
 async function loadList(){try{const data=await api('/api/admin/properties');list.replaceChildren();for(const item of data.items){const b=document.createElement('button');b.type='button';b.textContent=item.title||item.slug;b.dataset.slug=item.slug;b.addEventListener('click',()=>load(item.slug));list.append(b);}listStatus.textContent=data.items.length+' объектов';return data.items.map(item=>item.slug);}catch(e){listStatus.textContent=e.message;return [];}}
 form.addEventListener('input',()=>{dirty=true;preview();});form.addEventListener('change',e=>{if(e.target===field('insestproject'))showInvestment();dirty=true;preview();});
 form.addEventListener('submit',async e=>{e.preventDefault();if(busy)return;if(!validateAddressBeforeSave())return;const p=read(),errors=validateProperty(p);if(errors.length){showValidationV259(p,errors);return;}busy=true;save.disabled=true;form.querySelectorAll('input,textarea,select').forEach(el=>el.disabled=true);setStatus('Сохраняем в GitHub…');try{const data=await api('/api/admin/properties',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({slug:p.slug,sha,create:isNew,property:p})});current=p;sha=data.sha;isNew=false;dirty=false;field('slug').readOnly=true;setStatus(JOY2_DEV_ADMIN?'Сохранено локально в этой вкладке. Cloudflare/GitHub не затронуты.':(data.unchanged?'Изменений нет.':('Сохранено в GitHub · '+data.commit.slice(0,7)+'. На сайте изменения появятся после успешной сборки и публикации Cloudflare Pages.')));await loadList();}catch(e){if(isNew)field('slug').closest('label')?.style.setProperty('display','block','important');setStatus(e.message,true);}finally{busy=false;save.disabled=false;form.querySelectorAll('input,textarea,select').forEach(el=>el.disabled=false);}});
 root.querySelector('[data-delete-property]').addEventListener('click',async()=>{
  if(busy||isNew||!current?.slug||!sha)return;
  const name=current.title||current.slug;
  if(!window.confirm('Вы уверены, что хотите удалить ВЕСЬ объект «'+name+'»?\n\nИз каталога исчезнут все его помещения, фотографии и инвестиционные модели. Исходные медиафайлы в репозитории не удаляются. Это действие нельзя отменить.\n\nНажмите «ОК» для подтверждения удаления.'))return;
  busy=true;save.disabled=true;root.querySelector('[data-delete-property]').disabled=true;
  setStatus('Удаляем объект из GitHub…');
  try{
   await api('/api/admin/properties',{method:'DELETE',headers:{'content-type':'application/json'},body:JSON.stringify({slug:current.slug,sha})});
   // Avoid redirecting away before the updated list is loaded.
   dirty=false;current=null;sha=null;isNew=false;form.hidden=true;
   setStatus('Объект удалён из GitHub. После деплоя он исчезнет с сайта.');
   const remaining=await loadList();busy=false;if(remaining.length)await load(remaining[0]);
  }catch(e){setStatus(e.message||'Ошибка удаления',true)}finally{busy=false;save.disabled=false;root.querySelector('[data-delete-property]').disabled=false;}
 });
 root.querySelector('[data-new-property]').addEventListener('click',()=>{if(busy||!discard())return;++loadId;render({slug:'',title:'',city:'',district:'',address:'',description:'',area:null,priceUsd:null,type:'office',status:'existing',images:[],features:[],units:[],published:false,showCatalog:true,insestproject:false,order:Date.now()},null,true);setStatus('Новый объект. Заполните данные и переводы. Публикация по умолчанию отключена.');dirty=true;field('title').focus();});
 root.querySelector('[data-admin-logout]')?.addEventListener('click',async()=>{if(busy||!discard())return;try{await api('/api/admin/logout',{method:'POST'});dirty=false;location.assign('/admin-login/');}catch(e){setStatus(e.message,true);}});
 window.addEventListener('beforeunload',e=>{if(dirty||busy){e.preventDefault();e.returnValue='';}});
 const applyFx=d=>{if(!d)return;for(const key of ['usdUzs','uzsDevaluation'])field(key).value=d[key];root.querySelector('[data-fx-status]').textContent='ЦБ Узбекистана: 1 USD = '+d.usdUzs.toLocaleString('ru-RU',{maximumFractionDigits:2})+' UZS · девальвация '+d.annualDevaluation.toFixed(2)+'% в год · '+(d.stale?'последние сохранённые данные':'актуальные данные')+' · '+(d.rateDate||'');preview();};
 const saved=lastFx();
 const initialFx=saved?{...saved,uzsDevaluation:saved.annualDevaluation}:null;

 // JOY2_SINGLE_ADMIN_V1: safe media, translation and preview tools.
 function refreshPreview(){
  const slug=field('slug').value.trim();const safe=/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
  const paths={ru:'/listing/'+encodeURIComponent(slug)+'/',uz:'/uz/listing/'+encodeURIComponent(slug)+'/',en:'/en/listing/'+encodeURIComponent(slug)+'/'};
  for(const language of ['ru','uz','en']){const a=root.querySelector('[data-joy-preview-'+language+']');a.href=safe?paths[language]:'/';a.setAttribute('aria-disabled',String(!safe));}
  const frame=root.querySelector('[data-joy-preview-frame]');if(safe&&!isNew)frame.src=paths.ru;else frame.removeAttribute('src');
 }
 function refreshMedia(){
  const gallery=root.querySelector('[data-joy-gallery]');gallery.replaceChildren();
  const urls=lines('images').slice(0,1);for(const [idx,url] of urls.entries()){
   const figure=document.createElement('figure'),img=document.createElement('img'),caption=document.createElement('figcaption'),remove=document.createElement('button');
   img.src=url;img.alt='Фото '+(idx+1);img.loading='lazy';caption.textContent=idx===0?'Главное фото':'Фото '+(idx+1);
   remove.type='button';remove.textContent='Убрать из карточки';remove.addEventListener('click',()=>{const arr=lines('images');arr.splice(idx,1);field('images').value=arr.join('\n');dirty=true;refreshMedia();});
   figure.append(img,caption,remove);gallery.append(figure);
  }
 }
 field('images').addEventListener('input',refreshMedia);
 function refreshPlanMedia(){
  const target=root.querySelector('[data-joy-plan-gallery]');if(!target)return;target.replaceChildren();
  for(const [idx,url] of lines('planImages').entries()){
   const figure=document.createElement('figure'),img=document.createElement('img'),caption=document.createElement('figcaption'),button=document.createElement('button');
   img.src=url;img.alt='Планировка '+(idx+1);img.loading='lazy';caption.textContent='Планировка '+(idx+1);
   button.type='button';button.textContent='Убрать планировку';button.addEventListener('click',()=>{const arr=lines('planImages');arr.splice(idx,1);field('planImages').value=arr.join('\n');dirty=true;refreshPlanMedia()});
   figure.append(img,caption,button);target.append(figure);
  }
 }
 field('planImages').addEventListener('input',refreshPlanMedia);

 const mediaInput=root.querySelector('[data-joy-images]');
 mediaInput.addEventListener('change',async()=>{if(JOY2_DEV_ADMIN){const state=root.querySelector('[data-media-status]');if(state)state.textContent='Cloudflare отключён. Для просмотра интерфейса используй существующие URL изображений.';mediaInput.value='';return;}
  const files=[...mediaInput.files];mediaInput.value='';if(!files.length)return;
  if(isNew||!current?.slug){setStatus('Сначала сохраните новый объект, затем загрузите фотографии.',true);return;}
  if(dirty){setStatus('Сначала сохраните изменения в объекте, затем загружайте изображения.',true);return;}
  const state=root.querySelector('[data-media-status]');mediaInput.disabled=true;
  try{for(const file of files){
   if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Поддерживаются JPG, PNG и WebP.');
   // JOY2_V246_UPLOAD: compress before upload, preserve full photo/plan proportions.
   const bitmap=await createImageBitmap(file),canvas=document.createElement('canvas');
   const mode=root.querySelector('[data-joy-upload-kind]')?.value||'photo';
   const limit=mode==='plan'?2000:1600;
   const ratio=Math.min(1,limit/Math.max(bitmap.width,bitmap.height));
   canvas.width=Math.max(1,Math.round(bitmap.width*ratio));
   canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
   const ctx=canvas.getContext('2d');if(!ctx){bitmap.close();throw Error('Canvas недоступен');}
   ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
   const dataUrl=canvas.toDataURL('image/jpeg',0.78);
   if(!dataUrl.startsWith('data:image/jpeg;base64,')||dataUrl.length>6200000)throw Error('Изображение слишком большое после сжатия: '+file.name);
   const savedPercent=file.size>0?Math.round(100*(1-(dataUrl.length*0.75)/file.size)):0;
   state.textContent='Загружаем '+file.name+'…'+(savedPercent>0?' Сжатие: −'+savedPercent+'%.':'');
   const result=await api('/api/admin/property-media',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({slug:current.slug,dataUrl})});
   const destination=mode==='plan'?'planImages':'images';const all=mode==='plan'?lines(destination):[];if(!all.includes(result.path))all.push(result.path);
   field(destination).value=all.join('\n');dirty=true;refreshMedia();refreshPlanMedia();
  }state.textContent='Фотографии загружены в Joy². Нажмите «Сохранить в GitHub», чтобы добавить их в карточку.';
  }catch(e){state.textContent=e.message||'Ошибка загрузки';}finally{mediaInput.disabled=false;}
 });
 for(const button of root.querySelectorAll('[data-joy-translate]'))button.addEventListener('click',async()=>{
  const lang=button.dataset.joyTranslate,keys=['title','city','district','address','description','features'];
  const pending=keys.filter(k=>!field(lang+'_'+k).value.trim()&&field(k).value.trim());
  const status=root.querySelector('[data-translate-status]');if(!pending.length){status.textContent='Все поля '+lang.toUpperCase()+' уже заполнены.';return;}
  const texts={};for(const key of pending)texts[key]=key==='features'?lines('features'):field(key).value.trim();
  button.disabled=true;status.textContent='Переводим '+lang.toUpperCase()+'…';
  try{const response=await api('/api/admin/translate',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({target:lang,texts})});
    let filled=0;for(const key of pending){const input=field(lang+'_'+key),value=response.translations?.[key];if(!input.value.trim()&&value){input.value=Array.isArray(value)?value.join('\n'):String(value);filled++;}}
    dirty=dirty||filled>0;refreshAddressLimits();status.textContent='Заполнено полей: '+filled+'. Проверьте перевод перед сохранением.';
  }catch(e){status.textContent=e.message||'Ошибка перевода';}finally{button.disabled=false;}
 });
 // Automatic slug generation only for new properties; never changes existing URLs.
 const slugify=value=>{const from='абвгдежзийклмнопрстуфхцчшщыэюяьъё',to=['a','b','v','g','d','e','zh','z','i','y','k','l','m','n','o','p','r','s','t','u','f','kh','ts','ch','sh','shch','y','e','yu','ya','','','yo'];return String(value||'').toLowerCase().split('').map(ch=>{const idx=from.indexOf(ch);return idx>=0?to[idx]:ch}).join('').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90)};
 field('title').addEventListener('input',()=>{if(!isNew||field('slug').dataset.manuallyEdited==='true')return;const s=slugify(field('title').value);field('slug').value=s;const wrap=field('slug').closest('label');if(wrap){if(!s)wrap.style.setProperty('display','block','important');else wrap.style.removeProperty('display');}dirty=true;refreshPreview();});
 field('slug').addEventListener('input',()=>{field('slug').dataset.manuallyEdited='true';refreshPreview();});

 const combined=root.querySelector('[data-joy256-translate]');
 combined?.addEventListener('click',async()=>{combined.disabled=true;try{for(const lang of ['uz','en']){const b=root.querySelector('[data-joy-translate="'+lang+'"]');if(!b)continue;b.click();while(b.disabled)await new Promise(resolve=>setTimeout(resolve,100));}}finally{combined.disabled=false;}});
 const slugs=await loadList();if(slugs.length)await load(slugs[0]);
 const latest=JOY2_DEV_ADMIN?null:await loadFx();if(latest){const fx={...latest,uzsDevaluation:latest.annualDevaluation};applyFx(fx);}else if(initialFx)applyFx(initialFx);else root.querySelector('[data-fx-status]').textContent='ЦБ недоступен. Последнего курса нет: для модели с арендой в UZS необходим официальный курс.';
}
