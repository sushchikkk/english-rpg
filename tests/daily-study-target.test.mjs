import {test} from 'node:test';
import assert from 'node:assert/strict';
import {dailyStudyModes,dailyStudyTargetKey,readDailyStudyTarget,saveDailyStudyTarget,studyDayKey} from '../daily-study-target.js';
function memoryStorage(){
 const rows=new Map();
 return {rows,getItem:key=>rows.get(key)??null,setItem:(key,value)=>rows.set(key,value)};
}
test('daily load uses local calendar date and account scoped mode, without carrying yesterday over',()=>{
 const store=memoryStorage(),get=()=>store,weekday=new Date(2027,0,4,23,55),weekend=new Date(2027,0,3,0,5);
 assert.equal(studyDayKey(weekday),'2027-01-04');
 assert.equal(readDailyStudyTarget('a',weekday,get).minutes,60);
 assert.equal(readDailyStudyTarget('a',weekend,get).minutes,180);
 assert.equal(saveDailyStudyTarget('a',weekday,'minimum',get),true);
 assert.equal(readDailyStudyTarget('a',weekday,get).minutes,10);
 assert.equal(readDailyStudyTarget('b',weekday,get).minutes,60);
 assert.equal(readDailyStudyTarget('a',new Date(2027,0,5,0,1),get).minutes,60);
 assert.equal(saveDailyStudyTarget('b',weekday,'free',get),true);
 assert.equal(readDailyStudyTarget('b',weekday,get).minutes,120);
 assert.equal(readDailyStudyTarget('a',weekday,get).minutes,10);
 assert.equal(saveDailyStudyTarget('a',weekday,'workday',get),true);
 assert.equal(readDailyStudyTarget('a',weekday,get).minutes,45);
 assert.equal(saveDailyStudyTarget('a',weekday,'auto',get),true);
 assert.equal(readDailyStudyTarget('a',weekday,get).minutes,60);
 assert.equal(store.rows.size,2);
});
test('malformed, unsupported, or blocked device storage cannot claim a saved goal',()=>{
 const date=new Date(2027,0,4),store=memoryStorage(),get=()=>store;
 assert.equal(dailyStudyModes.length,4);
 for(const value of ['not json',JSON.stringify({day:'2027-01-04',mode:'100000'}),JSON.stringify({day:'2027-01-03',mode:'free'}),JSON.stringify(null)]){
  store.setItem(dailyStudyTargetKey('a'),value);assert.equal(readDailyStudyTarget('a',date,get).id,'auto');
 }
 assert.equal(saveDailyStudyTarget('a',date,'bad',get),false);
 assert.equal(saveDailyStudyTarget('',date,'minimum',get),false);
 const blocked=()=>{throw new Error('Storage disabled')};
 assert.equal(saveDailyStudyTarget('a',date,'minimum',blocked),false);
 assert.equal(readDailyStudyTarget('a',date,blocked).minutes,60);
 const silent=()=>({setItem(){},getItem(){return null}});
 assert.equal(saveDailyStudyTarget('a',date,'minimum',silent),false);
});
