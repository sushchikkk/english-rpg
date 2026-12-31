import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {echoBank,compareEchoWords} from '../echo-chamber.js';
import {synonymBank} from '../synonym-quest.js';
import {createOpenWorld} from '../open-world-engine.js';

test('dictation word alignment distinguishes omissions, substitutions and extra words',()=>{
 assert.deepEqual(compareEchoWords("I'll pick up the parcel after work.","I’ll pick the parcel before work!"),{missing:['up','after'],extra:['before']});
 assert.deepEqual(compareEchoWords('The train was late.', 'THE train was late!'),{missing:[],extra:[]});
 assert.deepEqual(compareEchoWords('the the bus','the bus'),{missing:['the'],extra:[]});
 assert.deepEqual(compareEchoWords('one two three','one very two three'),{missing:[],extra:['very']});
 assert.equal(compareEchoWords('a','b '.repeat(400)).extra.at(-1),'…');
});

for(const type of ['synonym','dictation','recall']){
 test(type+' retries only missed answered items, clears input and records actual IDs',async()=>{
 const dom=new JSDOM('<div id="view-training"><div id="owGames"></div></div>',{url:'https://example.test'});
 const $=id=>dom.window.document.getElementById(id);
 const bank=type==='synonym'?synonymBank:echoBank;
 const words=Array.from({length:16},(_,i)=>({id:i+1,word:'word'+(i+1),translation:'meaning'+(i+1),cefr:'A1'}));
 const records=type==='recall'?[]:[{metadata:{kind:'world_game',question_ids:bank.slice(1).map(q=>q.id)}}];
 const writes=[],audio=[];
 const ow=createOpenWorld({$,e:s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;'),getUser:()=>({id:'student'}),getLessons:()=>[],getRecords:()=>records,getWords:()=>words,getVocabProgress:()=>new Map(),speak:(text,rate)=>audio.push({text,rate}),db:{from:table=>({insert:async row=>{writes.push({table,row});return {error:null};}})},loadHub:async()=>{}});
 try{
 ow.openPage('training');$('owGames').querySelector('[data-start-game='+type+']').click();
 const q=type==='recall'?words.find(w=>w.translation===$('owGames').querySelector('.ow-card h2').textContent):bank[0];
 const answer=q.answer||q.word;
 const id=type==='recall'?'word-recall-'+q.id:q.id;
 function fill(v){
 if(type==='synonym'){const choice=[...$('owGames').querySelectorAll('input[name=gameChoice]')].find(x=>x.value===v);assert.ok(choice);choice.click();}
 else{$('owGameInput').value=v;$('owGameInput').dispatchEvent(new dom.window.Event('input'));}
 $('owGameCheck').click();
 }
 if(type==='dictation'){$('owGameAudio').click();assert.equal(audio.at(-1).text,answer);assert.ok(!$('owGames').textContent.includes(answer));}
 fill(type==='synonym'?q.options[1]:'incorrect response');
 if(type==='dictation')assert.match($('owGames').textContent,/Слова, которых не хватило/);
 $('owGameQuit').click();assert.match($('owGames').textContent,/1 из 8 ответов/);
 assert.ok($('owRetryMixed'));assert.match($('owRetryMixed').textContent,/· 1/);
 $('owGameSave').click();await new Promise(r=>setTimeout(r,0));
 assert.equal(writes[0].row.metadata.score,0);assert.deepEqual(writes[0].row.metadata.question_ids,[id]);assert.equal(writes[0].row.metadata.verified,false);
 $('owRetryMixed').click();assert.match($('owGames').textContent,/1\/1/);
 if(type==='synonym')assert.ok([...$('owGames').querySelectorAll('input[name=gameChoice]')].every(x=>!x.checked));else assert.equal($('owGameInput').value,'');
 if(type==='dictation'){$('owGameAudioSlow').click();assert.equal(audio.at(-1).text,answer);assert.equal(audio.at(-1).rate,.75);assert.ok(!$('owGames').textContent.includes(answer));}
 fill(answer);$('owGameCheck').click();assert.match($('owGames').textContent,/1 из 1 ответов/);assert.equal($('owRetryMixed'),null);
 $('owGameSave').click();await new Promise(r=>setTimeout(r,0));
 assert.equal(writes[1].row.metadata.round_mode,'retry');assert.equal(writes[1].row.metadata.score,1);assert.deepEqual(writes[1].row.metadata.question_ids,[id]);assert.equal(writes[1].row.metadata.verified,false);
 $('owNewMixed').click();assert.match($('owGames').textContent,/1\/8/);
 }finally{dom.window.close();}
 });
}
