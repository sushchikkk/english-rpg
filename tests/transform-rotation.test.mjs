import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {transformBank,makeTransformRound} from '../sentence-transform.js';

test('Sentence Forge rotates through all 48 unique exercises before repeating the first round',()=>{
 let history=[],first;
 const seen=new Set();
 for(let i=0;i<6;i++){
  const qs=makeTransformRound(history,()=>0.37),ids=qs.map(q=>q.id);
  if(i===0)first=new Set(ids);
  assert.equal(qs.length,8);
  assert.equal(new Set(qs.map(q=>q.topic)).size,8);
  assert.ok(ids.every(id=>!seen.has(id)));
  ids.forEach(id=>seen.add(id));history=ids.concat(history);
 }
 assert.equal(seen.size,transformBank.length);
 const repeat=makeTransformRound([...history,...history],()=>0.67);
 assert.deepEqual(new Set(repeat.map(q=>q.id)),first);
 const next=makeTransformRound([...repeat.map(q=>q.id),...history],()=>0.26);
 assert.ok(next.every(q=>!first.has(q.id)));
});

test('an exhausted topic rotates its oldest item even if all other topics are new',()=>{
 const topic=transformBank[0].topic,ids=transformBank.filter(q=>q.topic===topic).map(q=>q.id);
 const round=makeTransformRound(['unknown',...ids,...ids],()=>0.4);
 assert.equal(round.length,8);
 assert.equal(round.find(q=>q.topic===topic).id,ids.at(-1));
 assert.equal(round.filter(q=>ids.includes(q.id)).length,1);
});

test('Sentence Forge uses full saved history and new module in real entry point',()=>{
 const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
 const engine=read('open-world-engine.js'),page=read('index.html');
 const version=page.match(/open-world-engine\.js\?v=([\d.]+)/)?.[1];
 assert.ok(version);
 assert.ok(page.includes('sentence-transform.js?v='+version));
 assert.ok(engine.includes('sentence-transform.js?v='+version));
 assert.ok(engine.includes('makeTransformRound([...recentTransform,...prior])'));
 assert.ok(engine.includes('slice(0,transformBank.length)'));
 assert.ok(engine.includes("startsWith('transform-'))).flatMap(r=>r.metadata.question_ids)"));
});
