// Regras de negócio independentes da interface e dos dados de demonstração.
export function grade(cases, answers) {
  if (!Array.isArray(cases) || !answers || typeof answers !== 'object') throw new TypeError('Entrada inválida');
  const results = cases.map(c => ({id:c.id, selected:answers[c.id], correct:c.answer, passed:answers[c.id]===c.answer}));
  const correct = results.filter(r=>r.passed).length;
  return {correct,total:results.length,percent:results.length?Math.round(correct/results.length*100):0,xp:correct*10,results};
}
export function forecastMinutes(pending, agents, secondsPerItem, occupancy=1) {
  if (![pending,agents,secondsPerItem,occupancy].every(Number.isFinite)||pending<0||agents<=0||secondsPerItem<=0||occupancy<=0||occupancy>1) return null;
  return Math.ceil(pending*secondsPerItem/(agents*occupancy*60));
}
export function sampleByCategory(items, category, count, random=Math.random) {
  if (!Number.isInteger(count)||count<0) throw new RangeError('Quantidade inválida');
  const seen=new Set();
  const filtered=items.filter(item=>{
    if ((category!=='Todos'&&item.category!==category)||seen.has(item.id)) return false;
    seen.add(item.id); return true;
  });
  for(let i=filtered.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [filtered[i],filtered[j]]=[filtered[j],filtered[i]];
  }
  return filtered.slice(0,count);
}
