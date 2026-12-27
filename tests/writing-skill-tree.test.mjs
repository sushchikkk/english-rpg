import test from 'node:test';
import assert from 'node:assert/strict';
import {writingSkills,writingSkillEvidence} from '../writing-skill-tree.js';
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
