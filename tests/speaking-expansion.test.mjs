import test from 'node:test';
import assert from 'node:assert/strict';
import {additionalSpeaking,speakingCoachPacket} from '../speaking-expansion.js';
test('twenty-six original speaking scenarios span beginner to advanced levels with natural follow-ups',()=>{
 assert.equal(additionalSpeaking.length,26);
 assert.equal(new Set(additionalSpeaking.map(s=>s.title)).size,26);
 assert.ok(new Set(additionalSpeaking.map(s=>s.level)).size>=7);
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


test('practical roleplays have original turns, focused coaching, and no private identifiers',()=>{
 const titles=['At a municipal appointment','A misunderstanding at work','Choosing a phone plan'];
 for(const title of titles){const scenario=additionalSpeaking.find(s=>s.title===title);assert.ok(scenario);assert.equal(scenario.turns.length,5);assert.equal(scenario.phrases.length,5);assert.ok(scenario.coachingFocus);const live=speakingCoachPacket(scenario,'Private synthetic note','dialogue'),review=speakingCoachPacket(scenario,'Synthetic response','review');assert.ok(live.includes(scenario.coachingFocus));assert.ok(review.includes(scenario.coachingFocus));assert.ok(live.includes('one question at a time'));assert.ok(!live.includes('Private synthetic note'));assert.match(review,/Do not infer pronunciation/);}
 assert.match(additionalSpeaking.find(s=>s.title===titles[0]).coachingFocus,/fictional documents/);
});

test('new leisure and negotiation scenarios create focused dialogue packets, not assessments',()=>{
 const titles=['Inviting a friend to a game night','A spoiler-free fantasy book recommendation','Planning a shared kitchen'];
 for(const title of titles){const scenario=additionalSpeaking.find(s=>s.title===title);assert.ok(scenario);assert.equal(scenario.turns.length,5);assert.equal(scenario.phrases.length,5);
  const packet=speakingCoachPacket(scenario,'Private sample','dialogue');assert.match(packet,/one question at a time/);assert.ok(packet.includes(scenario.coachingFocus));assert.ok(!packet.includes('Private sample'));assert.match(packet,/do not assign XP/i);}
 assert.match(additionalSpeaking.find(s=>s.title===titles[1]).coachingFocus,/spoiler-free retelling/);
});

test('dialogue and notes review request evidence-based corrections plus useful vocabulary, not fabricated assessment',()=>{
 const sample=additionalSpeaking[0],notes='I did went to the station.';
 for(const mode of ['dialogue','review']){
  const packet=speakingCoachPacket(sample,notes,mode);
  assert.match(packet,/Как я сказал/);assert.match(packet,/Как звучит естественно/);assert.match(packet,/Почему/);
  assert.match(packet,/at most two/);assert.match(packet,/5–10 useful English expressions/);assert.match(packet,/Russian meaning and one brief natural example/);assert.match(packet,/do not invent mistakes/);assert.match(packet,/rather than words I already used or mastered/);
  if(mode==='dialogue'){assert.ok(!packet.includes(notes));assert.match(packet,/only at the end or when I ask/);}else{assert.ok(packet.includes(notes));assert.match(packet,/Review ONLY/);assert.match(packet,/If the notes are insufficient/);}
 }
});

test('new everyday speaking situations supply five distinct prompts and vocabulary without fictional assessment',()=>{
 const topics=additionalSpeaking.slice(13,16);
 assert.deepEqual(topics.map(s=>s.title),['At a clothes alteration shop','Two stages at a music festival','Explaining a skill in a job interview']);
 for(const scenario of topics){assert.equal(scenario.turns.length,5);assert.equal(scenario.phrases.length,5);assert.match(scenario.coachingFocus,/fictional/i);const packet=speakingCoachPacket(scenario,'Synthetic private note','dialogue');assert.ok(packet.includes(scenario.coachingFocus));assert.ok(!packet.includes('Synthetic private note'));assert.match(packet,/one question at a time/);}
 assert.match(topics[2].coachingFocus,/past perfect/);
});


test('range expansion supports short beginner answers and evidence-sensitive advanced dialogue without scores',()=>{
 const topics=additionalSpeaking.slice(16,19);
 assert.deepEqual(topics.map(s=>s.level),['A0–A1','C1','C2+']);
 assert.deepEqual(topics.map(s=>s.title),['At a second-hand bookshop','A delayed announcement','A museum label under review']);
 for(const s of topics){assert.equal(s.turns.length,5);assert.equal(s.phrases.length,5);assert.match(s.coachingFocus,/fictional/i);const packet=speakingCoachPacket(s,'synthetic private answer','dialogue',15);assert.ok(packet.includes(s.coachingFocus));assert.match(packet,/15 minutes/);assert.match(packet,/Do not assign XP/);assert.ok(!packet.includes('synthetic private answer'));}
 assert.match(topics[0].coachingFocus,/short understandable answers/);
 assert.match(topics[1].coachingFocus,/evidence and inference/);
 assert.match(topics[2].coachingFocus,/register shifts/);
});

test('counter service, shift clarification and fair tournament decisions train distinct practical speaking skills',()=>{
 const topics=additionalSpeaking.slice(19,22);
 assert.deepEqual(topics.map(s=>s.title),['Serving a customer at a counter','Clarifying a shift before agreeing','A game tournament with a disputed rule']);
 assert.deepEqual(topics.map(s=>s.level),['A2','B1','B2']);
 for(const s of topics){assert.equal(s.turns.length,5);assert.equal(s.phrases.length,5);assert.match(s.coachingFocus,/fictional/i);const live=speakingCoachPacket(s,'Synthetic private note','dialogue'),review=speakingCoachPacket(s,'Synthetic answer','review');assert.ok(live.includes(s.coachingFocus));assert.ok(review.includes(s.coachingFocus));assert.ok(!live.includes('Synthetic private note'));assert.match(live,/one question at a time/);assert.match(live,/Do not assign XP/);}
 assert.match(topics[0].coachingFocus,/Never guess about allergens/);
 assert.match(topics[1].phrases[0],/what time the shift ends/);
 assert.match(topics[2].coachingFocus,/evidence versus interpretation/);
});


test('beginner workplace scenarios practice clear questions and honest understanding, without assessing employment',()=>{
 const topics=additionalSpeaking.slice(22,24);
 assert.deepEqual(topics.map(s=>s.title),['A first conversation with a recruiter','Learning a new task on the first day']);
 for(const scenario of topics){
  assert.equal(scenario.level,'A2');
  assert.equal(scenario.turns.length,5);assert.equal(scenario.phrases.length,5);
  assert.match(scenario.coachingFocus,/fictional/i);
  const live=speakingCoachPacket(scenario,'Synthetic private note','dialogue'),review=speakingCoachPacket(scenario,'Synthetic answer','review');
  assert.ok(live.includes(scenario.coachingFocus));assert.ok(review.includes(scenario.coachingFocus));assert.ok(!live.includes('Synthetic private note'));
  assert.match(live,/one question at a time/);assert.match(live,/Do not assign XP/);
 }
 assert.match(topics[0].coachingFocus,/do not make up credentials/);
 assert.match(topics[1].coachingFocus,/Never encourage guessing/);
});

test('workplace discrepancy and automation roleplays distinguish actual checks from hypotheses',()=>{
 const topics=additionalSpeaking.slice(24);
 assert.deepEqual(topics.map(s=>s.title),['A discrepancy on a delivery note','Explaining an automation to a nontechnical colleague']);
 assert.deepEqual(topics.map(s=>s.level),['B1','B2']);
 for(const scenario of topics){
  assert.equal(scenario.turns.length,5);assert.equal(scenario.phrases.length,5);
  assert.match(scenario.coachingFocus,/fictional/);
  const dialogue=speakingCoachPacket(scenario,'Synthetic private note','dialogue'),review=speakingCoachPacket(scenario,'Synthetic answer','review');
  assert.ok(dialogue.includes(scenario.coachingFocus));assert.ok(review.includes(scenario.coachingFocus));
  assert.ok(!dialogue.includes('Synthetic private note'));assert.match(dialogue,/one question at a time/);assert.match(review,/Do not infer pronunciation/);
 }
 assert.match(topics[0].coachingFocus,/Do not invent missing stock/);
 assert.match(topics[1].coachingFocus,/Do not overstate an untested system/);
});
