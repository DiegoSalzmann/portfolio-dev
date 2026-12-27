import {grade,forecastMinutes,sampleByCategory} from './core.js';
const panel=document.querySelector('#panel');
const cases=[
{id:'one',question:'Um formulário aceita um e-mail inválido. Como classificar?',options:['Melhoria visual','Falha de validação','Sem problema'],answer:'Falha de validação'},
{id:'two',question:'O sistema salva duas tarefas após um único clique. Qual o problema?',options:['Duplicidade','Acessibilidade','Sem problema'],answer:'Duplicidade'},
{id:'three',question:'Uma mensagem de erro não informa como corrigir a entrada.',options:['Experiência do usuário','Rendimento do servidor','Sem problema'],answer:'Experiência do usuário'}
];
const queues=[{name:'Revisão de cadastros',pending:210,agents:5,seconds:45,occupancy:.85},{name:'Verificação de pedidos',pending:96,agents:3,seconds:60,occupancy:.8},{name:'Auditoria de registros',pending:45,agents:2,seconds:100,occupancy:.9}];
const sampleItems=Array.from({length:24},(_,i)=>({id:'QA-'+String(i+1).padStart(3,'0'),category:['Cadastro','Pedido','Registro'][i%3]}));
let answers={};
function mountCalibration(){
 panel.innerHTML='<h2>Calibration Lab</h2><p>Avalie três situações fictícias de qualidade de software.</p><form id="quiz">'+cases.map(c=>'<fieldset><legend>'+c.question+'</legend>'+c.options.map(o=>'<label><input type="radio" name="'+c.id+'" value="'+o+'" required> '+o+'</label>').join('')+'</fieldset>').join('')+'<button class="primary">Ver resultado</button></form><div id="result"></div>';
 const form=document.querySelector('#quiz');
 form.addEventListener('submit',e=>{
  e.preventDefault();answers=Object.fromEntries(new FormData(form));const r=grade(cases,answers);
  document.querySelector('#result').innerHTML='<div class="cards"><div class="card"><small>Precisão</small><strong>'+r.percent+'%</strong></div><div class="card"><small>Experiência</small><strong>'+r.xp+' XP</strong></div></div>'+r.results.map((x,i)=>'<p class="'+(x.passed?'good':'bad')+'">Caso '+(i+1)+': '+(x.passed?'Correto':'Revisar — resposta correta: '+x.correct)+'</p>').join('');
 });
}
// Keep the form's native value, with a keyboard-operable popup for both filters.
function picker(select, id) {
  const label=select.parentElement;
  const container=document.createElement('div');
  container.className='pick';
  const title=document.createElement('span');
  title.id=id+'-title';
  title.textContent=label.firstChild.textContent;
  const trigger=document.createElement('button');
  trigger.type='button';
  trigger.setAttribute('role','combobox');
  trigger.setAttribute('aria-labelledby',title.id);
  trigger.setAttribute('aria-controls',id+'-list');
  trigger.setAttribute('aria-haspopup','listbox');
  const list=document.createElement('div');
  list.id=id+'-list';
  list.setAttribute('role','listbox');
  list.setAttribute('aria-labelledby',title.id);
  select.hidden=true;
  label.replaceWith(container);
  container.append(title,select,trigger,list);
  let index=0, typed='', lastTyped=0;
  const options=[...select.options].map((item,i)=>{
    const opt=document.createElement('div');
    opt.id=id+'-option-'+i;
    opt.textContent=item.text;
    opt.setAttribute('role','option');
    opt.addEventListener('pointerdown',e=>e.preventDefault());
    opt.addEventListener('click',()=>commit(i));
    list.append(opt);
    return opt;
  });
  function close(){
    list.hidden=true;
    trigger.textContent=select.options[select.selectedIndex].text;
    trigger.setAttribute('aria-expanded','false');
    trigger.removeAttribute('aria-activedescendant');
    options.forEach((o,i)=>o.setAttribute('aria-selected',String(i===select.selectedIndex)));
  }
  function show(i){
    index=(i+options.length)%options.length;
    list.hidden=false;
    trigger.setAttribute('aria-expanded','true');
    trigger.setAttribute('aria-activedescendant',options[index].id);
    options.forEach((o,n)=>o.classList.toggle('current',n===index));
    const bounds=trigger.getBoundingClientRect();
    list.classList.toggle('above',innerHeight-bounds.bottom<list.offsetHeight+12 && bounds.top>list.offsetHeight+86);
    options[index].scrollIntoView({block:'nearest',behavior:'instant'});
  }
  function commit(i){
    select.selectedIndex=i;
    close();
    select.dispatchEvent(new Event('change',{bubbles:true}));
    trigger.focus({preventScroll:true});
  }
  trigger.onclick=()=>{trigger.focus({preventScroll:true});list.hidden?show(select.selectedIndex):close();};
  trigger.onblur=close;
  trigger.onkeydown=e=>{
    const k=e.key;
    if(k==='Tab'){close();return;}
    if(k==='Escape'){close();return;}
    if(k==='Enter'||k===' '){
      e.preventDefault();list.hidden?show(select.selectedIndex):commit(index);return;
    }
    if(['ArrowDown','ArrowUp','Home','End'].includes(k)){
      e.preventDefault();
      const start=list.hidden?select.selectedIndex:index;
      show(k==='Home'?0:k==='End'?options.length-1:start+(k==='ArrowDown'?1:-1));
    }else if(k.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
      const now=Date.now();
      typed=(now-lastTyped<650?typed:'')+k.toLocaleLowerCase();
      lastTyped=now;
      const i=options.findIndex(o=>o.textContent.toLocaleLowerCase().startsWith(typed));
      if(i>=0)show(i);
    }
  };
  close();
}
function mountQueues(){
 panel.innerHTML='<h2>Queue Monitor</h2><p>Estimativa baseada na quantidade, número de pessoas, tempo médio por item e ocupação. Sem conexão com dados reais.</p><label>Fila<select id="queue"><option value="all">Todas</option>'+queues.map((q,i)=>'<option value="'+i+'">'+q.name+'</option>').join('')+'</select></label><div id="monitor"></div>';
 const select=document.querySelector('#queue');
 function draw(){
  const items=select.value==='all'?queues:[queues[Number(select.value)]];
  const total=items.reduce((s,q)=>s+q.pending,0),agents=items.reduce((s,q)=>s+q.agents,0);
  document.querySelector('#monitor').innerHTML='<div class="cards"><div class="card"><small>Itens pendentes</small><strong>'+total+'</strong></div><div class="card"><small>Pessoas</small><strong>'+agents+'</strong></div></div><div class="table-wrap"><table><thead><tr><th>Fila</th><th>Pendentes</th><th>Estimativa (min)</th></tr></thead><tbody>'+items.map(q=>'<tr><td>'+q.name+'</td><td>'+q.pending+'</td><td>'+forecastMinutes(q.pending,q.agents,q.seconds,q.occupancy)+'</td></tr>').join('')+'</tbody></table></div>';
 }
 select.addEventListener('change',draw);picker(select,'queue-filter');draw();
}
function mountSampling(){
 panel.innerHTML='<h2>Quality Sampler</h2><p>Selecione uma categoria e extraia uma amostra sem duplicatas dos 24 registros demonstrativos.</p><form id="sampler"><label>Categoria<select name="category"><option>Todos</option><option>Cadastro</option><option>Pedido</option><option>Registro</option></select></label><div class="amount"><label for="amount">Quantidade</label><div class="amount-field"><input id="amount" name="count" type="text" inputmode="numeric" maxlength="2" pattern="[0-9]{1,2}" value="5" aria-describedby="limit" required><span id="limit"></span></div></div><button class="primary">Gerar amostra</button></form><div id="sample"></div>';
 const category=panel.querySelector('select');
 picker(category,'category-filter');
 const amount=panel.querySelector('#amount');
 function validate(){
   const max=sampleItems.filter(x=>category.value==='Todos'||category.value===x.category).length;
   panel.querySelector('#limit').textContent='de '+max;
   const n=Number(amount.value);
   amount.setCustomValidity(Number.isInteger(n)&&n>=1&&n<=max?'':'Informe uma quantidade entre 1 e '+max+'.');
   panel.querySelector('#sample').replaceChildren();
 }
 category.onchange=validate;
 amount.oninput=validate;
 validate();
 document.querySelector('#sampler').addEventListener('submit',e=>{
  e.preventDefault();const f=new FormData(e.currentTarget);const result=sampleByCategory(sampleItems,f.get('category'),Number(f.get('count')));
  document.querySelector('#sample').innerHTML='<p>'+result.length+(result.length===1?' registro selecionado.':' registros selecionados.')+'</p><ul>'+result.map(x=>'<li>'+x.id+' — '+x.category+'</li>').join('')+'</ul>';
 });
}
const views={calibration:mountCalibration,queues:mountQueues,sampling:mountSampling};
document.querySelectorAll('.lab-nav button').forEach(btn=>btn.addEventListener('click',()=>{
 document.querySelectorAll('.lab-nav button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));views[btn.dataset.view]();
}));
mountCalibration();
