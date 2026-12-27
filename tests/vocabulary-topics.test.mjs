import test from 'node:test';
import assert from 'node:assert/strict';
import {matchesVocabularyTopic,vocabularyTopicProgress,vocabularyTopics} from '../vocabulary-topics.js';
import {createVocabularySearch,selectReviewDeck} from '../vocabulary-engine.js';

test('all vocabulary topics have linked prerequisites and a short practice prompt',()=>{
 const nodes=new Map(vocabularyTopics.map(topic=>[topic.id,topic]));
 assert.equal(vocabularyTopics.length,12);
 assert.equal(nodes.size,vocabularyTopics.length);
 function visit(id,ancestors){
  assert.ok(nodes.has(id),id);
  assert.ok(!ancestors.includes(id),'Cyclic prerequisite: '+id);
  for(const prerequisite of nodes.get(id).requires)visit(prerequisite,[...ancestors,id]);
 }
 for(const {id,practice} of vocabularyTopics){
  assert.ok(practice.trim());
  visit(id,[]);
 }
});

test('vocabulary topics use exact metadata and saved labels; search, deck and review counts agree',()=>{
 const words=[
  {id:1,word:'look after',translation:'заботиться',part_of_speech:'Phrasal-verb',collocations:['look after a child']},
  {id:2,word:'turn',translation:'поворачивать',definition_en:'Used in some phrasal verbs',register:'informal',collocations:['']},
  {id:3,word:'measure',translation:'измерять',topic_tags:['Academic English'],word_family:[{form:'measurement'}]},
  {id:4,word:'document',translation:'документ',category:'Work and Business',part_of_speech:'noun'}
 ];
 const now=Date.parse('2026-03-05T12:00:00Z');
 const last='2026-03-04T11:00:00Z',next='2026-03-06T11:00:00Z';
 const progress=new Map([
  [1,{knowledge_state:'active',due_at:last,last_reviewed_at:last}],
  [2,{last_reviewed_at:last,due_at:'invalid'}],
  [3,{knowledge_state:'passive',due_at:next,last_reviewed_at:last}]
 ]);
 const search=createVocabularySearch(words);
 const results=topic=>search({topic},progress,now).map(w=>w.id);
 assert.deepEqual(results('phrasal'),[1]);
 assert.deepEqual(results('formal'),[]);
 assert.deepEqual(results('academic'),[3]);
 assert.deepEqual(results('professional'),[4]);
 assert.deepEqual(results('families'),[3]);
 assert.deepEqual(results('passive'),[3]);
 assert.deepEqual(search({knowledge:'passive'},progress,now).map(w=>w.id),[3]);
 assert.deepEqual(search({knowledge:'active'},progress,now).map(w=>w.id),[1]);
 assert.deepEqual(search({knowledge:'unmarked',sort:'alpha'},progress,now).map(w=>w.id),[4,2]);
 assert.equal(matchesVocabularyTopic(words[1],null,'toString'),false);
 const selection=search({topic:'collocations'},progress,now);
 assert.deepEqual(selectReviewDeck(selection,progress,{mode:'due',now}).map(w=>w.id),[1]);
 assert.deepEqual(vocabularyTopicProgress(words,progress,'collocations',now),
  {total:1,saved:1,due:1,last:Date.parse(last),next:null});
 assert.equal(vocabularyTopicProgress(words,progress,'academic',now).next,Date.parse(next));
});
