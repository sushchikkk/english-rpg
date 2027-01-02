import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createVocabularySearch,createVocabularyFormLookup,createVocabularySpellingLookup,selectReviewDeck,scheduleReview,intervalLabel,fetchDictionaryPages,reviewDeckStats} from '../vocabulary-engine.js';
const now=Date.parse('2026-12-24T12:00:00Z');
const words=[{id:1,word:'homework',translation:'домашнее задание',example:'Do your work.',frequency_rank:1},{id:2,word:'work',translation:'работать',frequency_rank:99},{id:3,word:'workplace',translation:'рабочее место',frequency_rank:4},{id:4,word:'rain',definition_en:'water from clouds',frequency_rank:3},{id:5,word:'look forward to',translation:'ждать с нетерпением',category:'Phrasal verbs',cefr:'B1',frequency_rank:5}];
const date=delta=>new Date(now+delta).toISOString();
const progress=new Map([[1,{status:'review',due_at:date(-7000)}],[2,{status:'learning',due_at:date(-1000)}],[3,{status:'review',due_at:date(60000)}]]);

test('search prioritises exact headwords and supports Russian, translation and due filters',()=>{
 const search=createVocabularySearch(words);
 assert.deepEqual(search({q:'  Work '},progress,now).map(w=>w.id),[2,3,1]);
 assert.deepEqual(search({q:'работать'},progress,now).map(w=>w.id),[2]);
 assert.deepEqual(search({q:'look forward',level:'B1'},progress,now).map(w=>w.id),[5]);
 assert.deepEqual(search({translation:'english'},progress,now).map(w=>w.id),[4]);
 assert.deepEqual(search({status:'due'},progress,now).map(w=>w.id),[1,2]);
 assert.deepEqual(search({sort:'alpha'},progress,now).map(w=>w.id),[1,5,4,2,3]);
});
test('review decks do not pull future reviews or untranslated new reference entries',()=>{
 assert.deepEqual(selectReviewDeck(words,progress,{mode:'mixed',limit:5,now}).map(w=>w.id),[1,2,5]);
 assert.deepEqual(selectReviewDeck(words,progress,{mode:'due',limit:5,now}).map(w=>w.id),[1,2]);
 assert.deepEqual(selectReviewDeck(words,progress,{mode:'new',limit:5,now}).map(w=>w.id),[5]);
 assert.deepEqual(selectReviewDeck(words.filter(w=>w.id===3),progress,{mode:'mixed',limit:5,now}),[]);
});
test('SRS previews and writes share the same bounded schedule, including lapse and first Easy',()=>{
 const again=scheduleReview({repetitions:8,interval_days:40,ease_factor:2.5,lapses:2},'again',now);
 assert.equal(again.interval_days,0);assert.equal(again.lapses,3);assert.equal(again.repetitions,0);assert.equal(again.due_at,date(600000));assert.equal(intervalLabel(again.interval_days),'10 мин');
 assert.equal(scheduleReview({},'easy',now).interval_days,4);assert.equal(scheduleReview({},'good',now).interval_days,1);
 assert.equal(scheduleReview({repetitions:1,interval_days:1},'good',now).interval_days,3);
 assert.equal(scheduleReview({repetitions:2,interval_days:20,ease_factor:2.5},'good',now).status,'mastered');
 assert.equal(scheduleReview({repetitions:30,interval_days:999,ease_factor:3.5},'easy',now).interval_days,365);
 assert.throws(()=>scheduleReview({},'unknown',now));
});
test('parallel dictionary loading preserves order and falls back on missing or inconsistent counts',async()=>{
 const rows=Array.from({length:12742},(_,i)=>({id:i+1}));let active=0,peak=0,calls=0,fallbacks=0;
 const fetchPage=async(a,b,needCount)=>{calls++;active++;peak=Math.max(peak,active);await new Promise(r=>setTimeout(r,1));active--;return {data:rows.slice(a,b+1),count:needCount?rows.length:null};};
 const result=await fetchDictionaryPages(fetchPage,()=>{fallbacks++;return rows;});assert.deepEqual(result,rows);assert.equal(calls,26);assert.equal(peak,4);assert.equal(fallbacks,0);
 const missing=await fetchDictionaryPages(async()=>({data:rows.slice(0,500)}),()=>{fallbacks++;return rows;});assert.equal(missing.length,12742);assert.equal(fallbacks,1);
 const mismatch=await fetchDictionaryPages(async(a,b,c)=>({data:a===500?[]:rows.slice(a,b+1),count:c?rows.length:null}),()=>{fallbacks++;return rows;});assert.equal(mismatch.length,12742);assert.equal(fallbacks,2);
});


test('deck eligibility reports full totals, respects mode and excludes blank meanings',()=>{
 const pool=[...words,{id:6,word:'empty',translation:' ',definition_en:' '},{id:7,word:'reference',definition_en:'a source'}];
 const tracked=new Map(progress);tracked.set(4,{status:'review',due_at:date(-2000)});
 const stats=reviewDeckStats(pool,tracked,{mode:'mixed',limit:5,now});
 assert.deepEqual(stats,{due:3,fresh:1,untranslated:1,scheduled:1,missing:1,total:7,eligible:4,size:5,selected:4});
 for(const mode of ['mixed','due','new'])assert.equal(reviewDeckStats(pool,tracked,{mode,limit:5,now}).selected,selectReviewDeck(pool,tracked,{mode,limit:5,now}).length);
 assert.equal(reviewDeckStats([pool[6]],tracked,{mode:'new',now}).eligible,0);
});

test('vocabulary search recognises Russian е/ё and hyphen variants while preferring literal matches',()=>{
 const pool=[{id:10,word:'everybody',translation:'все',cefr:'A1'},{id:11,word:'everything',translation:'всё',cefr:'A1'},
  {id:12,word:'second-hand',translation:'подержанный',cefr:'B1'},
  {id:13,word:'second hand',translation:'секундная стрелка',cefr:'B2'},
  {id:14,word:'hedgehog',translation:'ёж',example:'A small hedgehog.'},
  {id:15,word:'clumsy',translation:'неуклюжий',usage_note:'тяжёлый шаг'}];
 const search=createVocabularySearch(pool);
 assert.deepEqual(search({q:'всё'}).slice(0,2).map(w=>w.id),[11,10]);assert.deepEqual(search({q:'все'}).slice(0,2).map(w=>w.id),[10,11]);
 assert.deepEqual(search({q:'еж'}).map(w=>w.id),[14]);assert.deepEqual(search({q:'тяжелый'}).map(w=>w.id),[15]);
 assert.deepEqual(search({q:'second hand'}).slice(0,2).map(w=>w.id),[13,12]);assert.deepEqual(search({q:'second‑hand'}).slice(0,2).map(w=>w.id),[12,13]);
 assert.deepEqual(search({q:'second hand',level:'B1'}).map(w=>w.id),[12]);assert.equal(pool[1].translation,'всё');assert.equal(pool[2].word,'second-hand');
 assert.deepEqual(search({q:'—'}).map(w=>w.id),[]);
});

test('possible dictionary forms preserve literal search and show only existing candidate headwords',()=>{
 const pool=['go','see','saw','run','study','work','make','wolf','wife','child','good','well','be','lie','lay','person','buy','book','bus'].map((word,i)=>({id:i+1,word,translation:'x'}));
 const lookup=createVocabularyFormLookup(pool),search=createVocabularySearch(pool);
 assert.deepEqual(lookup('WENT'),['go']);
 assert.deepEqual(lookup('saw'),['see']);assert.equal(search({q:'saw'})[0].word,'saw');
 assert.deepEqual(lookup('running'),['run']);assert.deepEqual(lookup('studied'),['study']);assert.deepEqual(lookup('worked'),['work']);
 assert.deepEqual(lookup('making'),['make']);assert.deepEqual(lookup('wolves'),['wolf']);assert.deepEqual(lookup('wives'),['wife']);
 assert.deepEqual(lookup('children'),['child']);assert.deepEqual(lookup('better'),['good','well']);assert.deepEqual(lookup('lying'),['lie']);
 assert.deepEqual(lookup('bought'),['buy']);assert.deepEqual(lookup('books'),['book']);assert.deepEqual(lookup('buses'),['bus']);
 assert.deepEqual(lookup('running quickly'),[]);assert.deepEqual(lookup('работал'),[]);assert.deepEqual(lookup('unknown'),[]);assert.deepEqual(lookup('constructor'),[]);
 assert.deepEqual(createVocabularyFormLookup([])('went'),[]);assert.equal(pool.length,19);
});


test('dictionary spelling suggestions are bounded, real headwords and never replace literal search',()=>{
 const pool=['work','word','world','receive','achieve','understand','understanding','glistening','hilarious','harmless','workplace'].map((word,i)=>({id:i+1,word,translation:'x',frequency_rank:i+1}));
 const lookup=createVocabularySpellingLookup(pool),search=createVocabularySearch(pool);
 assert.equal(lookup('wrok')[0],'work');assert.ok(lookup('recieve').includes('receive'));assert.ok(lookup('glistenning').includes('glistening'));assert.ok(lookup('hillariious').includes('hilarious'));
 assert.deepEqual(lookup('work'),[]);assert.deepEqual(lookup('under'),[]);assert.deepEqual(lookup('abc'),[]);assert.deepEqual(lookup('неверно'),[]);assert.deepEqual(lookup('work place'),[]);assert.deepEqual(lookup('zzzzzzzzzzzz'),[]);
 assert.deepEqual(search({q:'wrok'}),[]);const copy=lookup('wrok');copy.push('invented');assert.ok(!lookup('wrok').includes('invented'));assert.ok(lookup('wrok').length<=5);assert.equal(pool.length,11);
});
