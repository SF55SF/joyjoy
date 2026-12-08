/* JOY2_HOME_VIDEO_V32 — damped cinematic reveal, silent bounded playback recovery. */
(()=>{
 const main=document.querySelector('main.joy2-home-video-v25'),hero=main?.querySelector(':scope>.jj-ref-hero'),space=main?.querySelector(':scope>#joy2-video-space-v25'),layer=document.querySelector('body>.joy2-video-layer-v25'),header=document.querySelector('body>header.jj-ref-header');
 if(!main||!hero||!space||!layer||!header)return;
 const video=layer.querySelector('video'),heading=hero.querySelector('.jj-hero-left-v2>h1'),subtitle=hero.querySelector('.jj-hero-left-v2>p.joy2-subtitle-aligned-v67');
 const desktop=matchMedia('(min-width:1000px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),body=document.body,root=document.documentElement;
 const clamp=n=>Math.max(0,Math.min(1,n)),ease=n=>n*n*(3-2*n),px=n=>n.toFixed(3)+'px';
 let h=0,filmTop=0,scale=1,origin=0,lastWidth=0,wasDesktop=null,raf=0,geom=0,progress=0,previousTime=0,playPending=false,inView=false,initialized=false,lastAttempt=-Infinity,lastError="",mediaRetry=false,retryTimer=0,retries=0;
 const put=(el,k,v)=>{if(el.style.getPropertyValue(k)!==v)el.style.setProperty(k,v)};
 const scroll=()=>Math.max(0,window.scrollY-origin);
 const stage=()=>hero.querySelector(':scope>.jj-hero-stage-v6');
 const actions=hero.querySelector('.jj-ref-actions');
 const activeCard=()=>stage()?.querySelector('.jj-hero-slide-v6:not([hidden])>.jj-property-card')||stage()?.querySelector('.jj-property-card')||stage();
 // Visibility is based on the current viewport, not the stable animation height on phones.
 function isVisible(){
  const y=scroll(),vh=root.clientHeight||innerHeight;
  const visibleBottom=filmTop+h-clamp((1-progress)*filmTop/h)*h;
  return h>0&&y<visibleBottom&&y+vh>filmTop&&!document.hidden;
 }
 function cancelRetry(){if(retryTimer){clearTimeout(retryTimer);retryTimer=0;}}
 function retryLater(){
  if(!video||retryTimer||retries>=3||!isVisible()||reduced.matches)return;
  retryTimer=setTimeout(()=>{retryTimer=0;if(!isVisible()||reduced.matches||!video.paused)return;retries++;play(true);},900+retries*450);
 }
 function play(force=false){
  if(!video||!isVisible()||reduced.matches||!video.paused||playPending)return;
  const now=performance.now();
  if(!force&&now-lastAttempt<750)return;
  if(video.error){
   if(!force){retryLater();return;}
   if(mediaRetry)return;
   mediaRetry=true;video.load();
  }
  lastAttempt=now;video.defaultMuted=true;video.muted=true;video.playsInline=true;
  playPending=true;
  try{Promise.resolve(video.play()).then(()=>{lastError='';}).catch(e=>{
   const message=e.name+': '+e.message;
   if(e.name!=='AbortError'&&message!==lastError){lastError=message;console.warn('JOY2 V32 playback:',message);}retryLater();
  }).finally(()=>{playPending=false;if(!isVisible()||reduced.matches)video.pause();});}
  catch(e){playPending=false;console.warn('JOY2 V32 playback:',e);retryLater();}
 }
 function visibility(){
  const now=isVisible();
  if(!now||reduced.matches){inView=false;cancelRetry();if(video&&!video.paused)video.pause();return;}
  if(!inView){inView=true;mediaRetry=false;retries=0;lastAttempt=-Infinity;play();}
 }
 function paint(t){
  raf=0;if(!h)return;
  const y=scroll(),target=clamp(y/Math.max(1,filmTop));
  // Continuous time-based damping, with no layout reads or writes to width/height during scroll.
  const dt=previousTime?Math.min(100,Math.max(1,t-previousTime)):16.7;previousTime=t;
  // 180ms time constant: about 540ms to cover 95% of a scroll step; reversible, frame-rate independent.
  progress=reduced.matches?target:progress+(target-progress)*(1-Math.exp(-dt/180));
  if(Math.abs(target-progress)<.0006)progress=target;
  const p=progress,alpha=1-ease(clamp((p-.08)/.84)),inset=3.5*(1-p);
  put(layer,'--joy27-clip',`inset(0 ${inset.toFixed(4)}% ${(clamp((1-p)*filmTop/h)*100).toFixed(4)}% ${inset.toFixed(4)}%)`);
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
  if(Math.abs(target-progress)>.0001)raf=requestAnimationFrame(paint);
  else previousTime=0;
 }
 function queue(){if(!raf)raf=requestAnimationFrame(paint);}
 function measure(){
  geom=0;const w=root.clientWidth||innerWidth,d=desktop.matches;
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
   stage()?.removeAttribute('inert');if(actions)actions.inert=false;
   put(body,'--joy2-video-copy-top','0px');
   if(heading&&subtitle){const a=heading.getBoundingClientRect(),s=subtitle.getBoundingClientRect(),head=header.getBoundingClientRect();const baseline=origin-scrollY+h*.5;const shift=Math.min(0,Math.max(baseline-20-s.bottom,head.bottom+12-a.top));put(body,'--joy2-video-copy-top',px(shift/scale));}
   // Lift the existing buttons to 20px below the top edge of the film; keep their horizontal geometry.
   if(actions){put(body,'--joy29-cta-top','0px');const ar=actions.getBoundingClientRect();const target=origin-scrollY+filmTop+20;put(body,'--joy29-cta-top',px((target-ar.top)/scale));}
   const from=space.getBoundingClientRect().top+scrollY-origin;put(space,'height',px(Math.max(0,h*1.5-from)/scale));
   put(body,'--joy2-video-beige-height',px(Math.max(h*1.5,from)/scale));
  }else{
   // V31: fixed 12 CSS-pixel gap from the actual title, independent of viewport height/language.
   const head=header.getBoundingClientRect(),titleTop=Math.max(12,head.bottom-hr.top+12);
   put(body,'--joy27-title-top',px(titleTop/scale));
   const headingBottom=heading?.getBoundingClientRect().bottom??(hr.top+titleTop+90);
   const desiredTop=headingBottom+scrollY-origin+12;
   const card=activeCard(),cr=card?.getBoundingClientRect();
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
  if(!initialized){progress=clamp(scroll()/Math.max(1,filmTop));initialized=true;}
  if(raf)cancelAnimationFrame(raf);paint(performance.now());visibility();if(inView)play();
 }
 function schedule(){if(!geom)geom=requestAnimationFrame(measure);}
 if(video){
  video.defaultMuted=true;video.muted=true;video.playsInline=true;video.loop=true;video.autoplay=!reduced.matches;
  video.addEventListener('playing',()=>{lastError='';mediaRetry=false;retries=0;cancelRetry();if(!isVisible()||reduced.matches)video.pause();});
  video.addEventListener('pause',retryLater);
  for(const e of ['loadeddata','canplay'])video.addEventListener(e,()=>{lastAttempt=-Infinity;visibility();play();});
  video.addEventListener('error',()=>{console.error('JOY2 V32 media error',video.currentSrc,video.error?.code,video.error?.message);retryLater();});
  // If a browser blocks initial autoplay, retry silently on a real interaction.
  for(const e of ['pointerdown','keydown','touchend'])window.addEventListener(e,()=>play(true),{passive:true});
  document.addEventListener('visibilitychange',()=>{visibility();if(!document.hidden){lastAttempt=-Infinity;play();}});
  reduced.addEventListener('change',()=>{video.autoplay=!reduced.matches;lastAttempt=-Infinity;visibility();queue();});
  if('IntersectionObserver' in window)new IntersectionObserver(()=>{visibility();play();},{threshold:0}).observe(layer);
 }
 window.addEventListener('scroll',()=>{queue();if(inView)play();},{passive:true});window.addEventListener('resize',schedule,{passive:true});window.addEventListener('pageshow',()=>{schedule();play();});desktop.addEventListener('change',schedule);window.addEventListener('load',schedule,{once:true});hero.addEventListener('focusout',queue);
 if('ResizeObserver'in window){const ro=new ResizeObserver(schedule);ro.observe(header);ro.observe(hero);if(heading)ro.observe(heading);}
 // The real card carousel is inserted asynchronously. Watch only direct children; never clone or replace it.
 new MutationObserver(()=>{schedule();queue();}).observe(hero,{childList:true});
 document.fonts?.ready?.then(schedule);measure();
})();
