import {test} from 'node:test';
import assert from 'node:assert/strict';
import {additionalReading,readingCoachPacket,scoreReading,validReadingChoiceOrder,makeReadingChoiceOrder} from '../reading-expansion.js';

test('reading coaching packet includes source and retelling without inventing a grade',()=>{
 const book=additionalReading[0],retell='Lea finds her umbrella at the café.';
 const packet=readingCoachPacket(book,retell);
 assert.ok(packet.includes(book.text));assert.ok(packet.includes(retell));
 assert.doesNotMatch(packet,/Completed local comprehension check/);
 assert.match(packet,/unsupported by the passage/);
 assert.match(packet,/TWO most important genuine English/);
 assert.match(packet,/do not invent errors/);
 assert.match(packet,/Do not assign XP/);
 assert.equal(readingCoachPacket(book,'  '),'');
});
test('reading coaching only includes complete checked responses and accurate answer comparisons',()=>{
 const book=additionalReading[0],answers=book.questions.map(q=>q[2]);
 answers[0]=(answers[0]+1)%book.questions[0][1].length;
 const packet=readingCoachPacket(book,'A retelling',answers);
 assert.match(packet,/Completed local comprehension check: 3\/4/);
 assert.ok(packet.includes('My answer: '+book.questions[0][1][answers[0]]));
 assert.ok(packet.includes('Expected: '+book.questions[0][1][book.questions[0][2]]));
 assert.doesNotMatch(readingCoachPacket(book,'A retelling',[0,null]),/Completed local/);
});

test('reading choice shuffles preserve canonical answers and change every retry arrangement',()=>{
 for(const item of additionalReading){
  const qs=item.questions,order=makeReadingChoiceOrder(qs,null,()=>0.25);
  assert.equal(validReadingChoiceOrder(qs,order),true);
  assert.equal(scoreReading(qs,qs.map(q=>q[2])),qs.length);
  const retry=makeReadingChoiceOrder(qs,order,()=>0.25);
  assert.equal(validReadingChoiceOrder(qs,retry),true);
  for(let i=0;i<qs.length;i++)assert.notDeepEqual(order[i],retry[i]);
  assert.equal(validReadingChoiceOrder(qs,order.map((row,i)=>i===0?[0,0,0]:row)),false);
  assert.equal(validReadingChoiceOrder(qs,null),false);
 }
});
