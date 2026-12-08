/* JOY2_RIBBON_TEXT_V4: separate label text from historic ribbon decoration. */
(()=>{
 const translations={ru:'Инвестиционный расчёт',uz:'Investitsiya hisobi',en:'Investment analysis'};
 const lang=(document.documentElement.lang||'ru').slice(0,2);
 const normalize=()=>{
  const grid=document.getElementById('jj-results');if(!grid)return;
  for(const badge of grid.querySelectorAll('.jj-property-card-image .jj-invest-ribbon')){
   if(badge.querySelector(':scope > .jj-ribbon-label-text'))continue;
   const span=document.createElement('span');span.className='jj-ribbon-label-text';
   span.textContent=translations[lang]||translations.ru;
   badge.replaceChildren(span);
  }
 };
 const start=()=>{
  normalize();const grid=document.getElementById('jj-results');if(!grid)return;
  // JOY2_V48_CARD_PIPELINE: only process new or altered investment badges, not unrelated filter/card DOM changes.
  const badgeSelector='.jj-property-card-image .jj-invest-ribbon';
  const needsLabel=badge=>badge?.matches(badgeSelector)&&grid.contains(badge)&&!badge.querySelector(':scope > .jj-ribbon-label-text');
  const pendingBadges=new Set();let pending=false;
  const collect=node=>{
   if(node.nodeType!==1)return;
   const closest=node.closest(badgeSelector);if(needsLabel(closest))pendingBadges.add(closest);
   if(node.matches(badgeSelector)&&needsLabel(node))pendingBadges.add(node);
   for(const badge of node.querySelectorAll('.jj-invest-ribbon'))if(needsLabel(badge))pendingBadges.add(badge);
  };
  new MutationObserver(records=>{
   for(const record of records){
    // A label may be removed from an existing badge; a new badge may be added within a card.
    const badge=record.target.nodeType===1?record.target.closest(badgeSelector):null;
    if(needsLabel(badge))pendingBadges.add(badge);
    for(const node of record.addedNodes)collect(node);
   }
   if(pending||!pendingBadges.size)return;pending=true;
   queueMicrotask(()=>{
    pending=false;
    for(const badge of pendingBadges){
     if(!needsLabel(badge))continue;
     const span=document.createElement('span');span.className='jj-ribbon-label-text';
     span.textContent=translations[lang]||translations.ru;badge.replaceChildren(span);
    }
    pendingBadges.clear();
   });
  }).observe(grid,{subtree:true,childList:true});
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
