import test from 'node:test';
import assert from 'node:assert/strict';
import {writingSkills,writingSkillEvidence,writingQuestProgress,createWritingSkillTree} from '../writing-skill-tree.js';
import {writingQuests} from '../writing-workshop.js';

test('writing topics have their own acyclic prerequisites and reachable quests',()=>{
 const nodes=new Map(writingSkills.map(skill=>[skill.id,skill]));
 assert.equal(nodes.size,10);
 function visit(id,ancestors){
  assert.ok(nodes.has(id));
  assert.ok(!ancestors.includes(id),'Cyclic prerequisite: '+id);
  for(const prerequisite of nodes.get(id).requires)visit(prerequisite,[...ancestors,id]);
 }
 for(const {id,quests} of writingSkills){
  assert.ok(quests.length);
  assert.ok(quests.every(quest=>writingQuests.some(item=>item.id===quest)));
  visit(id,[]);
 }
});

test('writing evidence only summarizes saved versions with matching owners and time',()=>{
 const now=Date.parse('2026-03-05T12:00:00Z');
 const draft={user_id:'one',content:'Synthetic text.',created_at:'2026-03-03T11:00:00Z',
  metadata:{kind:'writing_quest',quest_id:'platform-three',stage:'draft'}};
 const revision={...draft,created_at:'2026-03-04T11:00:00Z',metadata:{...draft.metadata,stage:'revision'},correction:'Synthetic comment.'};
 const rows=[draft,revision,{...revision,user_id:'another'},{...draft,created_at:'2026-03-06'},
  {...draft,content:' '},{...draft,metadata:{...draft.metadata,kind:'campaign_practice'}},
  {...draft,metadata:{...draft.metadata,stage:'pending'}}];
 const evidence=writingSkillEvidence(rows,'one',now).get('platform-three');
 assert.equal(evidence.length,2);
 assert.deepEqual(evidence.map(({revised,commented})=>[revised,commented]),[[true,true],[false,false]]);
 assert.ok(evidence.every(entry=>!('content' in entry)&&!('correction' in entry)));
 assert.equal(writingSkillEvidence(rows,null,now).size,0);
});

import {JSDOM} from 'jsdom';
test('writing tree distinguishes unknown, new, draft and revised work and suggests a truthful next step',()=>{
 const ids=['platform-three','first-day-market'];
 assert.equal(writingQuestProgress(ids,null).next,null);
 assert.deepEqual(writingQuestProgress(ids,new Map()).quests.map(q=>q.state),['new','new']);
 const evidence=new Map([['first-day-market',[{revised:false,timestamp:1}]]]);
 assert.equal(writingQuestProgress(ids,evidence).next.id,'first-day-market');
 evidence.get('first-day-market').push({revised:true,timestamp:2});
 assert.equal(writingQuestProgress(ids,evidence).next.id,'platform-three');
 evidence.set('platform-three',[{revised:true,timestamp:2}]);
 assert.equal(writingQuestProgress(ids,evidence).next,null);
 evidence.get('first-day-market').push({revised:false,timestamp:3});
 assert.equal(writingQuestProgress(ids,evidence).next.id,'first-day-market');
 const doc=new JSDOM('<section id="tree"></section>').window.document;
 const host=doc.getElementById('tree');
 const opened=[];
 const tree=createWritingSkillTree(host,{escape:String,openQuest:id=>{opened.push(id);return true;},goHistory:()=>{}});
 tree.render();
 assert.ok(host.querySelector('[data-writing-state="unknown"]'));
 tree.update([{user_id:'one',created_at:'2026-03-03T11:00:00Z',content:'Synthetic text.',metadata:{kind:'writing_quest',quest_id:'platform-three',stage:'draft'}}],'one',true);
 assert.ok(host.querySelector('[data-writing-next]').textContent.includes('редактуру'));
 assert.equal(host.querySelector('[data-writing-state="draft"]').textContent,'Последняя версия — черновик · Версий: 1');
 host.querySelector('[data-writing-quest="platform-three"]').click();
 assert.deepEqual(opened,['platform-three']);
 tree.reset();
 assert.equal(host.childElementCount,0);
});


test('focused grammar and coherence quests are reachable from writing skill tree',()=>{
 const doc=new JSDOM('<section id="tree"></section>').window.document,host=doc.getElementById('tree'),opened=[];
 const tree=createWritingSkillTree(host,{escape:String,openQuest:id=>{opened.push(id);return true;},goHistory:()=>{}});
 tree.render();
 for(const [skill,ids] of [['grammar',['focus-small-words-city','focus-verb-patterns-habit','model-collectors-market-conditions','model-arcade-restoration-clauses','model-time-window','model-community-radio-briefing']],['cohesion',['focus-cohesion-mystery','model-arcade-restoration-clauses']]]){
  host.querySelector('[data-writing-node="'+skill+'"]').click();
  for(const id of ids){const button=host.querySelector('[data-writing-quest="'+id+'"]');assert.ok(button);button.click();}
 }
 assert.deepEqual(opened,['focus-small-words-city','focus-verb-patterns-habit','model-collectors-market-conditions','model-arcade-restoration-clauses','model-time-window','model-community-radio-briefing','focus-cohesion-mystery','model-arcade-restoration-clauses']);
});
