import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {speakingSkillEvidence,speakingSkills} from '../speaking-skill-tree.js';

test('all speaking topics have real roleplay scenarios and acyclic prerequisites',async()=>{
 const nodes=new Map(speakingSkills.map(skill=>[skill.id,skill]));
 assert.equal(nodes.size,9);
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const additions=await readFile(new URL('../speaking-expansion.js',import.meta.url),'utf8');
 const source=html.split('const speakingScenarios=[')[1].split('async function saveStudioRecord')[0]+additions;
 const titles=new Set([...source.matchAll(/title:'([^']+)'/g)].map(match=>match[1]));
 function visit(id,ancestors){
  assert.ok(nodes.has(id),id);
  assert.ok(!ancestors.includes(id),'Cyclic prerequisite: '+id);
  for(const prerequisite of nodes.get(id).requires)visit(prerequisite,[...ancestors,id]);
 }
 for(const {id,scenarios} of speakingSkills){
  assert.ok(scenarios.length);
  for(const title of scenarios)assert.ok(titles.has(title),title);
  visit(id,[]);
 }
});

test('speaking evidence includes legacy and current roleplay notes without inferring audio assessment',()=>{
 const now=Date.parse('2026-03-05T12:00:00Z'),title='At a café';
 const legacy={user_id:'one',title:'Roleplay · '+title,content:'Synthetic notes.',created_at:'2026-03-02T13:00:00',metadata:{kind:'roleplay'}};
 const current={...legacy,title:'Renamed journal heading',created_at:'2026-03-03T11:00:00',metadata:{kind:'roleplay',scenario_title:title},correction:'Synthetic comment.'};
 const other={...current,user_id:'another'};
 const oralDefense={...current,metadata:{...current.metadata,kind:'world_oral'}};
 const mismatched={...legacy,metadata:{...legacy.metadata,scenario_title:'Unknown'}};
 const future={...current,created_at:'2026-03-06'};
 const blank={...current,content:' '};
 const grouped=speakingSkillEvidence([legacy,current,other,oralDefense,mismatched,future,blank],'one',[title],now);
 assert.deepEqual(grouped.get(title),[{day:'2026-03-03',commented:true},{day:'2026-03-02',commented:false}]);
});
