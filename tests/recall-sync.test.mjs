import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeRecallOutcomes,normalizeRecallOutcomes,syncRecallOutcomes} from '../recall-sync.js';

const a='campaign-1-0:2|architecture-aux-base|2026-01-02T03:04:00.000Z';
const b='campaign-2-2:0|architecture-passive|2026-01-02T03:04:00+00:00';
const right={day:'2026-01-09',correct:true,count:1,streak:1};
const wrong={day:'2026-01-09',correct:false,count:1,streak:0};

test('merge preserves distinct episodes and does not add credit from two devices on the same day',()=>{
 assert.deepEqual(mergeRecallOutcomes({[a]:right,[b]:right},{[a]:wrong}),{[a]:wrong,[b]:right});
 const later={...right,day:'2026-01-12',count:2,streak:2};
 assert.deepEqual(mergeRecallOutcomes({[a]:later},{[a]:right}),{[a]:later});
 assert.deepEqual(normalizeRecallOutcomes({[a]:{...right,text:'private'},[b]:{...wrong,day:'2026-02-31'}}),{[a]:right});
});

function database(){
 const state={row:null,writes:0,conflict:false,beforeRead:null};
 const db={from(table){
  assert.equal(table,'rpg_recall_progress');
  let payload,operation='read';
  const filters={};
  const chain={
   select:()=>chain,eq(key,value){filters[key]=value;return chain;},
   insert(value){operation='insert';payload=value;return chain;},
   update(value){operation='update';payload=value;return chain;},
   single:()=>chain,maybeSingle:()=>chain,
   async then(resolve){
    if(operation==='read'){
     state.beforeRead?.();
     return resolve({data:structuredClone(state.row?.user_id===filters.user_id?state.row:null)});
    }
    if(operation==='insert'){
     if(state.row)return resolve({error:{code:'23505'}});
     state.row={revision:1,...payload};
    }else{
     if(state.conflict){
      state.conflict=false;
      state.row={...state.row,revision:state.row.revision+1,outcomes:{[a]:wrong}};
     }
     if(state.row?.user_id!==filters.user_id||state.row.revision!==filters.revision)return resolve({data:null});
     state.row={...state.row,...payload};
    }
    state.writes++;
    return resolve({data:{revision:state.row.revision}});
   }
  };
  return chain;
 }};
 return {db,state};
}

test('a concurrent write is merged after re-reading and an unchanged retry never writes',async()=>{
 const {db,state}=database();
 assert.deepEqual(await syncRecallOutcomes(db,'owner',()=>({[a]:right}),()=>true),{[a]:right});
 state.conflict=true;
 assert.deepEqual(await syncRecallOutcomes(db,'owner',()=>({[b]:right}),()=>true),{[a]:wrong,[b]:right});
 assert.equal(state.writes,2);
 await syncRecallOutcomes(db,'owner',()=>({[b]:right}),()=>true);
 assert.equal(state.writes,2);
 let current=true;
 state.beforeRead=()=>{current=false;};
 assert.equal(await syncRecallOutcomes(db,'owner',()=>({[a]:right}),()=>current),null);
 assert.equal(state.writes,2);
});
