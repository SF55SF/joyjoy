/* JOY2_HOME_VIDEO_V42 — continuous critically damped viewport reveal; preserve selected media and mobile geometry. */
(()=>{
 const main=document.querySelector('main.joy2-home-video-v25'),hero=main?.querySelector(':scope>.jj-ref-hero'),space=main?.querySelector(':scope>#joy2-video-space-v25'),layer=document.querySelector('body>.joy2-video-layer-v25'),header=document.querySelector('body>header.jj-ref-header');
 if(!main||!hero||!space||!layer||!header)return;
 const video=layer.querySelector('video'),heading=hero.querySelector('.jj-hero-left-v2>h1'),subtitle=hero.querySelector('.jj-hero-left-v2>p.joy2-subtitle-aligned-v67');
 const desktop=matchMedia('(min-width:1000px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),body=document.body,root=document.documentElement;
 const clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>n*n*(3-2*n),px=n=>n.toFixed(3)+'px';
 let h=0,filmTop=0,scale=1,origin=0,lastWidth=0,wasDesktop=null,raf=0,geom=0,progress=0,visualScroll=0,velocity=0,previousTime=0,playPending=false,inView=false,initialized=false,lastAttempt=-Infinity,lastError="",retryTimer=0,retries=0,sourceIndex=-1,playEpoch=0;
 const put=(el,k,v)=>{if(el.style.getPropertyValue(k)!==v)el.style.setProperty(k,v)};
 const scroll=()=>Math.max(0,window.scrollY-origin);
 const stage=()=>hero.querySelector(':scope>.jj-hero-stage-v6');
 // V33: only the Uzbek mobile card. Restore original inline declarations before
 // measuring, so fitting never compounds and never leaks into desktop.
 const fitSaved=new Map();let fitKey='',fitCard=null;
 function resetUzFit(){for(const [el,props] of fitSaved){for(const [name,value,priority] of props){if(value)el.style.setProperty(name,value,priority);else el.style.removeProperty(name);}}fitSaved.clear();fitKey='';fitCard=null;}
 function fitUzCard(card){
  if(desktop.matches||!/^uz(?:-|$)/i.test(root.lang)||!card?.matches('.joy2-featured-lead-card')||!card.offsetWidth){if(fitSaved.size)resetUzFit();return;}
  const key=root.clientWidth+':'+card.offsetWidth+':'+document.fonts?.status;
  if(fitCard===card&&fitKey===key)return;
  resetUzFit();fitCard=card;fitKey=key;
  function set(el,name,value){if(!fitSaved.has(el))fitSaved.set(el,[]);const saved=fitSaved.get(el);if(!saved.some(x=>x[0]===name))saved.push([name,el.style.getPropertyValue(name),el.style.getPropertyPriority(name)]);el.style.setProperty(name,value,'important');}
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');if(!ctx)return;
  function fit(el,lines=1,box=el){
   if(!el.textContent.trim()||!box.offsetWidth)return;
   const cs=getComputedStyle(el),bs=getComputedStyle(box),size=parseFloat(cs.fontSize);if(!size)return;
   const width=box.clientWidth-parseFloat(bs.paddingLeft||0)-parseFloat(bs.paddingRight||0);if(width<=0)return;
   const string=el.textContent.trim().replace(/\s+/g,' '),spacing=parseFloat(cs.letterSpacing)||0;
   function measure(text,n){ctx.font=`${cs.fontStyle} ${cs.fontWeight} ${n}px ${cs.fontFamily}`;return ctx.measureText(text).width+Math.max(0,text.length-1)*spacing;}
   function fits(n){if(lines===1)return measure(string,n)<=width-1;let row='',count=1;for(const word of string.split(' ')){if(measure(word,n)>width-1)return false;const next=row?row+' '+word:word;if(measure(next,n)>width-1){count++;row=word;}else row=next;}return count<=lines;}
   if(fits(size))return;
   const floor=Math.min(size,Math.max(8,size*.84));let chosen=size;while(chosen>floor&&!fits(chosen))chosen=Math.max(floor,chosen-.25);
   if(chosen<size-.05){set(el,'font-size',chosen.toFixed(2)+'px');if(el.matches('.joy2-lead-consent'))el.querySelectorAll('a').forEach(a=>set(a,'font-size','inherit'));}
   // Preserve the full consent text even on very narrow phones or enlarged text.
   if(el.matches('.joy2-lead-consent')&&!fits(chosen)){set(el,'white-space','normal');set(el,'overflow-wrap','anywhere');el.querySelectorAll('a').forEach(a=>{set(a,'white-space','normal');set(a,'overflow-wrap','anywhere');});}
  }
  // The normal RU/EN geometry is not changed. Only text that exceeds its normal slot is reduced.
  card.querySelectorAll('h3 a').forEach(el=>fit(el,2,el.closest('h3')));
  card.querySelectorAll('.jj-property-address').forEach(el=>fit(el,2));
  card.querySelectorAll('.jj-canonical-price-row small,.jj-canonical-price-row b,.jj-canonical-bottom small,.jj-canonical-bottom strong,.jj-match-metric-label,.jj-match-metric-value').forEach(el=>fit(el,1,el.parentElement));
  card.querySelectorAll('.joy2-lead-submit,.joy2-lead-consent').forEach(el=>fit(el));
 }
 const actions=hero.querySelector('.jj-ref-actions');
 const activeCard=()=>stage()?.querySelector('.jj-hero-slide-v6:not([hidden])>.jj-property-card')||stage()?.querySelector('.jj-property-card')||stage();
 // Visibility is based on the current viewport, not the stable animation height on phones.
 function isVisible(){
  const vh=root.clientHeight||innerHeight;
  if(!h||document.hidden)return false;
  const rect=layer.getBoundingClientRect(),edge=space.getBoundingClientRect().bottom;
  const bottom=desktop.matches?Math.min(edge,rect.top+rect.height*(1-clamp((1-progress)*filmTop/h))):Math.min(edge,rect.bottom);
  return bottom>Math.max(0,rect.top)&&rect.top<vh;
 }
 // Playback is independent of the reduced-motion scroll-animation preference.
 // Explicit source selection avoids relying on native fallback after a decoder error.
 // V41: the initial viewport chooses the file before any media request.
 // A phone never downloads the desktop file, even if its MP4 decoder fails.
 const candidates=video?[
  // JOY2_V52_MEDIA_SINGLE_FALLBACK: one correctly detected H.264 source and one alternate codec.
  {url:video.getAttribute(desktop.matches?'data-joy41-desktop':'data-joy41-mobile'),type:'video/mp4; codecs="avc1.64001f"'},
  {url:video.getAttribute('data-joy41-fallback-webm'),type:'video/webm'}
 ]:[];
 const choices=candidates.filter(x=>x.url&&video.canPlayType(x.type));
 // JOY2_V46_DEFER_MEDIA: render the poster first; no media download offscreen.
 let mediaReady=false;
 const saveData=()=>navigator.connection?.saveData===true;
 function allowMedia(){if(mediaReady)return;mediaReady=true;play();}
 function afterFirstPaint(){requestAnimationFrame(()=>requestAnimationFrame(allowMedia));}
 // Bound the delay even when unrelated images or a third-party request stall load.
 if(document.readyState==='complete')afterFirstPaint();else window.addEventListener('load',afterFirstPaint,{once:true});
 setTimeout(allowMedia,1200);
 function cancelRetry(){if(retryTimer){clearTimeout(retryTimer);retryTimer=0;}}
 function selectSource(index){
  if(!video||index>=choices.length)return false;
  sourceIndex=index;playEpoch++;playPending=false;cancelRetry();retries=0;lastAttempt=-Infinity;
  video.muted=true;video.defaultMuted=true;video.preload='auto';video.src=choices[index].url;
  layer.dataset.joy35Format=choices[index].type;
  return true;
 }
 function fallback(){
  // An autoplay rejection, a stall or a cancelled request is not a codec failure.
  if(sourceIndex<0||![3,4].includes(video.error?.code)||sourceIndex+1>=choices.length)return false;
  if(selectSource(sourceIndex+1)){if(isVisible())play(true);return true;}
  return false;
 }
 function retryLater(){
  if(!video||retryTimer||retries>=4||!isVisible())return;
  retryTimer=setTimeout(()=>{retryTimer=0;if(!isVisible()||!video.paused)return;retries++;play(true);},800+retries*500);
 }
 function play(force=false){
  if(!video||!isVisible()||!video.paused||playPending)return;
  // Data-saving users keep the poster; normal users retain muted autoplay.
  if(saveData()){layer.dataset.joy35Playback='data-saver';return;}
  if(!mediaReady&&!force)return;
  if(force)mediaReady=true;
  if(sourceIndex<0&&!selectSource(0))return;
  if(video.error){if(!fallback())layer.dataset.joy35Playback='media-error';return;}
  const now=performance.now();if(!force&&now-lastAttempt<600)return;
  lastAttempt=now;video.defaultMuted=true;video.muted=true;video.playsInline=true;
  playPending=true;const epoch=playEpoch;
  try{Promise.resolve(video.play()).then(()=>{if(epoch===playEpoch){lastError='';layer.dataset.joy35Playback='playing';}}).catch(e=>{
   if(epoch!==playEpoch)return;
   const message=e.name+': '+e.message;layer.dataset.joy35Playback=e.name;
   if(e.name!=='AbortError'&&message!==lastError){lastError=message;console.warn('JOY2 V35 playback:',message);}
   if(e.name==='NotSupportedError'){if(!fallback())layer.dataset.joy35Playback='media-error';}else if(e.name!=='NotAllowedError'&&e.name!=='AbortError')retryLater();
  }).finally(()=>{if(epoch!==playEpoch)return;playPending=false;if(!isVisible())video.pause();});}
  catch(e){playPending=false;console.warn('JOY2 V35 playback:',e);retryLater();}
 }
 function visibility(){
  const now=isVisible();
  if(!now){inView=false;cancelRetry();if(video&&!video.paused)video.pause();return;}
  if(!inView){inView=true;retries=0;lastAttempt=-Infinity;play();}
 }
 // JOY2_V46_BOUNDED_FILM: the spring controls the reveal, never the catalog boundary.
 // The spacer is the final document-flow element belonging to the film.
 function boundedClip(natural,top,height,edge){
  return height>0?clamp(Math.max(natural,(top+height-edge)/height)):1;
 }
 function clipFilm(){
  if(!h)return;
  const rect=layer.getBoundingClientRect(),edge=space.getBoundingClientRect().bottom;
  // JOY2_V53_MOBILE_FILM_BOUNDARY: the document moves the film, the spring reveals height only.
  const p=progress,inset=desktop.matches?3.5*(1-ease(p)):3.5;
  if(!desktop.matches){
   put(layer,'--joy532-mobile-inset',inset.toFixed(4)+'%');
   const natural=h*(1-clamp((1-p)*filmTop/h));
   const visible=Math.max(0,Math.min(natural,edge-rect.top));
   put(layer,'--joy53-mobile-visible-height',px(visible/scale));
   layer.toggleAttribute('data-joy53-mobile-hidden',visible<=0||Math.min(edge,rect.top+visible)<=0);
   return;
  }
  layer.removeAttribute('data-joy53-mobile-hidden');
  const bottom=edge<=0?1:boundedClip(clamp((1-p)*filmTop/h),rect.top,rect.height,edge);
  put(layer,'--joy27-clip',`inset(0 ${inset.toFixed(4)}% ${(bottom*100).toFixed(4)}% ${inset.toFixed(4)}%)`);
 }
 function paint(t){
  raf=0;if(!h)return;
  // Smooth the video viewport position, not the browser scroll or playback.
  // A single critically damped spring carries velocity across wheel/touch events.
  // The fixed layer never receives a second, unsmoothed native scroll displacement.
  const y=scroll(),limit=filmTop+h+2,target=Math.min(y,limit);
  const dt=previousTime?Math.min(100,Math.max(0,t-previousTime))/1000:1/60;previousTime=t;
  const responseMs=460,omega=4.75/(responseMs/1000);
  if(reduced.matches||space.getBoundingClientRect().bottom<=0||y>limit+h*.5){visualScroll=target;velocity=0;}else{
   const delta=visualScroll-target,carry=velocity+omega*delta,decay=Math.exp(-omega*dt);
   visualScroll=target+(delta+carry*dt)*decay;
   velocity=(velocity-omega*carry*dt)*decay;
   if(visualScroll<0||visualScroll>limit){visualScroll=Math.max(0,Math.min(limit,visualScroll));velocity=0;}
   if(Math.abs(target-visualScroll)<.25&&Math.abs(velocity)<1){visualScroll=target;velocity=0;}
  }
  progress=clamp(visualScroll/Math.max(1,filmTop));
  put(layer,'--joy34-shift',px(desktop.matches?-visualScroll/scale:0));
  // As in the reference, the desktop side edges reach full width early.
  // The vertical reveal continues afterwards; mobile never changes width.
  const p=progress,alpha=1-ease(clamp((p-.08)/.84));
  clipFilm();
  if(desktop.matches){
   put(body,'--joy27-copy-alpha',alpha.toFixed(4));
   // Don't hide a form being edited; once focus leaves, restore the scroll state.
   const hide=p>=.999&&!hero.contains(document.activeElement);hero.inert=hide;body.toggleAttribute('data-joy27-copy-hidden',hide);
  }else{
   hero.inert=false;body.removeAttribute('data-joy27-copy-hidden');put(body,'--joy27-copy-alpha',alpha.toFixed(4));
   put(body,'--joy27-title-alpha',alpha.toFixed(4));
   // Initial card overlaps the film. Fade with the title on entry to fullscreen.
   const card=stage(),focused=card?.contains(document.activeElement),a=focused?1:alpha;
   put(body,'--joy27-card-alpha',a.toFixed(4));
   put(body,'--joy27-card-shift','0px');
   if(card)card.inert=a<=.001;
   if(actions)actions.inert=alpha<=.001;
  }
  visibility();
  if(visualScroll!==target||Math.abs(velocity)>=1)raf=requestAnimationFrame(paint);
  else previousTime=0;
 }
 function queue(){if(!raf)raf=requestAnimationFrame(paint);}
 function measure(){
  geom=0;const w=root.clientWidth||innerWidth,d=desktop.matches;
  // Do not measure the temporary layout before the featured card is constructed.
  if(!d&&hero.querySelector('.joy2-hero-reserve-v52'))return;
  const b=body.getBoundingClientRect();scale=body.offsetWidth?b.width/body.offsetWidth:1;if(!Number.isFinite(scale)||scale<=0)scale=1;
  origin=b.top+scrollY;
  // Keep phone height stable during browser-toolbar and keyboard changes; recalculate on real width/orientation changes.
  if(d||!h||w!==lastWidth||d!==wasDesktop)h=root.clientHeight||innerHeight;
  lastWidth=w;wasDesktop=d;
  if(!h)return;
  filmTop=h*.5;put(body,'--joy27-film-height',px(h/scale));
  body.toggleAttribute('data-joy2-video-desktop-v25',d);
  body.toggleAttribute('data-joy27-mobile',!d);
  const hr=hero.getBoundingClientRect(),heroTop=hr.top+scrollY-origin;
  if(d){
   resetUzFit();stage()?.removeAttribute('inert');if(actions)actions.inert=false;
   put(body,'--joy2-video-copy-top','0px');
   if(heading&&subtitle){const a=heading.getBoundingClientRect(),s=subtitle.getBoundingClientRect(),head=header.getBoundingClientRect();const baseline=origin-scrollY+h*.5;const shift=Math.min(0,Math.max(baseline-20-s.bottom,head.bottom+12-a.top));put(body,'--joy2-video-copy-top',px(shift/scale));}
   // Lift the existing buttons to 20px below the top edge of the film; keep their horizontal geometry.
   if(actions){put(body,'--joy29-cta-top','0px');const ar=actions.getBoundingClientRect();const target=origin-scrollY+filmTop+20;put(body,'--joy29-cta-top',px((target-ar.top)/scale));}
   const from=space.getBoundingClientRect().top+scrollY-origin;put(space,'height',px(Math.max(0,h*1.5-from)/scale));
   put(body,'--joy2-video-beige-height',px(Math.max(h*1.5,from)/scale));
  }else{
   // V33: fixed 24 CSS-pixel gap from the actual title, independent of viewport height/language.
   const head=header.getBoundingClientRect(),titleTop=Math.max(12,head.bottom-hr.top+12);
   put(body,'--joy27-title-top',px(titleTop/scale));
   const headingBottom=heading?.getBoundingClientRect().bottom??(hr.top+titleTop+90);
   const desiredTop=headingBottom+scrollY-origin+24;
   const card=activeCard();fitUzCard(card);const cr=card?.getBoundingClientRect();
   const currentPad=parseFloat(getComputedStyle(hero).paddingTop)||0;
   const cardDocTop=cr&&cr.height>0?cr.top+scrollY-origin:heroTop+currentPad*scale;
   const delta=(desiredTop-cardDocTop)/scale;
   if(Math.abs(delta*scale)>.3)put(body,'--joy27-card-pad',px(Math.max(0,currentPad+delta)));
   // Read the settled card geometry AFTER positioning; retain exactly 25% beige / 75% video.
   const settled=card?.getBoundingClientRect();
   const ch=settled&&settled.height>0?settled.height:Math.min(h*.65,550);
   const cardTop=settled&&settled.height>0?settled.top+scrollY-origin:desiredTop;
   filmTop=cardTop+ch*.25;
   const tailStart=space.getBoundingClientRect().top+scrollY-origin;
   // Catalog and both mobile filter bars are after this spacer in document order.
   put(body,'--joy28-mobile-tail',px(Math.max(0,filmTop+h-tailStart)/scale));
   put(body,'--joy2-video-beige-height',px(Math.max(filmTop+h,tailStart)/scale));
  }
  put(body,'--joy27-film-top',px(filmTop/scale));
  if(!initialized){visualScroll=Math.min(scroll(),filmTop+h+2);progress=clamp(visualScroll/Math.max(1,filmTop));initialized=true;}
  if(raf)cancelAnimationFrame(raf);paint(performance.now());visibility();if(inView)play();
 }
 function schedule(){if(!geom)geom=requestAnimationFrame(measure);}
 if(video){
  video.defaultMuted=true;video.muted=true;video.playsInline=true;video.loop=true;video.autoplay=true;
  video.setAttribute('muted','');video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');video.removeAttribute('controls');
  video.addEventListener('playing',()=>{lastError='';retries=0;cancelRetry();layer.dataset.joy35Playback='playing';if(!isVisible())video.pause();});
  video.addEventListener('pause',()=>{layer.dataset.joy35Playback='paused';retryLater();});
  for(const e of ['loadedmetadata','loadeddata','canplay','canplaythrough'])video.addEventListener(e,()=>{lastAttempt=-Infinity;visibility();play();});
  video.addEventListener('error',()=>{if(sourceIndex<0||!video.error)return;console.warn('JOY2 V35 media error',video.currentSrc,video.error.code,video.error.message);if(!fallback())layer.dataset.joy35Playback='media-error';});
  video.addEventListener('stalled',retryLater);
  // A real user gesture can unlock browser autoplay; no UI button is added.
  for(const e of ['pointerdown','keydown','touchend','wheel'])window.addEventListener(e,()=>play(true),{passive:true});
  document.addEventListener('visibilitychange',()=>{visibility();if(!document.hidden){lastAttempt=-Infinity;play(true);}});
  reduced.addEventListener('change',queue);
  if('IntersectionObserver' in window)new IntersectionObserver(()=>{visibility();play();},{threshold:0}).observe(layer);
  // V46: source is selected in play(), only when visible and ready.
 }
 window.addEventListener('scroll',()=>{clipFilm();queue();visibility();if(inView)play();},{passive:true});window.addEventListener('resize',schedule,{passive:true});window.addEventListener('pageshow',()=>{schedule();play();});desktop.addEventListener('change',schedule);window.addEventListener('load',schedule,{once:true});hero.addEventListener('focusout',queue);
 if('ResizeObserver'in window){const ro=new ResizeObserver(schedule);ro.observe(header);ro.observe(hero);if(heading)ro.observe(heading);}
 // The real card carousel is inserted asynchronously. Watch only direct children; never clone or replace it.
 new MutationObserver(()=>{schedule();queue();}).observe(hero,{childList:true});
 window.addEventListener('joy2:hero-ready-v52',()=>{if(geom)cancelAnimationFrame(geom);measure();});
 document.fonts?.ready?.then(()=>{fitKey='';schedule();});measure();
})();
