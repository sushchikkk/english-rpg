import test from 'node:test';
import assert from 'node:assert/strict';
import {parsePracticeFeedback,savePracticeFeedback} from '../practice-feedback.js';

test('feedback packets retain only the comment and next step',()=>{
 assert.equal(parsePracticeFeedback('Check your past tense.'),'Добавленный комментарий\nCheck your past tense.');
 const packet=JSON.stringify({format:'english-rpg-feedback-v1',comment:' Keep the contrast. ',next_step:'Write an example.',xp:900,mastered:true});
 assert.equal(parsePracticeFeedback(packet),'Добавленный комментарий\nKeep the contrast.\n\nСледующий шаг\nWrite an example.');
 assert.throws(()=>parsePracticeFeedback('{"comment":"Try again"}'),/format/);
 assert.throws(()=>parsePracticeFeedback('{"bad":'),/JSON/);
});

test('feedback never replaces a competing comment and identical retries are acknowledged',async()=>{
 const item={id:5,user_id:'owner',correction:'Already saved'};
 const db={from(table){
  assert.equal(table,'rpg_learning_records');
  const filters=[];
  let values;
  const query={
   update(value){values=value;return query;},select(){return query;},
   eq(key,value){filters.push(row=>row[key]===value);return query;},
   is(key,value){return query.eq(key,value);},
   async maybeSingle(){
    if(!filters.every(match=>match(item)))return {data:null};
    if(values)Object.assign(item,values);
    return {data:{...item}};
   }
  };
  return query;
 }};
 const original={id:5,correction:null};
 await assert.rejects(savePracticeFeedback(db,'owner',original,'Competing version',()=>true),/уже есть/);
 assert.equal(await savePracticeFeedback(db,'owner',original,'Already saved',()=>true),true);
 assert.equal(await savePracticeFeedback(db,'owner',original,'Ignored',()=>false),false);
 assert.equal(item.correction,'Already saved');
});
