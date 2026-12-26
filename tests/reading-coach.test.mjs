import {test} from 'node:test';
import assert from 'node:assert/strict';
import {additionalReading,readingCoachPacket} from '../reading-expansion.js';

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
