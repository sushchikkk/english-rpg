import test from 'node:test';
import assert from 'node:assert/strict';
import {assessLesson,mixedLessonEvidence} from '../mastery-evidence.js';
import {makeMixedRound} from '../mixed-grammar.js';

const date=(day)=>new Date(2026,0,day,12).toISOString();
const now=Date.parse(date(20));
const failed={created_at:date(3),passed:false,score:1,total:3};
const passed={created_at:date(8),passed:true,score:3,total:3};
const practiced={streak:1,errorAt:date(3)};
const retained={streak:2,errorAt:date(3),completedOn:'2026-01-08'};

test('mastery requires complementary evidence; repeated exams and unsupported grades do not suffice',()=>{
 assert.equal(assessLesson({now}).level,0);
 assert.equal(assessLesson({discovered:true,now}).level,1);
 assert.equal(assessLesson({attempts:[failed],now}).level,1);
 assert.equal(assessLesson({attempts:[failed,passed],now}).level,2);
 assert.equal(assessLesson({attempts:[failed,passed],recalls:[practiced],now}).level,3);
 assert.equal(assessLesson({attempts:[failed,passed],recalls:[retained],mixedDays:['2026-01-08'],now}).level,3);
 assert.equal(assessLesson({attempts:[failed,passed],recalls:[retained],mixedDays:['2026-01-09'],now}).level,4);
 assert.equal(assessLesson({attempts:[failed,passed],recalls:[retained,{streak:0}],mixedDays:['2026-01-09'],now}).level,3);
 const laterMistake={...failed,created_at:date(11)};
 assert.equal(assessLesson({attempts:[failed,passed,laterMistake],recalls:[retained],mixedDays:['2026-01-09'],now}).level,3);
 const legacy={...retained,completedOn:null};
 assert.equal(assessLesson({attempts:[failed,passed],recalls:[legacy],mixedDays:['2026-01-09'],now}).level,3);
});

test('mixed evidence requires the full bank round and a correct topic result',()=>{
 const round=makeMixedRound();
 const topics={};
 for(const {topic} of round){
  topics[topic]??={correct:0,total:0};
  topics[topic].total++;
  topics[topic].correct++;
 }
 const row={created_at:date(9),metadata:{kind:'world_game',question_ids:round.map(q=>q.id),answered:10,total:10,topics}};
 assert.equal(mixedLessonEvidence([row],now).size,8);
 topics['Present Simple / Continuous'].correct=0;
 assert.equal(mixedLessonEvidence([row],now).has('campaign-1-0'),false);
 assert.equal(mixedLessonEvidence([{...row,metadata:{...row.metadata,question_ids:round.map(()=>round[0].id)}}],now).size,0);
 assert.equal(mixedLessonEvidence([{...row,created_at:date(21)}],now).size,0);
});
