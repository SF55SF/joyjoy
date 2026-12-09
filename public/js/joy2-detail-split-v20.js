/* JOY2_DETAIL_GLASS_V24 */
(()=>{
 const root=document.querySelector('[data-j2sp]');if(!root)return;
 const left=root.querySelector('.j2sp-left'),photo=root.querySelector('[data-j2sp-photo]');
 const brand=root.querySelector('.j2sp-brand'),title=root.querySelector('.j2sp-title');
 const panels=[...root.querySelectorAll('[data-j2sp-finance]')],buttons=[...root.querySelectorAll('[data-j2sp-open]')];
 // JOY2_V62_DETAIL_TENANCY: selection changes only the photo badge.
 const badge=root.querySelector('[data-joy57-tenancy]');
 function selectTenancy(row){if(!badge)return;badge.textContent=row?.dataset.joy57TenancyText||'';badge.hidden=!badge.textContent;}
 root.addEventListener('click',e=>{const row=e.target.closest('[data-j2sp-row]');if(row)selectTenancy(row);});
 root.addEventListener('focusin',e=>{if(e.target.matches('[data-joy57-unit]')){const row=e.target.closest('[data-j2sp-row]');if(row)selectTenancy(row);}});
 const mobile=matchMedia('(max-width:999px)');let selected=null,last=null,oldOverflow='';
 function bounds(){
  if(mobile.matches||!left||!brand||!title)return;
  const r=left.getBoundingClientRect(),b=brand.getBoundingClientRect(),t=(title.querySelector('small')||title).getBoundingClientRect();
  // Preserve the logo and address; the glass covers the title and city while open.
  const top=Math.max(10,b.bottom-r.top+8),bottom=Math.max(10,r.bottom-t.top+10);
  // Keep a usable viewport on short screens. The content remains scrollable.
  const usable=Math.max(0,r.height-220),factor=Math.min(1,usable/Math.max(1,top+bottom));
  left.style.setProperty('--j2sp-glass-top',Math.round(top*factor)+'px');
  left.style.setProperty('--j2sp-glass-bottom',Math.round(bottom*factor)+'px');
 }
 function chartLabels(){
  for(const p of panels){if(p.hidden)continue;const svg=p.querySelector('svg');const m=svg?.getScreenCTM();if(!m||!m.a)continue;const scale=Math.hypot(m.a,m.b);svg.style.setProperty('--j2sp-axis-font',(14/scale)+'px');}
 }
 function reset(focus=true){
  for(const p of panels)p.hidden=true;photo.hidden=false;
  for(const b of buttons){b.setAttribute('aria-pressed','false');b.closest('tr')?.classList.remove('is-selected');}
  if(selected!==null){document.body.style.overflow=oldOverflow;selected=null;if(focus)last?.focus({preventScroll:true});}
 }
 function open(b){
  const id=b.dataset.j2spOpen,p=panels.find(p=>p.dataset.j2spFinance===id);if(!p)return;
  if(selected===id){reset();return;}reset(false);oldOverflow=document.body.style.overflow;selected=id;last=b;
  photo.hidden=false;bounds();p.hidden=false;p.scrollTop=0;requestAnimationFrame(chartLabels);
  b.setAttribute('aria-pressed','true');b.closest('tr')?.classList.add('is-selected');
  if(mobile.matches){document.body.style.overflow='hidden';p.querySelector('[data-j2sp-close]')?.focus({preventScroll:true});}
 }
 root.addEventListener('click',e=>{const b=e.target.closest('[data-j2sp-open]');if(b){open(b);return;}if(e.target.closest('[data-j2sp-close]'))reset();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected!==null)reset();});
 window.addEventListener('resize',()=>{bounds();requestAnimationFrame(chartLabels);},{passive:true});
 mobile.addEventListener('change',()=>{if(selected!==null)document.body.style.overflow=mobile.matches?'hidden':oldOverflow;bounds();});
 if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(()=>{bounds();chartLabels();});for(const el of [left,brand,title,...panels.map(p=>p.querySelector('svg'))])if(el)observer.observe(el);}
 document.fonts?.ready?.then(bounds);bounds();
})();

/* JOY2_V57_ADMIN_UPDATE */
