/* Fixed geometry, independent scroll-driven opacity. No existing layout changes. */
(() => {
  'use strict';
  const banner=document.querySelector('.dr-private-banner');
  if(!banner||getComputedStyle(banner).getPropertyValue('--dr-private-banner-css').trim()!=='ready')return;
  banner.hidden=false;
  const root=document.documentElement;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let queued=false,observedOverlay=null;
  const overlayObserver=new MutationObserver(queue);
  function paint(){
    queued=false;
    const y=Math.max(0,window.scrollY||root.scrollTop||0);
    const t=Math.min(1,y/120);
    const opacity=reduced.matches?(y<120?1:0):1-t*t*(3-2*t);
    banner.style.setProperty('--dr-private-banner-opacity',String(opacity));
    banner.classList.toggle('is-faded',opacity===0);
    const overlay=document.querySelector('.dr-contact-overlay');
    if(overlay!==observedOverlay){overlayObserver.disconnect();if(overlay)overlayObserver.observe(overlay,{attributes:true,attributeFilter:['class']});observedOverlay=overlay;}
    const blocked=root.classList.contains('dr-home-intro-pending')||root.classList.contains('dr-envelope-pending')||document.body.classList.contains('dr-envelope-active')||!!document.querySelector('#dr-envelope-experience,.dr-contact-overlay.is-open');
    banner.classList.toggle('is-ready',!blocked);
    banner.inert=blocked||opacity===0;
  }
  function queue(){if(!queued){queued=true;requestAnimationFrame(paint);}}
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue,{passive:true});
  window.addEventListener('pageshow',queue);
  reduced.addEventListener?.('change',queue);
  const observer=new MutationObserver(queue);
  observer.observe(root,{attributes:true,attributeFilter:['class']});
  observer.observe(document.body,{attributes:true,attributeFilter:['class'],childList:true});
  paint();
})();
