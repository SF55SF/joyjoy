// JOY2_V57_UNITS: sale totals are entered once; legacy pricePerSqm remains exact.
import {validateInvestment,calculatePropertyInvestment} from './joyjoy-investment-model.js?v=259';
import {loadFx,lastFx} from './joyjoy-fx.js';
const root=document.querySelector('[data-joyjoy-admin]');
if(root){
 const form=root.querySelector('form'),holder=root.querySelector('[data-units-list]'),json=form.elements.namedItem('unitsJson');
 let units=[],fx=lastFx(),version=0,city='',legacyPriceNotice='';
 const f=k=>form.elements.namedItem(k),uid=()=> 'unit-'+(globalThis.crypto?.randomUUID?.().slice(0,12)||Math.random().toString(36).slice(2,14));
 const total=u=>Number.isFinite(u.priceUsd)&&u.priceUsd>0?u.priceUsd:Number(u.area)*Number(u.pricePerSqm)||0;
 const fresh=()=>({id:uid(),block:'',floor:'',number:'',area:0,priceUsd:null,pricePerSqm:0,capex:0,published:true,images:[],investment:null,tenancyStatus:''});
 const date=()=>new Date().toISOString().slice(0,10);
 const initial=u=>({published:true,currency:'USD',rentCurrency:'USD',purchasePrice:total(u),fitOutCosts:0,capex:Number(u.capex)||0,lettableArea:Number(u.area)||0,monthlyRent:0,mezzanineArea:0,mezzanineRent:0,occupancy:100,annualExpenses:0,holdYears:8,exitCapRate:12,annualRentGrowth:0,rentBasis:'assumption',asOf:date(),sourceNote:'Расчётное допущение',...(fx?{usdUzs:fx.usdUzs,uzsDevaluation:fx.annualDevaluation}:{})});
 const complete=u=>u.published!==false&&u.investment?.published===true&&!validateInvestment(u.investment).length;
 const el=(tag,value,cls)=>{const n=document.createElement(tag);if(value!=null)n.textContent=value;if(cls)n.className=cls;return n;};
 const money=v=>v>0?'$'+Math.round(v).toLocaleString('en-US'):'—';
 function sync(){
  for(const u of units){const m=u.investment;if(m?.published){m.sourceNote=m.sourceNote||'Расчётное допущение';m.rentBasis=m.rentBasis||'assumption';m.asOf=m.asOf||date();}}
  json.value=JSON.stringify(units);const shown=units.filter(u=>u.published!==false),all=shown.length?shown:units;
  f('area').value=all.reduce((s,u)=>s+(Number(u.area)||0),0)||'';
  f('priceUsd').value=all.length&&all.every(u=>total(u)>0)?all.reduce((s,u)=>s+total(u),0):'';
  f('insestproject').checked=units.some(complete);json.dispatchEvent(new Event('input',{bubbles:true}));
 }
 function control(parent,label,obj,key,type='text',options=null,cb=null){const wrap=el('label'),n=el(options?'select':'input');wrap.append(el('span',label));if(options){for(const [value,title] of options){const o=el('option',title);o.value=value;n.append(o);}}else {n.type=type;if(type==='number'){n.min='0';n.step='any';}}
  n.dataset.joy259Field=key;n.value=obj[key]??'';if(key==='priceUsd'&&!obj[key])n.value='';n.addEventListener(options?'change':'input',()=>{const old=obj[key];obj[key]=type==='number'?(n.value===''?(key==='priceUsd'?null:0):key==='priceUsd'&&Number(n.value)===0?null:Number(n.value)):n.value;cb?.(old,n);sync();});wrap.append(n);parent.append(wrap);return n;}
 function draw(){holder.replaceChildren();if(legacyPriceNotice)holder.append(el('p',legacyPriceNotice,'joy57-rate'));units.forEach((u,i)=>{
  const card=el('section',null,'jj-unit-admin-card');card.dataset.joy2Unit=String(i);const head=el('div',null,'joy57-unit-head');head.append(el('h3','Помещение '+(i+1)));card.append(head);const grid=el('div',null,'jj-admin-fields');card.append(grid);
  let purchase=null,lettable=null,preview=null,fxNote=null;
  const hint=el('p','','joy57-rate');const update=()=>{hint.textContent='Цена за м²: '+money(u.pricePerSqm);if(preview){const r=calculatePropertyInvestment(u.investment,u.area,f('city').value||city);preview.textContent=r.ok?'Доходность: '+(r.irrPercent==null?'—':r.irrPercent.toFixed(1)+'%')+' · Прибыль: '+(Number.isFinite(r.netProfit)?'$'+Math.round(r.netProfit).toLocaleString('en-US'):'—'):'Заполните параметры расчёта';}if(fxNote)fxNote.textContent='Курс ЦБ: '+(u.investment.usdUzs??'—')+' UZS/USD · Девальвация: '+(Number.isFinite(u.investment.uzsDevaluation)?u.investment.uzsDevaluation.toFixed(2)+'%':'—')+' · Налоги: имущество 1,5%, прибыль 15%';};
  const changed=(old,key)=>{const oldArea=key==='area'?Number(old):Number(u.area);const m=u.investment;u.pricePerSqm=u.area>0&&u.priceUsd!=null?u.priceUsd/u.area:0;if(m){if(key==='priceUsd'){m.purchasePrice=Number(u.priceUsd)||0;if(purchase)purchase.value=m.purchasePrice;}if(key==='area'&&Number(m.lettableArea)===oldArea){m.lettableArea=u.area;if(lettable)lettable.value=m.lettableArea;}m.asOf=date();}update();};
  control(grid,'Площадь, м²',u,'area','number',null,o=>changed(o,'area'));
  control(grid,'Стоимость помещения, $',u,'priceUsd','number',null,o=>changed(o,'priceUsd'));
  control(grid,'Этаж',u,'floor');control(grid,'Арендный статус',u,'tenancyStatus','text',[['','Не указан'],['leased','Готовый арендный бизнес'],['preliminary','Предварительные условия аренды']]);card.append(hint);
  const extra=el('details',null,'joy256-details');extra.append(el('summary','Блок и номер'));const eg=el('div',null,'jj-admin-fields');extra.append(eg);control(eg,'Блок',u,'block');control(eg,'Номер',u,'number');card.append(extra);
  const check=(label,checked,cb)=>{const l=el('label',null,'jj-admin-check'),c=el('input');c.type='checkbox';c.checked=checked;c.addEventListener('change',()=>cb(c.checked));l.append(c,document.createTextNode(' '+label));return l;};
  head.append(check('Опубликовано',u.published!==false,v=>{u.published=v;if(!v&&u.investment)u.investment.published=false;sync();draw();}));
  card.append(check('Инвестиционный расчёт',u.investment?.published===true,v=>{if(v){u.published=true;u.investment={...initial(u),...(u.investment||{}),published:true};}else if(u.investment)u.investment.published=false;sync();draw();}));
  if(u.investment?.published){const m=u.investment,box=el('div',null,'jj-unit-admin-model');box.append(el('h4','Финансовая модель'));const fields=el('div',null,'jj-admin-fields');box.append(fields);const mod=()=>{m.asOf=date();update();};
   // Preserve any legacy purchase-price assumption until the asking price is actually edited.
   const purchaseLabel=el('p','Цена приобретения: '+money(m.purchasePrice),'joy57-rate');box.append(purchaseLabel);purchase={set value(v){purchaseLabel.textContent='Цена приобретения: '+money(v);}};
   for(const [k,l] of [['monthlyRent','Ставка аренды / м² в месяц'],['lettableArea','Арендуемая площадь, м²'],['capex','CAPEX, $'],['annualExpenses','Годовые расходы, $'],['occupancy','Заполняемость, %'],['annualRentGrowth','Индексация, %'],['holdYears','Срок владения, лет'],['exitCapRate','Exit Cap Rate, %']]){const n=control(fields,l,m,k,'number',null,()=>{if(k==='capex')u.capex=m.capex;mod();});if(k==='lettableArea')lettable=n;}
   control(fields,'Валюта аренды',m,'rentCurrency','text',[['USD','USD'],['UZS','UZS']],mod);const adv=el('details',null,'joy256-details');adv.append(el('summary','Мезонин и отделка'));const ag=el('div',null,'jj-admin-fields');adv.append(ag);for(const [k,l] of [['mezzanineArea','Площадь мезонина, м²'],['mezzanineRent','Ставка мезонина'],['fitOutCosts','Отделка, $']])control(ag,l,m,k,'number',null,mod);box.append(adv);
   fxNote=el('p','','joy57-fx');preview=el('p','','joy57-preview');box.append(fxNote,preview);card.append(box);
  }
  if(units.length>1){const remove=el('button','Удалить помещение','jj-admin-danger');remove.type='button';remove.onclick=()=>{if(confirm('Удалить помещение и его расчёт при сохранении?')){units.splice(i,1);sync();draw();}};card.append(remove);}holder.append(card);update();
 });}
 root.querySelector('[data-add-unit]').addEventListener('click',()=>{units.push(fresh());sync();draw();});
 window.addEventListener('joyjoy:units-loaded',e=>{const p=e.detail?.property||{},original=e.detail?.units;city=p.city||'';units=Array.isArray(original)&&original.length?structuredClone(original):[{...fresh(),id:'whole-property',area:Number(p.area)||0,priceUsd:p.priceUsd??null,pricePerSqm:p.area>0&&p.priceUsd>0?p.priceUsd/p.area:0,investment:p.investment?{...structuredClone(p.investment),published:p.insestproject===true&&p.investment.published===true}:null,tenancyStatus:p.tenancyStatus||''}];
  for(const u of units){u.priceUsd=total(u)||null;if(u.tenancyStatus==null&&units.length===1)u.tenancyStatus=p.tenancyStatus||'';u.capex=Number(u.investment?.capex??u.capex??0);}
  legacyPriceNotice=units.length===1&&p.priceUsd>0&&total(units[0])>0&&Math.abs(p.priceUsd-total(units[0]))>0.01?'Старая цена объекта '+money(p.priceUsd)+' отличается от цены помещения '+money(total(units[0]))+'. При сохранении применяется стоимость помещения. Проверьте её.':'';
  draw();sync();const v=++version;loadFx().then(result=>{if(v!==version||!result)return;fx=result;/* Do not silently recalculate existing saved models. Fill only missing values. */let changed=false;for(const u of units){const m=u.investment;if(!m)continue;if(!(m.usdUzs>0)&&fx.usdUzs>0){m.usdUzs=fx.usdUzs;changed=true;}if(!Number.isFinite(m.uzsDevaluation)&&Number.isFinite(fx.annualDevaluation)){m.uzsDevaluation=fx.annualDevaluation;changed=true;}}if(changed){sync();draw();}}).catch(()=>{});
 });
}

/* JOY2_V57_ADMIN_UPDATE */
