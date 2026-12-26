import {mixedGrammarBank,mixedReviewLessons,legacyMixedReviewLessons} from './mixed-grammar.js?v=20261226-mixed10';
import {localDay} from './universe-engine.js';

export const masteryStages=['Не изучено','Discovered','Understood','Practiced','Mastered','Automatic'];
const mixedTopics=new Map(mixedGrammarBank.map(question=>[question.id,question.topic]));

export function mixedLessonEvidence(records,now=Date.now()){
 const evidence=new Map();
 for(const {metadata,created_at} of records){
  const timestamp=Date.parse(created_at);
  if(!Number.isFinite(timestamp)||timestamp>now||metadata?.kind!=='world_game'||metadata.partial===true||metadata.round_mode==='retry')continue;
  const ids=metadata.question_ids;
  if(!Array.isArray(ids)||ids.length!==10||new Set(ids).size!==10||metadata.answered!==10||metadata.total!==10)continue;
  const totals=new Map();
  for(const id of ids){
   const topic=mixedTopics.get(id);
   if(topic)totals.set(topic,(totals.get(topic)??0)+1);
  }
  const covers=map=>totals.size===Object.keys(map).length&&Object.keys(map).every(topic=>totals.has(topic));
  // Existing eight-topic rounds remain valid; new rounds must cover every current topic.
  if((!covers(legacyMixedReviewLessons)&&!covers(mixedReviewLessons))
   ||[...totals.values()].reduce((sum,n)=>sum+n,0)!==10)continue;
  for(const [topic,total] of totals){
   const result=metadata.topics?.[topic];
   if(result?.total!==total||result.correct!==total)continue;
   const lesson=mixedReviewLessons[topic];
   if(!evidence.has(lesson))evidence.set(lesson,new Set());
   evidence.get(lesson).add(localDay(timestamp));
  }
 }
 return evidence;
}

export function assessLesson({discovered,attempts=[],recalls=[],mixedDays=[],now=Date.now()}){
 const exams=attempts.filter(attempt=>{
  const date=Date.parse(attempt.created_at);
  return Number.isFinite(date)&&date<=now&&Number(attempt.total)>0;
 }).sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at));
 const recognized=exams.some(attempt=>attempt.passed===true);
 const typed=recalls.some(item=>item.streak>0);
 const scoped=recalls.filter(item=>item.streak===2&&item.completedOn);
 const today=localDay(now);
 const latest=exams[0];
 const latestPerfect=latest?.passed===true&&Number(latest.score)===Number(latest.total);
 const master=latestPerfect&&scoped.length>0&&scoped.length===recalls.length
  &&scoped.every(item=>[...mixedDays].some(day=>day>=localDay(item.errorAt)&&day!==item.completedOn&&day<=today));
 const level=master?4:recognized&&typed?3:recognized?2:discovered||exams.length||typed?1:0;
 return {level,recognized,typed,retained:scoped.length,mixed:[...mixedDays].length};
}

export function lessonDiscovery(owner,lessonId,mark=false){
 if(!owner)return false;
 const key='english-rpg:discovery:v1:'+owner+':'+lessonId;
 try{
  if(mark)localStorage.setItem(key,'1');
  return localStorage.getItem(key)==='1';
 }catch{return false;}
}
