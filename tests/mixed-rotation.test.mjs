import test from 'node:test';
import assert from 'node:assert/strict';
import {makeMixedRound,mixedGrammarBank} from '../mixed-grammar.js';
import {readFileSync} from 'node:fs';

test('all 160 grammar questions rotate without repeats before revisiting the oldest across each topic',()=>{
 let history=[],first;
 const seen=new Set();
 for(let i=0;i<16;i++){
  const round=makeMixedRound(history,()=>0.42), ids=round.map(q=>q.id);
  if(i===0)first=new Set(ids);
  assert.equal(new Set(round.map(q=>q.topic)).size,10);
  assert.ok(ids.every(id=>!seen.has(id)));ids.forEach(id=>seen.add(id));history=ids.concat(history);
 }
 assert.equal(seen.size,mixedGrammarBank.length);
 const repeat=makeMixedRound([...history, ...history],()=>0.17);
 assert.deepEqual(new Set(repeat.map(q=>q.id)),first);
 const next=makeMixedRound([...repeat.map(q=>q.id),...history],()=>0.3);
 assert.ok(next.every(q=>!first.has(q.id)));
});
test('uneven histories still select one question per topic and prefer its unseen items',()=>{
 const topic=mixedGrammarBank[0].topic, exhausted=mixedGrammarBank.filter(q=>q.topic===topic).map(q=>q.id);
 const round=makeMixedRound(exhausted,()=>0.66);
 assert.equal(round.length,10);
 assert.equal(round.find(q=>q.topic===topic).id,exhausted.at(-1));
 assert.equal(round.filter(q=>exhausted.includes(q.id)).length,1);
});
test('real entry point and mastery module use the new rotating bank',()=>{
 const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
 const page=read('index.html');
 for(const f of ['open-world-engine.js','mastery-evidence.js'])assert.ok(page.includes(f+'?v='));
 const versions=['open-world-engine.js','mastery-evidence.js'].map(f=>read(f).match(/mixed-grammar\.js\?v=([\d.]+)/)?.[1]);
 assert.ok(versions[0]);assert.equal(versions[0],versions[1]);
});
