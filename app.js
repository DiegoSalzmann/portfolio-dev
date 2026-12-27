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
function mountQueues(){
 panel.innerHTML='<h2>Queue Monitor</h2><p>Estimativa baseada na quantidade, número de pessoas, tempo médio por item e ocupação. Sem conexão com dados reais.</p><label>Fila<select id="queue"><option value="all">Todas</option>'+queues.map((q,i)=>'<option value="'+i+'">'+q.name+'</option>').join('')+'</select></label><div id="monitor"></div>';
 const select=document.querySelector('#queue');
 function draw(){
  const items=select.value==='all'?queues:[queues[Number(select.value)]];
  const total=items.reduce((s,q)=>s+q.pending,0),agents=items.reduce((s,q)=>s+q.agents,0);
  document.querySelector('#monitor').innerHTML='<div class="cards"><div class="card"><small>Itens pendentes</small><strong>'+total+'</strong></div><div class="card"><small>Pessoas</small><strong>'+agents+'</strong></div></div><div class="table-wrap"><table><thead><tr><th>Fila</th><th>Pendentes</th><th>Estimativa (min)</th></tr></thead><tbody>'+items.map(q=>'<tr><td>'+q.name+'</td><td>'+q.pending+'</td><td>'+forecastMinutes(q.pending,q.agents,q.seconds,q.occupancy)+'</td></tr>').join('')+'</tbody></table></div>';
 }
 select.addEventListener('change',draw);draw();
}
function mountSampling(){
 panel.innerHTML='<h2>Quality Sampler</h2><p>Selecione uma categoria e extraia uma amostra sem duplicatas dos 24 registros demonstrativos.</p><form id="sampler"><label>Categoria<select name="category"><option>Todos</option><option>Cadastro</option><option>Pedido</option><option>Registro</option></select></label><label>Quantidade<input name="count" type="number" min="1" max="24" value="5" required></label><button class="primary">Gerar amostra</button></form><div id="sample"></div>';
 document.querySelector('#sampler').addEventListener('submit',e=>{
  e.preventDefault();const f=new FormData(e.currentTarget);const result=sampleByCategory(sampleItems,f.get('category'),Number(f.get('count')));
  document.querySelector('#sample').innerHTML='<p>'+result.length+' registros selecionados.</p><ul>'+result.map(x=>'<li>'+x.id+' — '+x.category+'</li>').join('')+'</ul>';
 });
}
const views={calibration:mountCalibration,queues:mountQueues,sampling:mountSampling};
document.querySelectorAll('.lab-nav button').forEach(btn=>btn.addEventListener('click',()=>{
 document.querySelectorAll('.lab-nav button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));views[btn.dataset.view]();
}));
mountCalibration();
