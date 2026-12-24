import test from 'node:test';
import assert from 'node:assert/strict';
import {buildUniverseMissions,durationPlan,initialUniverseState,localDay,normalizeUniverseState,studyStreak,weakestSkill} from '../universe-engine.js';

test('English Universe builds a truthful route from existing campaign, vocabulary and skill data',()=>{
 const nextLesson={id:'campaign-1-0',title:'Present-time Citadel',skill:'Grammar',questions:[{},{}]};
 const profile={skill_progress:{grammar:65,vocabulary:48,speaking:31,listening:37,reading:44}};
 const now=new Date();
 const missions=buildUniverseMissions({profile,nextLesson,vocabProgress:[{due_at:new Date(now.getTime()-1000).toISOString()},{due_at:new Date(now.getTime()+DAY).toISOString()}],records:[]});
 assert.equal(missions.length,4);
 assert.equal(missions[0].lessonId,'campaign-1-0');
 assert.equal(missions[1].id,'vocabulary:due');
 assert.equal(missions[2].kind,'speaking');
 assert.ok(missions.every(m=>m.action==='lesson'||m.action==='page'));
});

test('English Universe keeps local plan state safe and supports short or long routes',()=>{
 assert.deepEqual(initialUniverseState(),{minutes:20,checked:[],note:''});
 assert.deepEqual(normalizeUniverseState({minutes:60,checked:['a','a',12,'b'],note:'x'.repeat(900)}),{minutes:60,checked:['a','b'],note:'x'.repeat(800)});
 assert.deepEqual(normalizeUniverseState({minutes:12,checked:'wrong'}),initialUniverseState());
 const missions=[{id:'one',minutes:20},{id:'two',minutes:10},{id:'three',minutes:15},{id:'four',minutes:5}];
 assert.deepEqual(durationPlan(missions,5).filter(x=>x.included).map(x=>x.id),['one']);
 assert.deepEqual(durationPlan(missions,60).filter(x=>x.included).map(x=>x.id),['one','two','three','four']);
});

test('English Universe derives streaks in local calendar days without treating future or invalid data as activity',()=>{
 const now=new Date('2026-12-25T18:00:00');
 assert.equal(localDay(now),'2026-12-25');
 assert.equal(studyStreak([{created_at:'2026-12-25T08:00:00'},{created_at:'2026-12-24T08:00:00'},{created_at:'2026-12-23T08:00:00'}],now),3);
 assert.equal(studyStreak([{created_at:'2026-12-24T08:00:00'},{created_at:'not a date'}],now),0);
 assert.equal(weakestSkill({skill_progress:{grammar:80,vocabulary:10,speaking:40,listening:30,reading:20}}),'vocabulary');
});

const DAY=86400000;
