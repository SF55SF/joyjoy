/* JOY2_HOME_VIDEO_V25 — keep V18 card/layout ownership; independent video layer. */
(()=>{
 const main=document.querySelector('main.joy2-home-video-v25'),hero=main?.querySelector(':scope>.jj-ref-hero'),space=main?.querySelector(':scope>#joy2-video-space-v25'),layer=space?.querySelector('.joy2-video-layer-v25'),header=document.querySelector('body>header.jj-ref-header');
 if(!main||!hero||!space||!layer)return;
 const video=layer.querySelector('video'),heading=hero.querySelector('.jj-hero-left-v2>h1'),subtitle=hero.querySelector('.jj-hero-left-v2>p.joy2-subtitle-aligned-v67');
 const desktop=matchMedia('(min-width:1000px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let h=0,scale=1,origin=0,pending=false,geometryPending=false,visible=false;
 const body=document.body,root=document.documentElement;
 const px=n=>Math.max(0,n).toFixed(3)+'px';
 const scrollTop=()=>Math.max(0,window.scrollY-origin);
 function paint(){
  pending=false;
  if(!desktop.matches)return;
  const y=scrollTop(),progress=Math.min(1,y/Math.max(1,h*.5));
  layer.style.height=px(h*(.5+.5*progress)/scale);
  // Fade only while leaving the first screen; header, card, and form retain their original DOM.
  const alpha=reduced.matches?1:Math.max(0,1-Math.max(0,progress-.24)/.76);
  body.style.setProperty('--joy2-video-copy-opacity',alpha.toFixed(3));
 }
 function queuePaint(){if(!pending){pending=true;requestAnimationFrame(paint);}}
 function geometry(){
  geometryPending=false;
  if(!desktop.matches){
   if(layer.parentNode!==space)space.append(layer);
   body.removeAttribute('data-joy2-video-desktop-v25');
   for(const el of [layer,space]){el.style.removeProperty('height');el.style.removeProperty('top');}
   for(const name of ['--joy2-video-copy-opacity','--joy2-video-copy-top'])body.style.removeProperty(name);
   const r=body.getBoundingClientRect(),z=body.offsetWidth?r.width/body.offsetWidth:1;
   body.style.setProperty('--joy2-video-beige-height',px((space.getBoundingClientRect().top-r.top)/(z||1)));
   return;
  }
  if(layer.parentNode!==body)body.append(layer);
  body.setAttribute('data-joy2-video-desktop-v25','');
  const rect=body.getBoundingClientRect();
  scale=body.offsetWidth?rect.width/body.offsetWidth:1;if(!Number.isFinite(scale)||scale<=0)scale=1;
  h=root.clientHeight||innerHeight;origin=rect.top+scrollY;
  const half=h*.5;
  layer.style.top=px(half/scale);
  body.style.setProperty('--joy2-video-beige-height',px(half/scale));
  // Reserve precisely the remaining part of the 100%-height video in normal document flow.
  const from=space.getBoundingClientRect().top+scrollY-origin;
  const desired=h*1.5;
  space.style.height=px(Math.max(0,desired-from)/scale);
  // Keep the existing font sizes and button positions. Move title and subtitle as one unit.
  body.style.setProperty('--joy2-video-copy-top','0px');
  if(heading&&subtitle&&header){
   const a=heading.getBoundingClientRect(),b=subtitle.getBoundingClientRect(),head=header.getBoundingClientRect();
   if(a.height>0&&b.height>0){
    const baseline=origin-scrollY+half;
    const minTop=head.bottom+12;
    const wanted=Math.min(0,baseline-20-b.bottom);
    const safe=Math.min(0,Math.max(wanted,minTop-a.top));
    body.style.setProperty('--joy2-video-copy-top',(safe/scale).toFixed(3)+'px');
   }
  }
  paint();
 }
 function schedule(){if(!geometryPending){geometryPending=true;requestAnimationFrame(geometry);}}
 function play(){if(!video)return;if(reduced.matches||document.hidden||!visible){video.pause();return;}video.muted=true;video.play().catch(()=>{});}
 if(video){
  video.muted=true;
  if('IntersectionObserver'in window){const io=new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);play();},{threshold:0.01});io.observe(layer);}else{visible=true;play();}
  reduced.addEventListener('change',play);document.addEventListener('visibilitychange',play);
 }
 window.addEventListener('scroll',queuePaint,{passive:true});window.addEventListener('resize',schedule,{passive:true});window.addEventListener('pageshow',schedule);desktop.addEventListener('change',schedule);window.addEventListener('load',schedule,{once:true});
 if('ResizeObserver'in window){const ro=new ResizeObserver(schedule);for(const el of [header,hero,heading,subtitle])if(el)ro.observe(el);}
 document.fonts?.ready?.then(schedule);schedule();
})();
