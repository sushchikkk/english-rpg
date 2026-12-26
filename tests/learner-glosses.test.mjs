import {test} from 'node:test';
import assert from 'node:assert/strict';
import {learnerGlosses,enrichLearnerVocabulary} from '../learner-glosses.js';
import {createVocabularySearch,selectReviewDeck} from '../vocabulary-engine.js';
const original=g=>({id:g.id,word:g.word,part_of_speech:g.pos,definition_en:g.definition,translation:null,cefr:null,source:'Open English WordNet'});
test('original contextual glosses preserve IDs, source, CEFR and definitions; never overwrite existing data',()=>{
 assert.equal(learnerGlosses.length,128);assert.equal(new Set(learnerGlosses.map(g=>g.id)).size,128);
 const raw=learnerGlosses.map(original),result=enrichLearnerVocabulary(raw);
 assert.equal(result.length,raw.length);for(let i=0;i<raw.length;i++){const w=result[i],r=raw[i];assert.equal(w.id,r.id);assert.equal(w.word,r.word);assert.equal(w.part_of_speech,r.part_of_speech);assert.equal(w.definition_en,r.definition_en);assert.equal(w.cefr,r.cefr);assert.equal(w.source,r.source);assert.match(w.translation,/[а-яё]/i);assert.match(w.example_translation,/[а-яё]/i);assert.ok(w.example.length>10&&w.usage_note.length>10&&w.collocations.length===2);assert.equal(w.learner_gloss,true);assert.equal(r.translation,null);}
 const g=raw[0],existing={...g,translation:'Existing translation'},wrongWord={...g,word:'different'},wrongPos={...g,part_of_speech:'noun'},wrongDefinition={...g,definition_en:'different sense'};
 const mismatch=[existing,wrongWord,wrongPos,wrongDefinition,{...g,id:999999}];assert.deepEqual(enrichLearnerVocabulary(mismatch),mismatch);
 assert.equal(enrichLearnerVocabulary(result)[0],result[0]);
 const search=createVocabularySearch(result);assert.equal(search({translation:'learner'}).length,128);assert.ok(search({q:'достигать',translation:'learner'}).some(w=>w.word==='achieve'));
 assert.equal(selectReviewDeck(result,new Map(),{mode:'new',limit:20}).length,20);
 assert.match(search({q:'обвинять',translation:'learner'})[0].usage_note,/accuse someone of/);
 assert.match(search({q:'доступный по цене',translation:'learner'})[0].word,/affordable/);
});
