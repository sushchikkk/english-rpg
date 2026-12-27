import test from 'node:test';
import assert from 'node:assert/strict';
import {grammarSkills,grammarSkillDetail} from '../grammar-skill-tree.js';
import {campaignLessons} from '../campaign-content.js';
import {foundationLessons} from '../foundation-expansion.js';

test('all grammar topics link to real lessons and have navigable acyclic prerequisites',()=>{
 const nodes=new Map(grammarSkills.map(skill=>[skill.id,skill]));
 const lessons=new Map([...campaignLessons,...foundationLessons].map(lesson=>[lesson.id,lesson]));
 assert.equal(grammarSkills.length,19);
 assert.equal(nodes.size,grammarSkills.length);
 function visit(id,ancestors){
  assert.ok(nodes.has(id),id);
  assert.ok(!ancestors.includes(id),'Cyclic prerequisite: '+id);
  for(const prerequisite of nodes.get(id).requires)visit(prerequisite,[...ancestors,id]);
 }
 for(const {id,lessonId} of grammarSkills){
  visit(id,[]);
  assert.ok(lessons.get(lessonId)?.questions.length,id);
 }
});

test('module history ignores unrelated and future attempts and reports only recorded errors',()=>{
 const lesson=campaignLessons.find(item=>item.id==='campaign-0-4');
 const now=Date.parse('2026-04-04T12:00:00Z');
 const first={exam_id:lesson.id,created_at:'2026-04-01T10:00:00Z',total:lesson.questions.length,score:0,passed:false};
 const second={...first,created_at:'2026-04-02T10:00:00Z',score:1,correct_flags:lesson.questions.map((_,i)=>i!==0)};
 const future={...first,created_at:'2026-04-05T10:00:00Z'};
 const other={...second,exam_id:'campaign-0-3'};
 const {review,history,mistakes}=grammarSkillDetail(lesson,[future,first,other,second],now);
 assert.deepEqual(history,[second,first]);
 assert.equal(review.last,second);
 assert.ok(review.dueAt>Date.parse(second.created_at));
 assert.equal(mistakes.length,1);
 assert.equal(mistakes[0].mistakes,1);
 assert.equal(mistakes[0].question,lesson.questions[0]);
});
