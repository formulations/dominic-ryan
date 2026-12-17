/* Personal Message only. Preserve original geometry and never cover the header. */
(() => {
  'use strict';
  const banner=document.querySelector('.dr-private-banner');
  if(!banner||getComputedStyle(banner).getPropertyValue('--dr-private-banner-css').trim()!=='ready')return;
  const root=document.documentElement;
  const header=document.querySelector('.site-shell > .header');
  let queued=false,observedOverlay=null,wasBlocked=true;
  const overlayObserver=new MutationObserver(queue);
  banner.hidden=false;
  function paint(){
    queued=false;
    const y=Math.max(0,window.scrollY||root.scrollTop||0);
    const h=banner.offsetHeight;
    // Measure the live header, including the desktop envelope/location group.
    const tops=header?Array.from(header.children).filter(el=>el.getClientRects().length).map(el=>el.getBoundingClientRect().top):[];
    const headerTop=tops.length?Math.min(...tops):h-y;
    // Hold at top only while clearance allows; then retreat with the header.
    // No transition on transform/scroll opacity: no lag or logo intersection.
    const offset=Math.min(0,headerTop-h);
    const visible=Math.max(0,Math.min(1,(h+offset)/Math.max(1,h)));
    const t=Math.min(1,y/Math.max(1,h));
    const opacity=Math.min(visible,1-t*t*(3-2*t));
    banner.style.setProperty('--dr-private-banner-offset',`${offset}px`);
    banner.style.setProperty('--dr-private-banner-opacity',String(opacity));
    banner.classList.toggle('is-faded',opacity===0);
    const overlay=document.querySelector('.dr-contact-overlay');
    if(overlay!==observedOverlay){overlayObserver.disconnect();if(overlay)overlayObserver.observe(overlay,{attributes:true,attributeFilter:['class']});observedOverlay=overlay;}
    const blocked=root.classList.contains('dr-home-intro-pending')||root.classList.contains('dr-envelope-pending')||document.body.classList.contains('dr-envelope-active')||!!document.querySelector('#dr-envelope-experience,.dr-contact-overlay.is-open');
    banner.classList.toggle('is-ready',!blocked);
    if(blocked||y>0)banner.classList.remove('is-revealing');
    else if(wasBlocked&&opacity===1)banner.classList.add('is-revealing');
    wasBlocked=blocked;
    banner.inert=blocked||opacity===0;
  }
  function queue(){if(!queued){queued=true;requestAnimationFrame(paint);}}
  banner.addEventListener('animationend',()=>banner.classList.remove('is-revealing'));
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue,{passive:true});
  window.addEventListener('pageshow',queue);
  const observer=new MutationObserver(queue);
  observer.observe(root,{attributes:true,attributeFilter:['class']});
  observer.observe(document.body,{attributes:true,attributeFilter:['class'],childList:true});
  if(header&&typeof ResizeObserver==='function')new ResizeObserver(queue).observe(header);
  paint();
})();
