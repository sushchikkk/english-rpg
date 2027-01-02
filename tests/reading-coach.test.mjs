import {test} from 'node:test';
import assert from 'node:assert/strict';
import {additionalReading,readingCoachPacket,readingAnswerEvidence,scoreReading,validReadingChoiceOrder,makeReadingChoiceOrder} from '../reading-expansion.js';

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


test('new original stories have stable appended IDs and test details versus inference',()=>{
 const readers=additionalReading.slice(30,33);
 assert.deepEqual(readers.map(r=>r.id),['reader-31','reader-32','reader-33']);
 assert.deepEqual(readers.map(r=>r.level),['A2','B1','B2']);
 assert.equal(additionalReading[29].name,'When a correction becomes a convention');
 for(const r of readers){assert.ok(r.text.includes('\n\n'));assert.equal(r.questions.length,4);assert.equal(scoreReading(r.questions,r.questions.map(q=>q[2])),4);assert.ok(r.words.length>=5);}
 assert.match(readers[0].questions[2][3],/предположение/);
 assert.match(readers[1].questions[3][1][readers[1].questions[3][2]],/not proof/);
 assert.match(readers[2].questions[3][1][readers[2].questions[3][2]],/assist/);
 const packet=readingCoachPacket(readers[1],'A synthetic retelling.',null);assert.ok(packet.includes(readers[1].text));assert.ok(packet.includes('A synthetic retelling.'));
});

test('new reading passages preserve existing IDs and distinguish explicit details from inferred meaning',()=>{
 const [pier,clock]=additionalReading.slice(33,35);assert.deepEqual([pier.id,clock.id],['reader-34','reader-35']);assert.deepEqual([pier.level,clock.level],['A2','B1']);
 for(const r of [pier,clock]){assert.ok(r.text.includes('\n\n'));assert.ok(r.words.length>=5);assert.equal(scoreReading(r.questions,r.questions.map(q=>q[2])),4);}
 assert.match(pier.questions[2][1][pier.questions[2][2]],/Waves/);assert.match(clock.questions[3][1][clock.questions[3][2]],/purpose is understood/);
 assert.ok(readingCoachPacket(clock,'A synthetic retelling.').includes(clock.text));
});

test('reading coaching uses checked mistakes as evidence and asks for useful follow-up practice',()=>{
 const book=additionalReading[0],answers=book.questions.map(q=>q[2]);
 answers[0]=(answers[0]+1)%book.questions[0][1].length;
 const packet=readingCoachPacket(book,'Synthetic retelling.',answers);
 assert.ok(packet.includes('Explanation from the exercise: '+book.questions[0][3]));
 assert.equal((packet.match(/Explanation from the exercise:/g)||[]).length,1);
 assert.doesNotMatch(readingCoachPacket(book,'Synthetic retelling.'),/Explanation from the exercise:/);
 assert.match(packet,/explicit fact from an inference/);
 assert.match(packet,/5–10 useful expressions actually found in the passage/);
 assert.match(packet,/Russian meaning and one original English example/);
 assert.match(packet,/wait for my answer/);
});

test('new graded stories append stable IDs and distinguish stated facts from inference',()=>{
 const [key,compass]=additionalReading.slice(35,37);assert.deepEqual([key.id,compass.id],['reader-36','reader-37']);assert.deepEqual([key.level,compass.level],['A2','B1']);
 for(const r of [key,compass]){assert.equal(r.questions.length,4);assert.ok(r.words.length>=6);assert.ok(r.text.includes('\n\n'));assert.equal(scoreReading(r.questions,r.questions.map(q=>q[2])),4);}
 const question=compass.questions[2];assert.match(question[1][question[2]],/already at the school/);assert.match(question[3],/does not claim their tools were worse/);
 const answers=compass.questions.map(q=>q[2]);answers[2]=(answers[2]+1)%3;assert.ok(readingCoachPacket(compass,'Synthetic reply.',answers).includes(question[3]));
});


test('advanced reading texts preserve IDs and distinguish evidence from conclusions',()=>{
 const [record,exchange]=additionalReading.slice(37,39);
 assert.deepEqual([record.id,exchange.id],['reader-38','reader-39']);
 assert.deepEqual([record.level,exchange.level],['B2','C1']);
 for(const r of [record,exchange]){
  assert.equal(r.questions.length,4);assert.ok(r.words.length>=8);assert.ok(r.text.split(' ').length>200);
  assert.equal(scoreReading(r.questions,r.questions.map(q=>q[2])),4);
 }
 const answer=q=>q[1][q[2]];
 assert.match(answer(record.questions[2]),/accurate observation.*incorrect conclusion/);
 assert.match(answer(exchange.questions[1]),/no purchase at all/);
 assert.match(answer(exchange.questions[2]),/intentions may not become actions/);
 const answers=exchange.questions.map(q=>q[2]);answers[1]=(answers[1]+1)%3;
 assert.ok(readingCoachPacket(exchange,'Synthetic retelling.',answers).includes(exchange.questions[1][3]));
});

test('new beginner and C2 passages append stable IDs and retain grounded comprehension',()=>{
 const [bus,archive]=additionalReading.slice(39,41);
 assert.deepEqual([bus.id,archive.id],['reader-40','reader-41']);
 assert.deepEqual([bus.level,archive.level],['A0–A1','C2']);
 for(const r of [bus,archive]){assert.equal(r.questions.length,4);assert.ok(r.words.length>=6);assert.equal(scoreReading(r.questions,r.questions.map(q=>q[2])),4);}
 const correct=q=>q[1][q[2]];
 assert.equal(correct(bus.questions[1]),'Bus 8.');
 assert.match(correct(archive.questions[1]),/Scarcity within a selected collection/);
 assert.match(correct(archive.questions[2]),/may not be recoverable/);
 assert.match(correct(archive.questions[3]),/without claiming to reconstruct/);
});

test('learner-selected vocabulary supports a words-only handoff without a fabricated retelling',()=>{
 const book=additionalReading[0],notes='umbrella\nI left it behind';
 const packet=readingCoachPacket(book,'',null,notes);
 assert.ok(packet.includes(book.text));assert.ok(packet.includes(notes));
 assert.match(packet,/I have not written a retelling yet/);
 assert.match(packet,/Prioritise these expressions/);
 assert.match(packet,/misspelled or absent/);
 assert.doesNotMatch(packet,/My retelling:\n/);
 assert.equal(readingCoachPacket(book,'',null,'   '),'');
 const withRetell=readingCoachPacket(book,'Synthetic summary.',book.questions.map(q=>q[2]),notes);
 assert.match(withRetell,/My retelling:\nSynthetic summary/);
 assert.match(withRetell,/Completed local comprehension check: 4\/4/);
 assert.ok(withRetell.includes(notes));
});


test('reading evidence identifies original supporting paragraphs for every question, including synthesis',()=>{
 let count=0;
 for(const item of additionalReading){
  const paragraphs=item.text.split('\n\n');
  item.questions.forEach((q,i)=>{
   const refs=readingAnswerEvidence(item,i);
   assert.ok(refs.length>0,item.id+' question '+(i+1));
   assert.deepEqual(refs.map(r=>r.number),[...new Set(refs.map(r=>r.number))].sort((a,b)=>a-b));
   refs.forEach(ref=>assert.equal(ref.text,paragraphs[ref.number-1]));count++;
  });
 }
 assert.equal(count,180);
 assert.match(readingAnswerEvidence(additionalReading[0],0)[0].text,/because it is raining/);
 assert.match(readingAnswerEvidence(additionalReading[0],2)[0].text,/In the afternoon, it rains again/);
 assert.deepEqual(readingAnswerEvidence(additionalReading[9],3).map(r=>r.number),[1,3]);
 assert.deepEqual(readingAnswerEvidence(additionalReading[16],3).map(r=>r.number),[3,4]);
 assert.equal(readingAnswerEvidence(additionalReading[27],3)[0].number,6);
 assert.match(readingAnswerEvidence(additionalReading[40],1)[0].text,/not a random sample/);
 assert.deepEqual(readingAnswerEvidence(additionalReading[0],9),[]);
 assert.deepEqual(readingAnswerEvidence({name:'unknown',text:'unknown'},0),[]);
 assert.deepEqual(readingAnswerEvidence({id:'reader-1',text:'only one'},2),[]);
});

test('Lantern Keeper linked original stories build chronology and evidence-based inference from B1 to B2',()=>{
 const [first,second]=additionalReading.slice(41,43);
 assert.deepEqual([first.id,second.id],['reader-42','reader-43']);assert.deepEqual([first.level,second.level],['B1','B2']);
 for(const r of [first,second]){assert.ok(r.text.split(/\s+/).length>280);assert.ok(r.words.length>=9);assert.equal(r.questions.length,4);assert.equal(scoreReading(r.questions,r.questions.map(q=>q[2])),4);}
 assert.match(readingAnswerEvidence(first,2)[0].text,/waves were pushing air through it/i);
 assert.match(readingAnswerEvidence(second,2)[0].text,/did not establish/);
 assert.match(readingAnswerEvidence(second,3)[0].text,/more honest way/);
 assert.match(readingCoachPacket(second,'A synthetic retelling.',second.questions.map(q=>q[2])),/Completed local comprehension check: 4\/4/);
});

test('practical work reading preserves stable IDs and distinguishes rota messages from assumptions',()=>{
 const [rota,scanner]=additionalReading.slice(43,45);
 assert.deepEqual([rota.id,scanner.id],['reader-44','reader-45']);
 assert.deepEqual([rota.level,scanner.level],['A2','B1']);
 for(const r of [rota,scanner]){
  assert.equal(r.questions.length,4);assert.ok(r.words.length>=8);
  assert.equal(scoreReading(r.questions,r.questions.map(q=>q[2])),4);
 }
 assert.match(readingAnswerEvidence(rota,1)[0].text,/start at nine.*finishing time is still three/);
 assert.match(readingAnswerEvidence(rota,3)[0].text,/copy of the rota in case/);
 assert.match(readingAnswerEvidence(scanner,1)[0].text,/already been scanned/);
 assert.match(readingAnswerEvidence(scanner,3)[0].text,/identify a problem and ask for help/);
 const answers=scanner.questions.map(q=>q[2]);answers[2]=(answers[2]+1)%3;
 const packet=readingCoachPacket(scanner,'A synthetic retelling.',answers,'handheld scanner');
 assert.match(packet,/Completed local comprehension check: 3\/4/);
 assert.ok(packet.includes(scanner.questions[2][3]));
 assert.ok(packet.includes('handheld scanner'));
});
