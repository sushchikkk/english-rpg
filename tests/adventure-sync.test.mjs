import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readAdventure,readAdventureMonth,sameAdventure,saveAdventure} from '../adventure-sync.js';

const scope={owner:'test-account',day:'2026-12-25'};
const plan=(checked=['a','b'])=>({minutes:60,checked,note:'synthetic practice'});
const row=(snapshot=plan(),revision=3,other={})=>({...snapshot,user_id:scope.owner,day:scope.day,revision,...other});

// Model the PostgREST query chain, owner/date predicates and optimistic revision
// compare-and-set without touching real user data or a live database.
function database(rows=[],beforeWrite=()=>{}){
 const writes=[];
 const db={from(table){assert.equal(table,'rpg_daily_plans');let operation='read',filters=[],payload,many=false,fields='';
  const q={select(value){fields=value;return q},eq(k,v){filters.push(r=>r[k]===v);return q},gte(k,v){filters.push(r=>r[k]>=v);return q},lt(k,v){filters.push(r=>r[k]<v);return q},order(k){assert.equal(k,'day');many=true;return q},maybeSingle(){return q},single(){return q},insert(v){operation='insert';payload=v;return q},update(v){operation='update';payload=v;return q},then(resolve,reject){return Promise.resolve().then(()=>{
   if(operation!=='read')beforeWrite(rows,operation);
   const found=rows.filter(r=>filters.every(f=>f(r)));
   if(operation==='read'&&many){assert.equal(fields,'day,minutes,checked');return {data:found.sort((a,b)=>a.day.localeCompare(b.day)).map(({day,minutes,checked})=>({day,minutes,checked:structuredClone(checked)}))};}
   if(operation==='insert'){if(rows.some(r=>r.user_id===payload.user_id&&r.day===payload.day))return {error:{code:'23505'}};const inserted={...structuredClone(payload),revision:1};rows.push(inserted);writes.push(inserted);return {data:{revision:1}};}
   if(operation==='update'){if(!found.length)return {data:null};assert.equal(found.length,1);Object.assign(found[0],structuredClone(payload));writes.push(structuredClone(found[0]));return {data:{revision:found[0].revision}};}
   assert.equal(fields,'minutes,checked,note,revision');return {data:found.length?structuredClone(found[0]):null};
  }).then(resolve,reject)}};return q}};
 return {db,rows,writes};
}

test('same daily plan uses symmetric mark sets without accepting duplicate-for-distinct replacements',()=>{
 assert.ok(sameAdventure(plan(),plan(['b','a'])));
 assert.ok(sameAdventure(plan(['a','a','b']),plan()));
 assert.equal(sameAdventure(plan(['a','a']),plan()),false);
 assert.equal(sameAdventure(plan(),plan(['a','a'])),false);
 assert.equal(sameAdventure(plan(null),plan()),false);
 assert.equal(sameAdventure(plan(),{...plan(),note:'different'}),false);
});

test('save retry adopts identical committed revision but rejects unequal duplicate cloud marks even with stale revision',async()=>{
 const existing=database([row()]);
 assert.deepEqual(await saveAdventure(existing.db,scope,plan(['b','a']),2),{revision:3});
 assert.equal(existing.writes.length,0);
 const duplicate=database([row(plan(['a','a']))]);
 assert.deepEqual(await saveAdventure(duplicate.db,scope,plan(),2),{conflict:true});
 assert.equal(duplicate.writes.length,0);
 assert.deepEqual(await saveAdventure(duplicate.db,scope,plan(),3),{revision:4});
 assert.deepEqual(duplicate.rows[0].checked,['a','b']);
});

test('cloud save cancels after read and rejects simultaneous inserts or revision races without overwriting',async()=>{
 const empty=database();
 assert.deepEqual(await saveAdventure(empty.db,scope,plan(),null,()=>false),{cancelled:true});
 assert.equal(empty.writes.length,0);
 const insertRace=database([],rows=>rows.push(row(plan(['other']),1)));
 assert.deepEqual(await saveAdventure(insertRace.db,scope,plan(),null),{conflict:true});
 assert.deepEqual(insertRace.rows[0].checked,['other']);
 const updateRace=database([row(plan(['old']),3)],rows=>Object.assign(rows[0],{revision:4,checked:['other']}));
 assert.deepEqual(await saveAdventure(updateRace.db,scope,plan(),3),{conflict:true});
 assert.deepEqual(updateRace.rows[0].checked,['other']);
});

test('daily plan and monthly history stay owner/date scoped; month reads exclude notes',async()=>{
 const first=row(plan(['first']),1,{day:'2026-12-01'}),last=row(plan(['last']),2,{day:'2026-12-31'});
 const sample=database([last,row(),first,row(plan(),1,{day:'2027-01-01'}),row(plan(),1,{user_id:'other-account'})]);
 assert.equal((await readAdventure(sample.db,scope)).revision,3);
 const month=await readAdventureMonth(sample.db,scope.owner,'2026-12-01','2027-01-01');
 assert.deepEqual(month.map(x=>x.day),['2026-12-01','2026-12-25','2026-12-31']);
 assert.ok(month.every(x=>!Object.hasOwn(x,'note')));
});
