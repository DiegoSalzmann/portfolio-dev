(() => {
 const root = document.documentElement;
 if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
   root.classList.add('js-motion');
   const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.08});
   document.querySelectorAll('.reveal').forEach(section=>observer.observe(section));
 }
 document.querySelectorAll('[data-demo]').forEach(button=>button.addEventListener('click',()=>{
   const tab=document.querySelector('.lab-nav [data-view="'+button.dataset.demo+'"]');
   if(tab){tab.click();document.querySelector('#laboratorio').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});tab.focus({preventScroll:true});}
 }));
})();