import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {writingQuests} from '../writing-workshop.js';
import {grammarSkills,grammarSkillDetail,grammarWritingQuests,createGrammarSkillTree} from '../grammar-skill-tree.js';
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

test('grammar topics offer real linked complete writing quests, with no fabricated mastery or forced XP',()=>{
 const lessons=[...campaignLessons,...foundationLessons],skills=new Set(grammarSkills.map(s=>s.id)),byQuest=new Map(writingQuests.map(q=>[q.id,q]));
 for(const [skill,ids] of Object.entries(grammarWritingQuests)){
  assert.ok(skills.has(skill));assert.equal(new Set(ids).size,ids.length);
  for(const id of ids)assert.ok(byQuest.has(id),id);
 }
 const dom=new JSDOM('<div></div>'),host=dom.window.document.querySelector('div'),opened=[];
 let allowed=false;
 const tree=createGrammarSkillTree(host,{escape:String,getState:()=>({lessons,attempts:[],ready:false,isOpen:()=>true}),getEvidence:()=>({level:0}),goLesson:()=>{},goReference:()=>{},goHistory:()=>{},goWritingQuest:id=>{opened.push(id);return allowed;}});
 try{
  tree.render();host.querySelector('[data-grammar-node="auxiliaries"]').click();
  assert.match(host.textContent,/150–200 слов/);assert.match(host.textContent,/Один связный текст/);
  const target=host.querySelector('[data-grammar-writing="model-volunteer-shift-questions"]');assert.ok(target);target.click();assert.match(host.querySelector('[data-grammar-writing-status]').textContent,/ещё сохраняется/);
  allowed=true;target.click();assert.deepEqual(opened,['model-volunteer-shift-questions','model-volunteer-shift-questions']);
  for(const skill of ['quantifiers','pronouns']){host.querySelector('[data-grammar-node="'+skill+'"]').click();assert.ok(host.querySelector('[data-grammar-writing="model-collectors-fair-stock"]'));}
  assert.equal(Object.keys(grammarWritingQuests).length,grammarSkills.length);
  host.querySelector('[data-grammar-node="syntax"]').click();assert.ok(host.querySelector('[data-grammar-writing="model-exhibition-evidence"]'));
 }finally{dom.window.close();}
});
