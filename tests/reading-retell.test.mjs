import {test} from 'node:test';
import assert from 'node:assert/strict';
import {retellGuide,retellLengthLabel,retellWordCount} from '../reading-retell.js';
import {additionalReading} from '../reading-expansion.js';

test('reading retell guide counts words rather than punctuation and keeps length advisory',()=>{
 assert.equal(retellWordCount("I didn't re-read the café’s note."),6);
 assert.equal(retellWordCount('  ...  '),0);
 assert.equal(retellWordCount('one\n\n two'),2);
 for(const item of additionalReading){
  const g=retellGuide(item);
  assert.ok(g.min>0&&g.max>=g.min);
  assert.ok(g.max<retellWordCount(item.text));
  assert.equal(g.steps.length,3);
  assert.match(retellLengthLabel('A short retell.',g),/Слов: 3.*не оценка качества/);
 }
 assert.match(retellGuide({level:'C1',text:'word '.repeat(250)}).steps[2],/факты/);
 assert.deepEqual(retellGuide({level:'A1',text:'one two three four five six seven eight nine ten'}).min,5);
});
