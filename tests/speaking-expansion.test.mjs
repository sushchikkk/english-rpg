import test from 'node:test';
import assert from 'node:assert/strict';
import {additionalSpeaking,speakingCoachPacket} from '../speaking-expansion.js';
test('seven original speaking scenarios span beginner to advanced levels with natural follow-ups',()=>{
 assert.equal(additionalSpeaking.length,7);
 assert.equal(new Set(additionalSpeaking.map(s=>s.title)).size,7);
 assert.equal(new Set(additionalSpeaking.map(s=>s.level)).size,7);
 for(const s of additionalSpeaking){
  assert.ok(s.turns.length>=5);
  assert.equal(new Set(s.turns).size,s.turns.length);
  assert.ok(s.turns.every(turn=>turn.length>20));
  assert.ok(s.phrases.length>=4);
 }
});
test('speaking coach packets distinguish a live conversation from private written notes and never claim assessment',()=>{
 const s=additionalSpeaking[0],notes='I did went to the station.';
 const live=speakingCoachPacket(s,notes,'dialogue'),review=speakingCoachPacket(s,notes,'review');
 assert.ok(live.includes(s.title));assert.ok(live.includes(s.turns[0]));assert.ok(live.includes('one question at a time'));assert.ok(!live.includes(notes));
 assert.ok(review.includes(notes));assert.ok(review.includes('at most two'));assert.ok(review.includes('not a recording'));assert.ok(review.includes('Do not infer pronunciation'));
});
