import {test} from 'node:test';
import assert from 'node:assert/strict';
import {grade,forecastMinutes,sampleByCategory} from '../core.js';
test('pontua respostas e identifica erros',()=>{
 const result=grade([{id:'a',answer:'A'},{id:'b',answer:'B'}],{a:'A',b:'A'});
 assert.equal(result.percent,50); assert.equal(result.xp,10); assert.equal(result.results[1].passed,false);
});
test('calibração vazia e resposta ausente',()=>{
 assert.equal(grade([],{}).percent,0); assert.equal(grade([{id:'a',answer:'A'}],{}).correct,0);
});
test('estima tempo considerando ocupação',()=>{
 assert.equal(forecastMinutes(120,4,60,0.5),60); assert.equal(forecastMinutes(0,3,45,1),0);
});
test('rejeita parâmetros inválidos',()=>{
 assert.equal(forecastMinutes(10,0,60),null); assert.equal(forecastMinutes(5,2,60,1.1),null);
});
test('filtra categoria, mantém IDs únicos e não altera entrada',()=>{
 const items=[{id:1,category:'A'},{id:2,category:'B'},{id:1,category:'A'},{id:3,category:'A'}];
 const copy=JSON.stringify(items); const result=sampleByCategory(items,'A',8,()=>0);
 assert.deepEqual(result.map(x=>x.id).sort(),[1,3]); assert.equal(JSON.stringify(items),copy);
});
test('rejeita quantidade negativa',()=>assert.throws(()=>sampleByCategory([],'Todos',-1),RangeError));
