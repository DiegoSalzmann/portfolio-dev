(() => {
 const root=document.documentElement, reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 const navLinks=[...document.querySelectorAll('.site-nav a[href^="#"]')];
 const steps=[...document.querySelectorAll('.journey-step')];
 function setScene(index){steps.forEach((step,i)=>step.classList.toggle('is-active',i===index));document.querySelectorAll('[data-scene-panel]').forEach((panel,i)=>panel.classList.toggle('scene-active',i===index));document.querySelectorAll('.stage-progress i').forEach((p,i)=>p.classList.toggle('active',i<=index));const counter=document.querySelector('#stage-counter');if(counter)counter.textContent=String(index+1).padStart(2,'0')+' / 03';}
 if(!reduce.matches&&'IntersectionObserver' in window){
  root.classList.add('js-motion');
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.08});
  document.querySelectorAll('.reveal').forEach(e=>observer.observe(e));
  document.querySelectorAll('.project').forEach((e,i)=>{e.classList.add('reveal-card');e.style.setProperty('--delay',String((i%3)*90)+'ms');observer.observe(e)});
  const visual=document.querySelector('.hero-visual');
  if(visual&&window.matchMedia('(pointer:fine)').matches){visual.addEventListener('pointermove',event=>{const r=visual.getBoundingClientRect();let x=(event.clientX-r.left)/r.width-.5,y=(event.clientY-r.top)/r.height-.5;visual.style.setProperty('--ry',String(x*9)+'deg');visual.style.setProperty('--rx',String(-y*9)+'deg');});visual.addEventListener('pointerleave',()=>{visual.style.setProperty('--ry','0deg');visual.style.setProperty('--rx','0deg');});}
 }
 const sticky=document.querySelector('.journey-sticky');
 const header=document.querySelector('.site-header');
 let queued=false, lastScene=-1;
 function update(){queued=false;const viewport=window.innerHeight,center=viewport*.55;if(steps.length){
   const cap=header.getBoundingClientRect().height+10;
   const stacked=getComputedStyle(sticky).order==='-1';
   const target=stacked ? Math.min(viewport-24,(viewport+cap+sticky.offsetHeight)*.5) : center;
   let nearest=0,best=Infinity;steps.forEach((step,i)=>{const r=step.getBoundingClientRect(),distance=Math.abs(r.top+r.height/2-target);if(distance<best){best=distance;nearest=i}});if(nearest!==lastScene){setScene(nearest);lastScene=nearest;}}
  let active='';navLinks.forEach(link=>{const section=document.querySelector(link.getAttribute('href'));if(section){const r=section.getBoundingClientRect();if(r.top<=center&&r.bottom>=center)active=link.getAttribute('href');}});navLinks.forEach(link=>link.getAttribute('href')===active?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'));
  if(!reduce.matches&&!CSS.supports('animation-timeline','scroll()')){const p=document.querySelector('.scroll-progress'),total=root.scrollHeight-window.innerHeight;if(p)p.style.transform='scaleX('+Math.min(1,Math.max(0,total?window.scrollY/total:0))+')';}
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(update);}}
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);schedule();
 document.querySelectorAll('[data-demo]').forEach(button=>button.addEventListener('click',()=>{const tab=document.querySelector('.lab-nav [data-view="'+button.dataset.demo+'"]');if(tab){tab.click();document.querySelector('#laboratorio').scrollIntoView({behavior:reduce.matches?'auto':'smooth'});tab.focus({preventScroll:true});}}));
})();