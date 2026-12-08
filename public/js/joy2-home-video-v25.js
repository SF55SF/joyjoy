/* JOY2_HOME_VIDEO_V26 — inset-to-fullscreen, reversible, without changing cards. */
(()=>{
 const main=document.querySelector('main.joy2-home-video-v25'),hero=main?.querySelector(':scope>.jj-ref-hero'),space=main?.querySelector(':scope>#joy2-video-space-v25'),layer=space?.querySelector('.joy2-video-layer-v25'),header=document.querySelector('body>header.jj-ref-header');
 if(!main||!hero||!space||!layer)return;
 const video=layer.querySelector('video'),heading=hero.querySelector('.jj-hero-left-v2>h1'),subtitle=hero.querySelector('.jj-hero-left-v2>p.joy2-subtitle-aligned-v67');
 const desktop=matchMedia('(min-width:1000px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const body=document.body,root=document.documentElement;
 let h=0,scale=1,origin=0,pending=false,geometryPending=false,attempt=null,lastError='',wasVisible=false;
 const px=n=>Math.max(0,n).toFixed(3)+'px';
 const clamp=n=>Math.min(1,Math.max(0,n));
 const ease=n=>n*n*(3-2*n);
 function visible(){const r=layer.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<(root.clientHeight||innerHeight);}
 function play(){
  if(!video)return;
  if(document.hidden||reduced.matches||!visible()){if(!video.paused)video.pause();return;}
  video.defaultMuted=true;video.muted=true;video.playsInline=true;
  if(!video.paused||attempt)return;
  try{attempt=Promise.resolve(video.play()).then(()=>{lastError='';}).catch(e=>{const message=e.name+': '+e.message;if(lastError!==message&&e.name!=='AbortError'){lastError=message;console.warn('JOY2 video playback:',message);}}).finally(()=>{attempt=null;});}catch(e){console.warn('JOY2 video playback:',e);}
 }
 function checkVisibility(){const now=visible();if(now!==wasVisible){wasVisible=now;play();}}
 function paint(){
  pending=false;
  if(desktop.matches&&h>0){
   const y=Math.max(0,window.scrollY-origin),p=clamp(y/(h*.5));
   // Document top stays at half a viewport; bottom tracks the viewport until it fills it.
   layer.style.height=px(h*(.5+.5*p)/scale);
   const inset=3.5*(1-ease(p));
   body.style.setProperty('--joy2-video-inset',inset.toFixed(4)+'%');
   const alpha=1-ease(clamp((p-.08)/.84));
   body.style.setProperty('--joy2-video-copy-opacity',(reduced.matches?(p>=1?0:1):alpha).toFixed(4));
   body.toggleAttribute('data-joy2-video-copy-hidden-v26',p>=.92);hero.inert=p>=.92;
  }
  checkVisibility();
 }
 function queuePaint(){if(!pending){pending=true;requestAnimationFrame(paint);}}
 function geometry(){
  geometryPending=false;
  if(!desktop.matches){
   if(layer.parentNode!==space)space.append(layer);
   body.removeAttribute('data-joy2-video-desktop-v25');body.removeAttribute('data-joy2-video-copy-hidden-v26');hero.inert=false;
   for(const el of [layer,space]){el.style.removeProperty('height');el.style.removeProperty('top');}
   for(const name of ['--joy2-video-copy-opacity','--joy2-video-copy-top','--joy2-video-inset'])body.style.removeProperty(name);
   const r=body.getBoundingClientRect(),z=body.offsetWidth?r.width/body.offsetWidth:1;
   body.style.setProperty('--joy2-video-beige-height',px((space.getBoundingClientRect().bottom-r.top)/(z||1)));
   checkVisibility();play();return;
  }
  if(layer.parentNode!==body)body.append(layer);
  body.setAttribute('data-joy2-video-desktop-v25','');
  const rect=body.getBoundingClientRect();scale=body.offsetWidth?rect.width/body.offsetWidth:1;if(!Number.isFinite(scale)||scale<=0)scale=1;
  h=root.clientHeight||innerHeight;origin=rect.top+scrollY;
  const half=h*.5;
  layer.style.top=px(half/scale);
  body.style.setProperty('--joy2-video-beige-height',px(h*1.5/scale));
  const from=space.getBoundingClientRect().top+scrollY-origin;
  space.style.height=px(Math.max(0,h*1.5-from)/scale);
  // Preserve V25 typography and CTA position; only adjust existing headline/subtitle.
  body.style.setProperty('--joy2-video-copy-top','0px');
  if(heading&&subtitle&&header){
   const a=heading.getBoundingClientRect(),b=subtitle.getBoundingClientRect(),head=header.getBoundingClientRect();
   if(a.height>0&&b.height>0){const baseline=origin-scrollY+half;const safe=Math.min(0,Math.max(Math.min(0,baseline-20-b.bottom),head.bottom+12-a.top));body.style.setProperty('--joy2-video-copy-top',(safe/scale).toFixed(3)+'px');}
  }
  paint();play();
 }
 function schedule(){if(!geometryPending){geometryPending=true;requestAnimationFrame(geometry);}}
 if(video){
  video.defaultMuted=true;video.muted=true;video.playsInline=true;video.autoplay=!reduced.matches;video.loop=true;
  for(const e of ['loadeddata','canplay'])video.addEventListener(e,play);
  video.addEventListener('error',()=>console.error('JOY2 video resource:',video.currentSrc,video.error?.code,video.error?.message));
  // A user gesture retries autoplay when the browser's policy blocked the initial request.
  for(const e of ['pointerdown','keydown','touchend'])window.addEventListener(e,play,{passive:true});
  document.addEventListener('visibilitychange',play);
  reduced.addEventListener('change',()=>{video.autoplay=!reduced.matches;paint();play();});
  if('IntersectionObserver'in window)new IntersectionObserver(()=>{checkVisibility();play();},{threshold:0.01}).observe(layer);
 }
 window.addEventListener('scroll',queuePaint,{passive:true});window.addEventListener('resize',schedule,{passive:true});window.addEventListener('pageshow',schedule);desktop.addEventListener('change',schedule);window.addEventListener('load',schedule,{once:true});
 if('ResizeObserver'in window){const ro=new ResizeObserver(schedule);for(const el of [header,hero,heading,subtitle])if(el)ro.observe(el);}
 document.fonts?.ready?.then(schedule);schedule();
})();
