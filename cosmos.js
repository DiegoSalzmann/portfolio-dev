(() => {
  const hero = document.querySelector('.hero-visual');
  const canvas = document.querySelector('#cosmos');
  const ctx = canvas.getContext('2d');
  const dialog = document.querySelector('#detail');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const pause = hero.querySelector('.pause-orbit');
  const topics = [
    ['Desenvolvimento','JavaScript & React','Na agenda, usei React e TypeScript para organizar compromissos. No Queue Monitor, o JavaScript recalcula a previsão de término conforme você filtra as filas.', 'Testar o Queue Monitor','queues'],
    ['Qualidade','6 testes aprovados','Os testes automatizados cobrem a correção das respostas, a previsão de tempo e a seleção de amostras sem repetição. Experimente avaliar três situações no Calibration Lab.', 'Abrir o Calibration Lab','calibration'],
    ['Automação','Integração de dados','Criei uma rotina que filtra registros por categoria, remove identificadores repetidos e sorteia uma amostra. Experimente com os dados fictícios do laboratório.', 'Gerar uma amostra','sampling']
  ];
  const cards = [...hero.querySelectorAll('.satellite')];
  let selected = 0, paused = reduce.matches, visible = false, frame = 0, previous = 0, time = 0;
  cards.forEach((button,i) => button.addEventListener('click', () => {
    selected = i;
    const [category,title,body,action] = topics[i];
    dialog.querySelector('.kicker').textContent = category;
    dialog.querySelector('h2').textContent = title;
    dialog.querySelector('.description').textContent = body;
    dialog.querySelector('#try-demo').textContent = action + ' ↗';
    const anchor = button.getBoundingClientRect();
    dialog.showModal();
    const dest = dialog.getBoundingClientRect();
    if (!reduce.matches) dialog.animate([
      {transform:'translate('+(anchor.left+anchor.width/2-dest.left-dest.width/2)+'px,'+(anchor.top+anchor.height/2-dest.top-dest.height/2)+'px) scale(.36)',opacity:.2},
      {transform:'translate(0,0) scale(1)',opacity:1}
    ],{duration:410,easing:'cubic-bezier(.16,.9,.24,1)'});
    update();
  }));
  dialog.querySelector('.close-detail').onclick = () => dialog.close();
  dialog.onclick = e => {
    const b = dialog.getBoundingClientRect();
    if (e.target === dialog && (e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom)) dialog.close();
  };
  dialog.addEventListener('close',update);
  dialog.querySelector('#try-demo').onclick = () => {
    dialog.close();
    document.querySelector('[data-demo="'+topics[selected][4]+'"]').click();
  };

  // A rotating, seamless cloud texture mapped onto a lit sphere.
  const tau = Math.PI*2, size=384, columns=1024;
  const globe = document.createElement('canvas');
  globe.width=globe.height=size;
  const g=globe.getContext('2d'), pixels=g.createImageData(size,size);
  const colors=new Uint32Array(pixels.data.buffer), uv=new Int32Array(size*size);
  const atlas=new Uint32Array(columns*size);
  let seed=827;
  function random(){seed=seed*16807%2147483647;return seed/2147483647;}
  const knots=Float32Array.from({length:65536},random);
  function noise(x,y) {
    const a=Math.floor(x), b=Math.floor(y);
    const k=((b&255)<<8), n=((b+1)&255)<<8, l=a&255,r=(a+1)&255;
    let f=x-a,h=y-b; f=f*f*(3-2*f);h=h*h*(3-2*h);
    return (knots[k+l]*(1-f)+knots[k+r]*f)*(1-h)+(knots[n+l]*(1-f)+knots[n+r]*f)*h;
  }
  const stops=[[7,12,42],[24,32,89],[49,58,153],[92,110,218],[97,208,237],[205,255,251]];
  const palette=Array.from({length:256},(_,j)=>{
    const p=j/255*4.999,a=Math.floor(p), f=p-a;
    return stops[a].map((v,i)=>Math.round(v*(1-f)+stops[a+1][i]*f));
  });
  for(let y=0;y<size;y++){
    const v=(y+.5)/size*2-1, lat=Math.asin(v), span=Math.sqrt(1-v*v);
    for(let x=0;x<size;x++){
      const u=((x+.5)/size*2-1)/span;
      uv[y*size+x]=Math.abs(u)>1 ? -1 : Math.round(columns*(.5+Math.asin(u)/tau));
    }
    for(let x=0;x<columns;x++){
      const a=x*tau/columns, p=4*Math.sin(a), q=lat*9+Math.cos(a)*1.4;
      const swirl=noise(p,q)*1.6+noise(p*2.8,q*3)*.55+noise(p*7,q*9)*.18;
      const z=lat*10+swirl+Math.sin(a*3+lat)*.28;
      const t=.43+.14*Math.sin(z*3)+.086*Math.sin(z*12)+.035*Math.cos(z*34)+.27*(noise(p*4,z*12)-.5)+.36*(noise(p,z)-.5)+.06*random();
      const [r,b,c]=palette[Math.max(0,Math.min(255,Math.floor(t*255)))];
      atlas[y*columns+x]=(255<<24)|(c<<16)|(b<<8)|r;
    }
  }
  function spin(t){
    const offset=Math.floor(t*24);
    for(let i=0;i<colors.length;i++) if(uv[i]>=0) colors[i]=atlas[(i/size|0)*columns+((uv[i]+offset)&1023)];
    g.putImageData(pixels,0,0);
  }
  const stars=Array.from({length:200},()=>[random(),random(),random(),random()*tau]);
  const orbits=[
    [1.94,.41,-.38, .27, 2.55,.106,'#6cf9eb','#107cb5'],
    [1.61,.61, .92,-.34, 4.84,.079,'#e7deff','#7f67e7'],
    [1.81,.31,-1.13,.20, .4,.054,'#a2deff','#336dce']
  ];
  let w,h,dpr,R;
  function resize(){
    w=canvas.clientWidth; h=canvas.clientHeight;
    dpr=Math.min(2,devicePixelRatio); canvas.width=w*dpr;canvas.height=h*dpr;
    R=Math.min(w*.237,h*.253);
    hero.style.setProperty('--radius',R+'px');
    draw();
  }
  function ball(x,y,r,fill){
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=fill;ctx.fill();
  }
  function halo(x,y,r,color){
    const grad=ctx.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,color);grad.addColorStop(1,'transparent');ball(x,y,r,grad);
  }
  function ring([distance,ratio,tilt,speed,start,r,hi,lo],front){
    const a=distance*R,b=a*ratio,angle=time*speed+start;
    ctx.save();ctx.rotate(tilt);
    const begin=front?0:Math.PI;
    ctx.beginPath();ctx.ellipse(0,0,a,b,0,begin,begin+Math.PI);
    ctx.lineWidth=front?1:.8;ctx.strokeStyle=hi+(front?'67':'42');ctx.stroke();
    if((Math.sin(angle)>=0)===front){
      const x=a*Math.cos(angle),y=b*Math.sin(angle),radius=r*R*(1+.22*Math.sin(angle));
      for(let j=28;j>0;j--){
        const p=angle-j*Math.sign(speed)*.014;
        ctx.globalAlpha=(1-j/29)*.62;ball(Math.cos(p)*a,Math.sin(p)*b,1.45-j*.04,hi);
      }
      ctx.globalAlpha=1;
      halo(x,y,radius*2.6,lo+'cc');
      const light=ctx.createRadialGradient(x-radius*.38,y-radius*.5,0,x,y,radius);
      light.addColorStop(0,'#fff');light.addColorStop(.26,hi);light.addColorStop(.75,lo);light.addColorStop(1,'#101633');
      ball(x,y,radius,light);
    }
    ctx.restore();
  }
  function draw(){
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    ctx.translate(w/2,h/2);
    halo(0,0,R*2.45,'#4435bfaa');halo(-R*.5,-R*.42,R*1.64,'#2379bb91');
    stars.forEach(([x,y,z,phase])=>{
      const px=((x+time*.002*(1+z*3))%1-.5)*w,py=(y-.5)*h;
      ctx.globalAlpha=.48+.32*Math.cos(phase+time*(.6+z));
      if(z>.91)halo(px,py,4,'#85d9ffbb');
      ball(px,py,.35+z*z*.95,z>.7?'#9aeaff':'#d6d4ff');
    });
    ctx.globalAlpha=1;
    orbits.forEach(o=>ring(o,false));
    spin(time);
    ctx.save();ctx.rotate(-.32);
    ctx.shadowColor='#699bff';ctx.shadowBlur=R*.24;
    ctx.drawImage(globe,-R,-R,2*R,2*R);ctx.shadowBlur=0;
    const shade=ctx.createRadialGradient(-R*.35,-R*.72,0,0,0,R*1.06);
    for(const [p,c] of [[0,'#d2fcff44'],[.26,'#14276b22'],[.52,'#060e39a9'],[.82,'#080d30ed'],[1,'#080921fe']])shade.addColorStop(p,c);
    ball(0,0,R,shade);
    const edge=ctx.createRadialGradient(0,0,R*.77,0,0,R);
    edge.addColorStop(0,'transparent');edge.addColorStop(.86,'#699eff28');edge.addColorStop(1,'#a1faffaa');ball(0,0,R,edge);
    ctx.restore();
    orbits.forEach(o=>ring(o,true));
  }
  function animate(now){
    if(now-previous>=32){
      time+=Math.min(64,now-previous)/1000;previous=now;draw();
    }
    frame=requestAnimationFrame(animate);
  }
  function update(){
    cancelAnimationFrame(frame);
    const stop=paused||!visible||document.hidden||dialog.open;
    hero.classList.toggle('still',stop);
    pause.title=paused?'Iniciar animação':'Pausar animação';
    pause.setAttribute('aria-label',pause.title);
    pause.classList.toggle('paused',paused);
    if(!stop){previous=performance.now();frame=requestAnimationFrame(animate);}
  }
  pause.onclick=()=>{paused=!paused;update();};
  reduce.addEventListener('change',()=>{paused=reduce.matches;update();});
  document.addEventListener('visibilitychange',update);
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;update();}).observe(hero);
  resize();update();
})();