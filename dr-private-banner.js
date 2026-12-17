/* Personal Message: opacity only; natural document scroll, no sticky/collapse. */
(() => {
  'use strict';
  const banner=document.querySelector('.dr-private-banner');
  if(!banner)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let queued=false,last=-1;
  function paint(){
    queued=false;
    const height=banner.offsetHeight;
    const t=height?Math.max(0,Math.min(1,window.scrollY/height)):0;
    const opacity=reduced.matches?1:1-t*t*(3-2*t);
    if(opacity!==last){banner.style.setProperty('--dr-private-banner-opacity',String(opacity));last=opacity;}
  }
  function queue(){
    if(queued)return;
    queued=true;
    (window.drRequestScrollFrame||window.requestAnimationFrame.bind(window))(paint);
  }
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue,{passive:true});
  window.addEventListener('pageshow',queue);
  if(reduced.addEventListener)reduced.addEventListener('change',queue);
  if(window.ResizeObserver)new ResizeObserver(queue).observe(banner);
  paint();
})();
