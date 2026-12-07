/* JOY2_INVEST_CATALOG_NAV_FIX_V3: hero navigation and a single investment filter */
(()=>{
 const init=()=>{
  const grid=document.getElementById('jj-results'),form=document.getElementById('jj-filters'),inv=document.getElementById('jj-investment-only'),catalog=document.getElementById('catalog');
  if(!grid||!form||!inv||!catalog)return;
  const cards=[...grid.querySelectorAll('.jj-property-card')];
  const scope=(document.documentElement.lang==='uz'?'/uz/':document.documentElement.lang==='en'?'/en/':'/');
  const investUrl=scope+'?investment=1#catalog';
  function jump(){catalog.scrollIntoView({block:'start',behavior:'instant'});}
  function updateUrl(on){const url=new URL(location.href);if(on)url.searchParams.set('investment','1');else url.searchParams.delete('investment');history.replaceState(history.state,'',url.pathname+url.search+url.hash);}
  function sortByIrr(){if(!inv.checked)return;const selected=cards.filter(c=>!c.hidden&&c.dataset.investment==='true');const irr=c=>c.dataset.irr!==''&&Number.isFinite(Number(c.dataset.irr))?Number(c.dataset.irr):-Infinity;selected.sort((a,b)=>irr(b)-irr(a)||(Number(b.dataset.profit)||0)-(Number(a.dataset.profit)||0)||Number(a.dataset.index)-Number(b.dataset.index));selected.forEach(c=>grid.append(c));}
  function updateNative(){inv.dispatchEvent(new Event('change',{bubbles:true}));sortByIrr();updateUrl(inv.checked);}
  /* JOY2_V258: instant filtering; no fade or FLIP movement. */
  function setMode(on){
   inv.checked=on;internal=true;try{updateNative()}finally{internal=false}
  }
  let internal=false;
  // Capture user changes before the legacy checkbox listener: avoid two filtering engines firing.
  inv.addEventListener('change',e=>{if(internal)return;const value=inv.checked;e.stopImmediatePropagation();setMode(value)},true);
  const hero=[...document.querySelectorAll('.jj-ref-cta')].find(a=>!a.classList.contains('jj-ref-cta-secondary'));
  const all=document.querySelector('.jj-ref-cta-secondary');
  if(hero){hero.href=investUrl;hero.addEventListener('click',e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();jump();setMode(true);});}
  if(all){all.href='#catalog';all.addEventListener('click',e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();jump();setMode(false);});}
  // Links inside the older mobile/secondary nav go to the same unified catalogue.
  for(const a of document.querySelectorAll('a[href]')){try{const u=new URL(a.href,location.href);if(u.origin!==location.origin)continue;if(/^\/(?:uz\/|en\/)?projects\/?$/.test(u.pathname))a.href=investUrl;}catch{}}
  const initial=new URLSearchParams(location.search).get('investment')==='1';
  if(initial){inv.checked=true;internal=true;try{updateNative()}finally{internal=false}if(location.hash==='#catalog')requestAnimationFrame(jump)}
  document.getElementById('jj-reset')?.addEventListener('click',()=>{inv.checked=false;updateUrl(false)});
  document.getElementById('jj-clear-empty')?.addEventListener('click',()=>{inv.checked=false;updateUrl(false)});
  form.addEventListener('reset',()=>queueMicrotask(()=>{inv.checked=false;updateUrl(false)}));
  // Native marketplace updates still run on every other filter; keep investment order stable.
  window.addEventListener('joyjoy:filter-change',e=>{if(!e.detail?.joy2Refined&&inv.checked)queueMicrotask(sortByIrr)});
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
