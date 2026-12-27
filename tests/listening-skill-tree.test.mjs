import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {listeningComprehension} from '../listening-comprehension.js';
import {listeningSkillEvidence,listeningSkills} from '../listening-skill-tree.js';

test('all listening topics link to real activities and have acyclic prerequisites',async()=>{
 const nodes=new Map(listeningSkills.map(skill=>[skill.id,skill]));
 assert.equal(nodes.size,10);
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const source=html.split('const listeningScripts=[')[1].split('const readingTexts=')[0];
 const names=new Set([...source.matchAll(/name:'([^']+)'/g)].map(match=>match[1]));
 function visit(id,ancestors){
  assert.ok(nodes.has(id),id);
  assert.ok(!ancestors.includes(id),'Cyclic prerequisite: '+id);
  for(const prerequisite of nodes.get(id).requires)visit(prerequisite,[...ancestors,id]);
 }
 for(const {id,dictation,comprehension} of listeningSkills){
  assert.ok(dictation||comprehension);
  if(dictation)assert.ok(names.has(dictation),dictation);
  if(comprehension)assert.ok(listeningComprehension.some(s=>s.id===comprehension),comprehension);
  visit(id,[]);
 }
});

test('dictation evidence includes compatible older records and uses the latest documented score',()=>{
 const name='A missed train',text='The next train leaves at four.';
 const now=Date.parse('2026-03-05T12:00:00Z');
 const old={user_id:'one',title:'Dictation · '+name,content:'The train leaves.',created_at:'2026-03-02T13:00:00Z',
  metadata:{kind:'dictation',score:40,reference:text}};
 const latest={...old,title:'Heading',created_at:'2026-03-04T11:00:00Z',metadata:{...old.metadata,exercise_name:name,score:80}};
 const rows=[latest,{...old,user_id:'another'},old,{...latest,created_at:'2026-03-06'},
  {...latest,metadata:{...latest.metadata,reference:'Different script'}},
  {...latest,metadata:{...latest.metadata,score:101}}];
 assert.deepEqual(listeningSkillEvidence(rows,'one',[{name,text}],now).get(name),{count:2,last:Date.parse(latest.created_at),score:80});
});
