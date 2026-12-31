import {test} from 'node:test';
import assert from 'node:assert/strict';
import {alignWords,splitDictation,wordsOf} from '../dictation-review.js';

test('dictation alignment preserves word scoring, aligns errors to source sentences and ranks focused replay',()=>{
 const source='We went home. She bought apples. I drank water.';
 const result=alignWords(source,'We went home. She apples. I drank tea.');
 assert.equal(result.score,78);
 assert.deepEqual(result.counts,{missing:1,replaced:1,extra:0});
 assert.deepEqual(result.focus.map(g=>[g.index,g.missing,g.replaced,g.extra]),[[1,1,0,0],[2,0,1,0]]);
 assert.equal(result.focus[0].text,'She bought apples.');
 assert.ok(result.parts.some(p=>p.kind==='missed'&&p.text.includes('bought')));
 assert.ok(result.parts.some(p=>p.kind==='bad'&&p.text==='tea → water'));
});
test('extra words are counted, repeated words do not shift unrelated sentences, and exact words need no replay',()=>{
 const source="I’m ready. Go now!";
 assert.deepEqual(splitDictation(source),["I’m ready.","Go now!"]);
 assert.deepEqual(wordsOf(source),["i'm","ready","go","now"]);
 const exact=alignWords(source,"I'm ready go now");
 assert.equal(exact.score,100);assert.deepEqual(exact.focus,[]);
 const added=alignWords(source,"I'm ready go now now");
 assert.deepEqual(added.counts,{missing:0,replaced:0,extra:1});assert.equal(added.focus[0].index,1);
 const repeated=alignWords('Go go. Wait here.','Go. Wait here.');
 assert.equal(repeated.focus.length,1);assert.equal(repeated.focus[0].index,0);assert.equal(repeated.counts.missing,1);
});
test('empty answer focuses every omitted sentence and error total matches edit distance score',()=>{
 const result=alignWords('Wait here. Come back.','');
 assert.equal(result.score,0);assert.equal(result.counts.missing,4);
 assert.deepEqual(result.focus.map(g=>[g.index,g.total]),[[0,2],[1,2]]);
});

test('multiline references preserve replay segments without changing overall token scoring',()=>{
 const source='The train was late\nWe waited outside\nThen we found a taxi.';
 assert.deepEqual(splitDictation(source),['The train was late','We waited outside','Then we found a taxi.']);
 const result=alignWords(source,'The train was late We outside Then we found bus.');
 assert.equal(result.focus.length,2);
 assert.equal(result.focus[0].index,2);
 assert.equal(result.focus[1].index,1);
 assert.equal(result.score,75);
 assert.deepEqual(alignWords(source,source).focus,[]);
});
