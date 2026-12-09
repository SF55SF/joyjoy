/* JOY2_V48_CARD_PIPELINE — one request, preserved two-stage initialization; no disposable intermediate panel */
/* JOY2_CARD_MATCH_REFERENCE_V1 — no changes to filtering, finance or favorites */
(() => {
  function mount() {
    const grid = document.getElementById('jj-results');
    const data = document.getElementById('jj-card-match-data');
    if (!grid || !data) return;
    let items;
    try { items = JSON.parse(data.textContent); } catch { return; }
    if (!Array.isArray(items)) return;
    const lookup = new Map(items.map(item => [item.slug, item]));
    let finalSlugs=new Set();
    try {
      const data=JSON.parse(document.getElementById('joy2-unified-card-data-v1')?.textContent||'[]');
      if(Array.isArray(data)) finalSlugs=new Set(data.filter(x=>x&&typeof x.slug==='string').map(x=>x.slug));
    } catch { /* retain the old match fallback */ }
    const lang = (document.documentElement.lang || 'ru').slice(0, 2);
    const t = {
      ru: { area: 'Площадь', price: 'Цена', status: 'Статус объекта', existing: 'Существующий', construction: 'Строящийся', irr: 'Доходность', profit: 'Прибыль проекта', invest: 'Инвестиционный расчёт' },
      uz: { area: 'Maydon', price: 'Narx', status: 'Obyekt holati', existing: 'Mavjud', construction: 'Qurilmoqda', irr: 'Daromadlilik', profit: 'Loyiha foydasi', invest: 'Investitsiya hisobi' },
      en: { area: 'Area', price: 'Price', status: 'Property status', existing: 'Existing', construction: 'Under construction', irr: 'Return (IRR)', profit: 'Project profit', invest: 'Investment analysis' }
    }[lang] || { area: 'Area', price: 'Price', status: 'Property status', existing: 'Existing', construction: 'Under construction', irr: 'Return (IRR)', profit: 'Project profit', invest: 'Investment analysis' };
    const elem = (tag, className, value) => {
      const e = document.createElement(tag);
      e.className = className;
      if (value !== undefined) e.textContent = value;
      return e;
    };
    const metric = (label, value) => {
      const e = elem('div', 'jj-match-metric');
      if(label)e.append(elem('span', 'jj-match-metric-label', label));e.append(elem('strong', 'jj-match-metric-value', value));
      return e;
    };
    const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
    const irrFormat = new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : 'en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
    for (const card of grid.querySelectorAll('.jj-property-card')) {
      if (card.dataset.jjMatchV1 === '1') continue;
      const info = lookup.get(card.dataset.slug);
      if (!info) continue;
      const body = card.querySelector('.jj-property-card-main');
      const overline = body?.querySelector('.jj-card-overline');
      const heading = body?.querySelector('h3');
      const oldSummary = body?.querySelector('.jj-property-summary');
      const oldAddress = body?.querySelector('.jj-property-address');
      const image = card.querySelector('.jj-property-card-image');
      if (!body || !overline || !heading || !oldSummary || !oldAddress || !image) continue;
      const areaNumber = new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'ru-RU', {maximumFractionDigits:0});
      const a0 = areaNumber.format(info.areaMin);
      const a1 = areaNumber.format(info.areaMax);
      const area = (info.areaMin === info.areaMax ? a0 : a0 + ' – ' + a1) + ' м²';
      const price = info.priceMode === 'perSqm'
        ? (lang === 'en' ? 'from ' : lang === 'uz' ? 'dan ' : 'от ') + nf.format(info.priceValue) + ' $/м²'
        : info.priceMode === 'total' ? '$' + nf.format(info.priceValue)
        : (lang === 'en' ? 'On request' : lang === 'uz' ? 'So‘rov asosida' : 'По запросу'); /* JOY2_V254_ONLY_REQUEST */
      const summary = elem('div', 'jj-property-summary jj-match-summary');
      summary.append(metric(t.area, area), metric(t.price+(info.priceMode==='total'&&info.priceValue>0&&info.areaMin>0?' · $'+nf.format(info.priceValue/info.areaMin)+'/m²':''), price)); /* JOY2_V255_RESTORE_PRICE_LABEL */
      if(finalSlugs.has(card.dataset.slug)) {
        oldSummary.replaceWith(summary);
        card.dataset.jjMatchV1='1';
        continue;
      }
      const panel = elem('div', 'jj-match-bottom');
      if (info.investment && Number.isFinite(info.irr) && Number.isFinite(info.profit)) {
        panel.classList.add('jj-match-bottom-invest');
        panel.append(metric(t.irr, irrFormat.format(info.irr) + '%'), metric(t.profit, '$' + nf.format(info.profit)));
      } else {
        panel.classList.add('jj-match-bottom-status');
        panel.append(metric(t.status, info.status === 'under_construction' ? t.construction : t.existing));
      }
      // Rebuild only the presentational content. Reuse the real title, category and address.
      body.replaceChildren(overline, heading, summary, oldAddress, panel);
      card.querySelectorAll('.jj-invest-ribbon, .jj-label-status').forEach(node => node.remove());
      if (info.investment) {
        const badge = elem('span', 'jj-invest-ribbon jj-match-ribbon', t.invest);
        image.append(badge);
      }
      card.dataset.jjMatchV1 = '1';
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();

/* JOY2_HERO_FAST_AREA_SPACING_V88 */
;
/* JOY2_UNIFIED_CARDS_V1 */
(()=>{
 function mount(){
  const payload=document.getElementById('joy2-unified-card-data-v1');
  const grid=document.getElementById('jj-results');
  if(!payload||!grid)return;
  let data;try{data=JSON.parse(payload.textContent||'[]');}catch{return;}
  const models=new Map(data.map(x=>[x.slug,x]));
  const locale=document.documentElement.lang||'ru';
  const words={
   ru:{irr:'Доходность',profit:'Прибыль проекта',status:'Статус проекта',ready:'Существующий',building:'Строящийся',ribbon:'Инвестиционный расчёт'},
   uz:{irr:'Daromadlilik',profit:'Loyiha foydasi',status:'Loyiha holati',ready:'Mavjud',building:'Qurilmoqda',ribbon:'Investitsiya hisobi'},
   en:{irr:'Return (IRR)',profit:'Project profit',status:'Project status',ready:'Completed',building:'Under construction',ribbon:'Investment analysis'}
  }[locale]||null;
  const t=words||{irr:'Доходность',profit:'Прибыль проекта',status:'Статус проекта',ready:'Существующий',building:'Строящийся',ribbon:'Инвестиционный расчёт'};
  const money=v=>new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(Math.round(v));
  const pct=v=>new Intl.NumberFormat(locale==='en'?'en-US':'ru-RU',{minimumFractionDigits:1,maximumFractionDigits:1}).format(v)+'%';
  for(const card of grid.querySelectorAll('.jj-property-card')){
   const d=models.get(card.dataset.slug);if(!d)continue;
   card.classList.add('jj-u-card');
   const cover=card.querySelector('.jj-property-card-image');
   if(cover){
     cover.querySelectorAll('.jj-invest-ribbon,.jj-label-status,.jj-tenancy-ribbon').forEach(n=>n.remove());
     if(d.investment){const badge=document.createElement('span');badge.className='jj-invest-ribbon jj-u-ribbon';badge.textContent=t.ribbon;cover.append(badge);}
   }
   const main=card.querySelector('.jj-property-card-main');if(!main)continue;
   const required=['.jj-card-overline','h3','.jj-property-summary','.jj-property-address'].map(sel=>main.querySelector(sel));
   if(required.some(x=>!x))continue;
   const bottom=document.createElement('div');bottom.className='jj-u-bottom';
   if(d.investment){
     const metrics=document.createElement('div');metrics.className='jj-u-metrics';
     for(const [label,val] of [[t.irr,pct(d.irr)],[t.profit,'$'+money(d.profit)]]){
      const cell=document.createElement('div');const small=document.createElement('span');small.textContent=label;const strong=document.createElement('strong');strong.textContent=val;cell.append(small,strong);metrics.append(cell);
     }
     bottom.append(metrics);
   }else if(d.status==='existing'||d.status==='under_construction'){
     const label=document.createElement('span');label.className='jj-u-bottom-label';label.textContent=t.status;
     const strong=document.createElement('strong');strong.className='jj-u-status';strong.textContent=d.status==='existing'?t.ready:t.building;
     bottom.append(label,strong);
   }else{bottom.classList.add('jj-u-empty');}
   main.replaceChildren(...required,bottom);
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>requestAnimationFrame(mount),{once:true});else requestAnimationFrame(mount);
})();

/* JOY2_V56_RETURN_LABELS */

/* JOY2_V57_ADMIN_UPDATE */
