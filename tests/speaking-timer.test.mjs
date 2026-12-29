import test from 'node:test';
import assert from 'node:assert/strict';
import {restoreSpeakingTimer,speakingElapsed,speakingClockText,speakingDuration} from '../speaking-timer.js';
import {studioPracticeStatus} from '../studio-selection.js';
import {additionalSpeaking,speakingCoachPacket} from '../speaking-expansion.js';

test('10-minute legacy drafts and selected 15-minute targets restore correctly',()=>{
 assert.deepEqual(restoreSpeakingTimer({elapsed:449}),{durationSeconds:600,elapsed:449});
 assert.deepEqual(restoreSpeakingTimer({elapsed:999}),{durationSeconds:600,elapsed:600});
 assert.deepEqual(restoreSpeakingTimer({elapsed:765,durationSeconds:900}),{durationSeconds:900,elapsed:765});
 assert.deepEqual(restoreSpeakingTimer({elapsed:765,durationSeconds:600}),{durationSeconds:600,elapsed:765});
 assert.deepEqual(restoreSpeakingTimer({elapsed:-30,durationSeconds:999}),{durationSeconds:600,elapsed:0});
 assert.deepEqual(restoreSpeakingTimer(null),{durationSeconds:600,elapsed:0});
 assert.equal(speakingDuration('900'),600);
});
test('timer stops at chosen goal and supports the longer session without fake minutes',()=>{
 assert.equal(speakingElapsed(1000,766000,900),765);
 assert.equal(speakingElapsed(1000,766000,600),600);
 assert.equal(speakingElapsed(1000,991000,900),900);
 assert.equal(speakingElapsed(1000,-100,900),0);
 assert.equal(speakingElapsed(NaN,1000,900),0);
 assert.equal(speakingClockText(765),'12:45');
 assert.equal(speakingClockText(900),'15:00');
});
test('saved status and coaching duration preserve actual elapsed time above ten minutes',()=>{
 const s=additionalSpeaking[0],notes='Example notes',lastSaved=JSON.stringify([s.title,notes,765]);
 assert.equal(studioPracticeStatus('speaking',s,{notes,elapsed:765,durationSeconds:900,lastSaved}),'В журнале');
 assert.equal(studioPracticeStatus('speaking',s,{notes,elapsed:765,durationSeconds:600,lastSaved}),'В журнале');
 assert.equal(studioPracticeStatus('speaking',s,{notes,elapsed:766,durationSeconds:900,lastSaved}),'Черновик');
 const p=speakingCoachPacket(s,notes,'dialogue',15);assert.match(p,/about 15 minutes/);assert.ok(!p.includes(notes));assert.match(p,/Do not assign XP/);
 assert.match(speakingCoachPacket(s,notes,'dialogue',999),/about 10 minutes/);
 assert.doesNotMatch(speakingCoachPacket(s,notes,'review',15),/about 15 minutes/);
});
