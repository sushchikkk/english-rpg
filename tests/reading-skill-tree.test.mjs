import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {additionalReading} from '../reading-expansion.js';
import {readingSkillEvidence,readingSkills} from '../reading-skill-tree.js';

test('nine reading topics link real texts through acyclic prerequisites',async()=>{
 const nodes=new Map(readingSkills.map(skill=>[skill.id,skill]));
 assert.equal(nodes.size,9);
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const source=html.split('const readingTexts=')[1].split('const speakingScenarios=')[0];
 const legacy=new Set([...source.matchAll(/name:'([^']+)'/g)].map(match=>match[1]));
 const texts=new Set([...additionalReading.map(text=>text.id),...legacy]);
 function visit(id,ancestors){
  assert.ok(nodes.has(id),id);
  assert.ok(!ancestors.includes(id),'Cyclic prerequisite: '+id);
  for(const prerequisite of nodes.get(id).requires)visit(prerequisite,[...ancestors,id]);
 }
 for(const {id,texts:links} of readingSkills){
  assert.ok(links.length);
  for(const link of links)assert.ok(texts.has(link),link);
  visit(id,[]);
 }
});

test('reading evidence separates retells from checked answers for the current text',()=>{
 const text=additionalReading[0],answers=text.questions.map(q=>q[2]),total=answers.length;
 const checked={user_id:'one',title:'Reading · '+text.name,content:'Synthetic text.',created_at:'2026-03-02T11:00:00Z',
  metadata:{kind:'reading_studio',reader_id:text.id,total,score:total,answers}};
 const latest={...checked,created_at:'2026-03-03T11:00:00Z',metadata:{...checked.metadata,score:null,answers:null}};
 const inconsistent={...checked,metadata:{...checked.metadata,score:0}};
 const other={...checked,user_id:'two'};
 const future={...checked,created_at:'2026-03-06'};
 const legacy={...checked,title:'Reading · The portrait',metadata:{...checked.metadata,reader_id:null}};
 const wrongId={...legacy,metadata:{...legacy.metadata,reader_id:'unknown'}};
 const evidence=readingSkillEvidence([latest,checked,inconsistent,other,future,legacy,wrongId],'one',
  [text,{name:'The portrait',questions:text.questions}],Date.parse('2026-03-05T12:00:00Z'));
 assert.deepEqual(evidence.get(text.id),{saved:3,checked:1,last:Date.parse(latest.created_at),
  lastCheck:{score:total,total,timestamp:Date.parse(checked.created_at)}});
 assert.equal(evidence.get('The portrait').saved,1);
});
