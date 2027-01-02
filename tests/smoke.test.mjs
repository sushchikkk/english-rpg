import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,dirname,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {JSDOM} from 'jsdom';
import {additionalReading,scoreReading} from '../reading-expansion.js';
import {clauseEditingScenarios} from '../clause-editor.js';
import {transformBank,makeTransformRound,matchesTransform,transformReviewLessons} from '../sentence-transform.js';
import {writingQuests,countWritingWords,normalizeWritingState,writingPacket} from '../writing-workshop.js';
import {mixedGrammarBank,makeMixedRound} from '../mixed-grammar.js';
import {campaignLessons} from '../campaign-content.js';
import {foundationLessons} from '../foundation-expansion.js';
import {worldAdventures} from '../world-adventures.js';
import {worldSkillNodes} from '../world-skills-games.js';
import {worldMicrodrills} from '../world-microdrills.js';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const pause=ms=>new Promise(r=>setTimeout(r,ms));
function mockedDatabase(){
 const user={id:'mock-user',email:'mock@example.invalid'};
 const tables={rpg_profiles:[{user_id:user.id,xp:430,level:4,language_progress:27,completed_quests:[0,1,2],achievements:[],skill_progress:{grammar:30,vocabulary:30,speaking:20,listening:20,reading:20}}],rpg_vocabulary:[{id:1,word:'work',translation:'работать',part_of_speech:'verb',category:'Daily life',cefr:'A1',definition_en:'do a job',example:'I am still working.',example_translation:'Я всё ещё работаю.'},{id:3344,word:'achieve',part_of_speech:'verb',category:'Daily life',definition_en:'to gain with effort',translation:null},{id:9000,word:'rain',part_of_speech:'noun',category:'Daily life',definition_en:'water falling from clouds',translation:null}]};
 const writes=[];const state={tables,writes,user,failNextWrite:false,failNextRead:null,delay:5};
 function query(table){let payload,kind='select',filters=[],one=false,start=0,end=9999,needCount=false;const obj={select(_cols,options){needCount=options?.count==='exact';return obj},is(k,v){filters.push(r=>(r[k]??null)===v);return obj},update(v){kind='update';payload=v;return obj},eq(k,v){filters.push(r=>r[k]===v);return obj},in(k,vs){filters.push(r=>vs.includes(r[k]));return obj},not(){return obj},order(){return obj},range(s,e){start=s;end=e;return obj},limit(n){end=n-1;return obj},maybeSingle(){one=true;return obj},single(){one=true;return obj},insert(v){kind='insert';payload=v;return obj},upsert(v){kind='upsert';payload=v;return obj},delete(){kind='delete';return obj},then(resolve,reject){return new Promise(done=>setTimeout(async()=>{if(kind==='insert'&&payload?.metadata?.kind==='reading_studio'&&state.readingGate)await state.readingGate;if(kind==='insert'&&payload?.metadata?.kind==='roleplay'&&state.speakingGate)await state.speakingGate;if(kind==='insert'&&payload?.metadata?.kind==='dictation'&&state.dictationGate)await state.dictationGate;if(kind==='insert'&&table==='rpg_study_sessions'&&payload?.activity==='Delayed original session'&&state.journalGate)await state.journalGate;if(kind!=='select'){if(state.failNextWrite){state.failNextWrite=false;done({error:{code:'42501',message:'test offline'}});return;}if(kind==='update'){const row=(tables[table]||[]).find(r=>filters.every(f=>f(r)));if(row)Object.assign(row,payload);done({data:row??null,error:null});return;}let r={id:writes.length+1,created_at:new Date().toISOString(),...payload};const list=(tables[table]??=[]);if(kind==='upsert'&&table==='rpg_personal_items'){const i=list.findIndex(x=>x.user_id===r.user_id&&x.kind===r.kind&&x.item_key===r.item_key);if(i>=0)list.splice(i,1,r);else list.push(r);}else if(kind==='upsert'&&table==='rpg_vocabulary_progress'){const i=list.findIndex(x=>x.user_id===r.user_id&&x.word_id===r.word_id);if(i>=0)list.splice(i,1,r);else list.push(r);}else list.push(r);writes.push({table,kind,row:r});if(table==='rpg_learning_records'&&state.uncertainStudioWrite){state.uncertainStudioWrite=false;done({data:null,error:{message:'response lost'}});return;}if(table==='rpg_study_sessions'&&state.uncertainJournalWrite){state.uncertainJournalWrite=false;done({data:null,error:{message:'response lost'}});return;}if(table==='rpg_vocabulary_progress'&&state.uncertainVocabWrite){state.uncertainVocabWrite=false;done({data:null,error:{message:'response lost'}});return;}done({data:r,error:null});}else{if(state.failNextRead===table){state.failNextRead=null;done({error:{message:'test read error'}});return;}const all=(tables[table]||[]).filter(r=>filters.every(f=>f(r))),rows=all.slice(start,end+1);done({data:one?rows[0]||null:rows,error:null,count:needCount?all.length:null});}},state.delay)).then(resolve,reject)}};return obj;}
 function planQuery(){
  const plans=(tables.rpg_daily_plans??=[]);
  const filters=[];
  let operation='read',payload,many=false;
  const chain={
   select:()=>chain,single:()=>chain,maybeSingle:()=>chain,
   order(){many=true;return chain;},
   gte(key,value){filters.push(row=>row[key]>=value);return chain;},
   lt(key,value){filters.push(row=>row[key]<value);return chain;},
   eq(key,value){filters.push(row=>row[key]===value);return chain;},
   insert(value){operation='insert';payload=value;return chain;},
   update(value){operation='update';payload=value;return chain;},
   then(resolve,reject){
    return pause(state.delay).then(()=>{
     if(operation!=='read'&&state.failNextWrite){
      state.failNextWrite=false;
      return {error:{message:'test offline'}};
     }
     if(operation==='insert'){
      if(plans.some(row=>row.user_id===payload.user_id&&row.day===payload.day))return {error:{code:'23505'}};
      const row={...payload,revision:1};
      plans.push(row);
      return {data:structuredClone(row)};
     }
     const matched=plans.filter(row=>filters.every(matches=>matches(row)));
     if(many)return {data:structuredClone(matched)};
     const row=matched[0];
     if(row&&operation==='update')Object.assign(row,payload);
     return {data:row?structuredClone(row):null};
    }).then(resolve,reject);
   }
  };
  return chain;
 }
 const client={from:table=>table==='rpg_daily_plans'?planQuery():query(table),rpc:async(name,args)=>{if(name==='submit_campaign_exam'){
 state.examSubmissions=(state.examSubmissions||[]);state.examSubmissions.push({id:args.p_exam_id,answers:[...args.p_answers]});
 await pause(state.delay);
 if(state.failExam){state.failExam=false;return {data:null,error:{message:'test offline'}};}
 const total=args.p_answers.length,row={id:1000+state.examSubmissions.length,user_id:user.id,exam_id:args.p_exam_id,created_at:new Date().toISOString(),score:0,total,passed:false,reward:0};
 (tables.rpg_exam_attempts??=[]).push(row);return {data:{score:0,total,passed:false,reward:0,correct:args.p_answers.map(()=>false)},error:null};
 }if(name==='submit_world_quest'){state.worldSubmitted=[...args.p_answers];await pause(state.delay);return {data:{score:1,correct:[true,false,false],reward:0},error:null};}return {data:null,error:null}},auth:{getSession:async()=>{state.sessionCalls=(state.sessionCalls||0)+1;if(state.sessionGate)await state.sessionGate;if(state.sessionReject)throw Error("test network");return state.sessionResult??{data:{session:{user}},error:null};},onAuthStateChange(callback){state.authCallback=callback;},signInWithOtp:async(args)=>{state.linkCalls=(state.linkCalls||[]);state.linkCalls.push(args);if(state.linkGate)await state.linkGate;if(state.linkReject)throw Error('test network');return {error:state.linkError||null};},signOut:async()=>{state.logoutCalls=(state.logoutCalls||0)+1;if(state.logoutGate)await state.logoutGate;if(state.logoutReject)throw Error('test network');return {error:state.logoutError||null};}}};
 return {state,client};
}
async function waitFor(fn){for(let i=0;i<200;i++){if(fn())return;await pause(10);}throw Error('Timed out waiting for '+fn.toString());}

test('mixed grammar bank is balanced, unique, and gives ten questions without repeating the previous round',()=>{
 assert.equal(mixedGrammarBank.length,160);assert.equal(new Set(mixedGrammarBank.map(q=>q.id)).size,160);assert.equal(new Set(mixedGrammarBank.map(q=>q.prompt)).size,160);
 assert.equal(new Set(mixedGrammarBank.map(q=>q.topic)).size,10);for(const topic of new Set(mixedGrammarBank.map(q=>q.topic)))assert.equal(mixedGrammarBank.filter(q=>q.topic===topic).length,16);
 for(const q of mixedGrammarBank){assert.equal(q.choices.length,4);assert.equal(new Set(q.choices).size,4);assert.equal(q.choices.filter(x=>x===q.answer).length,1);assert.ok(q.explanation.length>15);}
 const fresh=makeMixedRound(mixedGrammarBank.slice(0,140).map(q=>q.id));assert.equal(fresh.length,10);assert.ok(fresh.every(q=>Number(q.id.slice(6))>140));assert.equal(new Set(fresh.map(q=>q.topic)).size,10);
 const one=makeMixedRound();const two=makeMixedRound(one.map(q=>q.id));assert.equal(one.length,10);assert.equal(new Set(one.map(q=>q.topic)).size,10);assert.equal(new Set(one.map(q=>q.id)).size,10);assert.ok(two.every(q=>!one.some(p=>q.id===p.id)));
});

test('reading expansion has 45 distinct original passages and 180 valid questions',()=>{
 assert.equal(additionalReading.length,45);assert.equal(new Set(additionalReading.map(r=>r.id)).size,45);assert.equal(new Set(additionalReading.map(r=>r.level)).size,8);
 for(const r of additionalReading){assert.ok(r.text.length>150);assert.equal(r.questions.length,4);for(const q of r.questions){assert.equal(q[1].length,3);assert.equal(new Set(q[1]).size,3);assert.ok(q[1][q[2]]);assert.ok(q[3].length>5);}assert.equal(scoreReading(r.questions,r.questions.map(q=>q[2])),4);assert.equal(scoreReading(r.questions,[null,0,0,0]),null);assert.equal(scoreReading(r.questions,[0,0,0,0]),r.questions.filter(q=>q[2]===0).length);}
});

test('Sentence Forge: balanced new rounds and controlled answer variants',()=>{
 assert.equal(transformBank.length,48);assert.equal(new Set(transformBank.map(q=>q.id)).size,48);
 const round=makeTransformRound(),next=makeTransformRound(round.map(q=>q.id));assert.equal(round.length,8);assert.equal(new Set(round.map(q=>q.topic)).size,8);for(const topic of new Set(transformBank.map(q=>q.topic)))assert.equal(transformBank.filter(q=>q.topic===topic).length,6);assert.ok(next.every(q=>!round.some(x=>x.id===q.id)));
 const q=transformBank.find(x=>x.answer==='Nina did not find a silver coin yesterday.');
 assert.ok(matchesTransform(q,"Nina didn’t find a silver coin yesterday!"));assert.ok(!matchesTransform(q,"Nina didn't found a silver coin yesterday"));
 assert.ok(matchesTransform(transformBank.find(x=>x.answer==='I will not send the parcel today.'),"I won't send the parcel today."));
 const embedded=transformBank.find(x=>x.answer==='I wonder if the parcel has arrived.');
 assert.ok(matchesTransform(embedded,'I wonder whether the parcel has arrived.'));
 assert.ok(!matchesTransform(embedded,'I wonder whether has the parcel arrived.'));
 const passive=transformBank.find(x=>x.answer.startsWith('Having been weighed'));
 assert.ok(matchesTransform(passive,'Having been weighed, the parcel was sent to Berlin.'));
 assert.ok(!matchesTransform(passive,'Having weighed, the parcel was sent to Berlin.'));
 assert.ok(matchesTransform(transformBank.find(x=>x.answer==='You must not leave the keys at reception.'),"You mustn't leave the keys at reception."));

 for(const item of transformBank){assert.ok(item.prompt.includes('→'));assert.ok(item.explanation);assert.ok(matchesTransform(item,item.answer));assert.ok(campaignLessons.some(l=>l.id===transformReviewLessons[item.topic]));}
});

test('writing quest content and draft normalization',()=>{
 assert.equal(writingQuests.length,46);assert.equal(new Set(writingQuests.map(q=>q.id)).size,46);assert.equal(new Set(writingQuests.map(q=>q.prompt)).size,46);
 for(const level of ['A0–A1','A2','B1','B2','C1','C1–C2','C2+'])assert.ok(writingQuests.some(q=>q.level===level));
 for(const q of writingQuests){assert.ok(q.min<q.max);assert.ok(q.prompt.length>100);assert.equal(q.checks.length,5);}
 assert.equal(countWritingWords("I didn't find my second-hand bag."),6);
 const q=writingQuests[0],s=normalizeWritingState({draft:'A story',revision:'Edited story',stage:'revision',checks:[0,0,9,-1,2]},q);
 assert.deepEqual(s.checks,[0,2]);assert.equal(s.stage,'revision');assert.match(writingPacket(q,s),/Original draft.*A story/s);assert.match(writingPacket(q,s),/Edited story/);assert.match(writingPacket(q,s),/TWO most important/);
 assert.equal(normalizeWritingState({stage:'revision'},q).stage,'draft');
});

test('campaign and world content reference integrity',()=>{
 const lessons=[...campaignLessons,...foundationLessons],ids=new Set(lessons.map(l=>l.id));assert.equal(lessons.length,75);assert.equal(ids.size,75);assert.equal(new Set(lessons.map(l=>l.chapter)).size,8);assert.equal(lessons.filter(l=>l.boss).length,7);
 assert.equal(worldAdventures.length,40);assert.equal(new Set(worldAdventures.map(q=>q.id)).size,40);assert.equal(worldAdventures.filter(q=>q.boss).length,10);
 for(const q of [...lessons,...worldAdventures])for(const x of q.questions){assert.ok(x.prompt?.trim());assert.ok(x.choices.length>=2);assert.equal(new Set(x.choices).size,x.choices.length);}
 assert.equal(worldSkillNodes.length,150);assert.equal(Object.keys(worldMicrodrills).length,150);for(const n of worldSkillNodes){assert.ok(ids.has(n.lessonId),n.id);const q=worldMicrodrills[n.id];assert.ok(q&&q.choices[q.answer]!==undefined,n.id);}
});

test('real entry point: mocked authentication, all navigation, journal writes, error recovery and mixed training',async()=>{
 const html=await readFile(join(root,'index.html'),'utf8');const dom=new JSDOM(html,{url:'https://example.invalid/english-rpg/'});const {window}=dom;
 for(const key of ['window','document','localStorage','location','history','navigator','FormData','Event','HTMLElement','URL','Blob','File','SpeechSynthesisUtterance']){if(key in window)Object.defineProperty(globalThis,key,{value:window[key],configurable:true,writable:true});}
 // Node's URL class is compatible with import resolution; jsdom URL is used by app code only.
 globalThis.alert=msg=>{throw Error('Unexpected alert: '+msg)};
 window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};
 const {state,client}=mockedDatabase();globalThis.__rpgTestClient=client;globalThis.fetch=async input=>{const file=String(input).replace(/^\.\//,'');if(!['cmu-pronunciations.json','openrussian-reference.json'].includes(file))throw Error('Unexpected fetch: '+input);return {ok:true,json:async()=>JSON.parse(await readFile(join(root,file),'utf8'))};};
 const tmp=await mkdtemp(join(tmpdir(),'rpg-test-'));
 try{
  const script=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1].replace(/from ["']\.\/([^"']+)["']/g,(_,p)=>`from ${JSON.stringify(pathToFileURL(join(root,p.split('?')[0])).href+(p.includes('?')?'?'+p.split('?')[1]:''))}`).replace(/import \{ createClient \} from '[^']+';/,'const createClient=()=>globalThis.__rpgTestClient;');
  const code=script+'\nexport {handleSession, syncAccount, selectWorkspace, loadLearningHub};';await writeFile(join(tmp,'app.mjs'),code);
  state.sessionReject=true;
  const app=await import(pathToFileURL(join(tmp,'app.mjs')).href);const $=id=>document.getElementById(id);
  await waitFor(()=>$('retryAuth').hidden===false);
  assert.match($('authMsg').textContent,/Проверка сессии прервалась/);assert.equal($('app').hidden,true);
  state.sessionReject=false;state.sessionResult={data:null,error:{message:'test offline'}};$('retryAuth').click();
  await waitFor(()=>$('retryAuth').hidden===false);assert.match($('authMsg').textContent,/Не удалось проверить/);
  state.sessionResult=null;let finishInitial;state.sessionGate=new Promise(resolve=>{finishInitial=resolve;});
  $('retryAuth').click();const authSubmit=$('loginForm').querySelector('[type="submit"]');assert.equal(authSubmit.disabled,true);
  $('retryAuth').dispatchEvent(new window.Event('click'));assert.equal(state.sessionCalls,3);
  $('email').value='mock@example.invalid';$('loginForm').dispatchEvent(new window.Event('submit',{cancelable:true}));assert.equal(state.linkCalls,undefined);
  finishInitial();await waitFor(()=>authSubmit.disabled===false);state.sessionGate=null;
  await waitFor(()=>$('sync').textContent.includes('синхронизировано'));assert.equal($('app').hidden,false);assert.equal($('statXp').textContent,'430');
  const dailyWrites=state.writes.length;
  assert.equal($('dailyStudyMode').value,'auto');
  $('dailyStudyMode').value='minimum';$('dailyStudyMode').dispatchEvent(new window.Event('change'));
  assert.equal($('dailyStudyMode').value,'minimum');assert.match($('dailyObjectives').textContent,/0 \/ 10 мин/);
  assert.match($('dailyStudyModeHint').textContent,/запасной минимум/);
  assert.equal(document.activeElement,$('dailyStudyMode'));
  assert.equal(state.writes.length,dailyWrites);assert.equal($('statXp').textContent,'430');
  const realTargetWrite=window.Storage.prototype.setItem;
  window.Storage.prototype.setItem=function(){throw Error('Storage disabled');};
  try{
   $('dailyStudyMode').value='free';$('dailyStudyMode').dispatchEvent(new window.Event('change'));
   assert.equal($('dailyStudyMode').value,'minimum');assert.match($('dailyStudyModeStatus').textContent,/Не удалось сохранить/);
  }finally{window.Storage.prototype.setItem=realTargetWrite;}
  // Every section is reachable and renders using a synthetic account, never the real database.
  for(const tab of document.querySelectorAll('[data-tab]')){tab.click();assert.equal($('view-'+tab.dataset.tab).hidden,false,tab.dataset.tab);}
  app.selectWorkspace('grammar');
  const vpc=$('verbPatternCards'),vpcControl=k=>vpc.querySelector('[data-vpc="'+k+'"]');
  assert.equal(vpcControl('heading').textContent,'admit');assert.equal(vpcControl('answer'),null);
  const vpcWrites=state.writes.length;vpcControl('reveal').click();assert.match(vpcControl('answer').textContent,/V-ing/);
  vpcControl('known').click();assert.equal(vpcControl('heading').textContent,'advise');assert.equal(state.writes.length,vpcWrites);
  assert.equal($('statXp').textContent,'430');
  const vct=$('verbPatternContrasts'),vctControl=k=>vct.querySelector('[data-vct="'+k+'"]');
  vctControl('start').click();assert.equal(vctControl('check').disabled,true);
  vct.querySelector('input').click();vctControl('check').click();assert.ok(vctControl('feedback').textContent.length>10);
  assert.equal(state.writes.length,vpcWrites);assert.equal($('statXp').textContent,'430');
  app.selectWorkspace('exams');
  const examCenter=$('view-exams'),examCards=()=>examCenter.querySelectorAll('[data-ec-card]');
  assert.equal(examCards().length,7);
  const placement=$('placementDiagnostic'),placementField=key=>placement.querySelector('[data-placement-'+key+']');
  const writesBeforePlacement=state.writes.length;
  placementField('start').click();
  assert.equal(placementField('next').disabled,true);
  assert.match(placement.textContent,/Задание 1\/24/);
  placement.querySelector('input[value="-1"]').click();
  placementField('next').click();
  assert.match(placement.textContent,/Задание 2\/24/);
  placementField('exit').click();
  assert.equal(placementField('result'),null);
  const receptive=$('receptiveTests');
  receptive.querySelector('[data-rt-start="reading"]').click();
  assert.match(receptive.textContent,/The plant swap in Mill Lane/);
  assert.equal(receptive.querySelectorAll('fieldset').length,4);
  assert.equal(receptive.querySelector('[data-rt-next]').disabled,true);
  receptive.querySelector('input[value="-1"]').click();
  const receptiveDraftKey='english-rpg:receptive:v1:'+state.user.id+':draft';
  assert.equal(JSON.parse(localStorage.getItem(receptiveDraftKey)).answers[0][0],-1);
  app.selectWorkspace('dashboard');app.selectWorkspace('exams');
  assert.equal(receptive.querySelector('input[value="-1"]').checked,true);
  receptive.querySelector('[data-rt-exit]').click();
  assert.equal(JSON.parse(localStorage.getItem(receptiveDraftKey)),null);
  assert.ok(receptive.querySelector('[data-rt-start="listening"]'));
  assert.equal(state.writes.length,writesBeforePlacement);
  const examFilter=examCenter.querySelector('[data-ec-status]');
  examFilter.value='locked';examFilter.dispatchEvent(new window.Event('change'));
  const guardian=examCenter.querySelector('[data-ec-card="campaign-2-9"]');
  assert.ok(guardian);assert.match(guardian.textContent,/B1 Guardian Trial/);
  guardian.querySelector('[data-ec-lesson="campaign-2-9"]').click();
  assert.equal($('view-academy').hidden,false);assert.equal($('submitExam').disabled,true);
  app.selectWorkspace('exams');
  examCenter.querySelector('[data-ec-history]').click();
  assert.equal($('view-journal').hidden,false);assert.equal(document.activeElement,$('examHistory'));
  // Mobile disclosure focuses the current option and restores a visible target on dismiss/navigation.
  app.selectWorkspace('dashboard');const mobile=$('mobileNavToggle'),menu=$('workspaceNav');
  assert.equal(mobile.getAttribute('aria-controls'),menu.id);mobile.click();
  assert.equal(mobile.getAttribute('aria-expanded'),'true');assert.equal(document.activeElement,menu.querySelector('[data-tab="dashboard"]'));
  document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
  assert.equal(mobile.getAttribute('aria-expanded'),'false');assert.equal(document.activeElement,mobile);assert.ok(!menu.classList.contains('mobile-open'));
  mobile.click();menu.querySelector('[data-tab="grammar"]').click();assert.equal(mobile.getAttribute('aria-expanded'),'false');assert.equal(document.activeElement,$('workspaceTitle'));assert.equal($('view-grammar').hidden,false);
  app.selectWorkspace('campaign');
  assert.equal($('world').querySelectorAll('[data-route-chapter]').length,8);
  const lockedEpoch=$('world').querySelector('[data-route-chapter="2"]');
  lockedEpoch.click();
  assert.equal(lockedEpoch.getAttribute('aria-pressed'),'true');
  assert.match($('epochDetail').textContent,/Условие открытия/);
  $('epochDetail').querySelector('[data-epoch-missions]').click();
  assert.equal($('campaignLevel').value,'2');
  assert.equal($('world').querySelector('[data-chapter="2"]').open,true);
  app.selectWorkspace('skilltree');
  const tree=$('grammarSkillTree'),treeNode=id=>tree.querySelector('.grammar-tree-list [data-grammar-node="'+id+'"]');
  assert.equal(tree.querySelectorAll('.grammar-tree-list button').length,19);
  assert.ok($('owSkillNodes').querySelector('[data-node]'));
  treeNode('syntax').click();
  assert.equal(document.activeElement,treeNode('syntax'));
  assert.match($('grammarTreeTitle').textContent,/Advanced Syntax/);
  $('grammarTreeDetail').querySelector('[data-grammar-node="participles"]').click();
  assert.equal(document.activeElement,$('grammarTreeDetail'));
  assert.match($('grammarTreeTitle').textContent,/Participle Clauses/);
  const writesBeforeTree=state.writes.length;
  $('grammarTreeDetail').querySelector('[data-grammar-lesson]').click();
  assert.equal($('view-academy').hidden,false);
  assert.match($('academyContent').querySelector('h2').textContent,/Clause & Phrase Peaks/);
  assert.equal($('submitExam').disabled,true);
  assert.equal(state.writes.length,writesBeforeTree);
  app.selectWorkspace('skilltree');
  $('grammarTreeDetail').querySelector('[data-grammar-reference]').click();
  assert.equal($('view-grammar').hidden,false);assert.equal(document.activeElement,$('grammarArticle'));
  assert.match($('grammarArticleTitle').textContent,/Participle clauses/);
  app.selectWorkspace('skilltree');treeNode('auxiliaries').click();
  const grammarWriting=tree.querySelector('[data-grammar-writing="model-volunteer-shift-questions"]');assert.ok(grammarWriting);
  grammarWriting.click();assert.equal($('view-writing').hidden,false);assert.equal($('writingQuest').value,'model-volunteer-shift-questions');assert.equal(document.activeElement,$('writingWorkshop'));
  assert.equal($('writingDraft').value,'');assert.equal($('writingChecks'),null);assert.equal(state.writes.length,writesBeforeTree);
  app.selectWorkspace('skilltree');treeNode('quantifiers').click();
  tree.querySelector('[data-grammar-writing="model-collectors-fair-stock"]').click();
  assert.equal($('view-writing').hidden,false);assert.equal($('writingQuest').value,'model-collectors-fair-stock');
  assert.match($('writingSource').textContent,/24 figures/);assert.equal($('writingModelToggle'),null);assert.equal(state.writes.length,writesBeforeTree);
  app.selectWorkspace('skilltree');treeNode('syntax').click();
  tree.querySelector('[data-grammar-writing="model-exhibition-evidence"]').click();
  assert.equal($('view-writing').hidden,false);assert.equal($('writingQuest').value,'model-exhibition-evidence');
  assert.match($('writingSource').textContent,/missing film licence/);assert.equal($('writingModelToggle'),null);assert.equal(state.writes.length,writesBeforeTree);
  $('writingQuest').value='platform-three';$('writingQuest').dispatchEvent(new window.Event('change'));
  app.selectWorkspace('skilltree');
  const vocabularyTree=$('vocabularySkillTree');
  assert.equal(vocabularyTree.querySelectorAll('.grammar-tree-list button').length,12);
  vocabularyTree.querySelector('[data-vocabulary-topic="formal"]').click();
  $('vocabularyTreeDetail').querySelector('[data-vocabulary-topic="synonyms"]').click();
  assert.equal(document.activeElement,$('vocabularyTreeDetail'));
  vocabularyTree.querySelector('[data-vocabulary-topic-open]').click();
  assert.equal($('view-vocabulary').hidden,false);assert.equal($('vocabSkillTopic').value,'synonyms');
  assert.match($('vocabResults').textContent,/из 0/);
  $('vocabReset').click();assert.equal($('vocabSkillTopic').value,'');
  const unmarkedCard=$('vocabCards').querySelector('[data-word-card="1"]');
  assert.ok(unmarkedCard);assert.match(unmarkedCard.querySelector('.vocab-meta:nth-of-type(2)').textContent,/Без отметки/);
  assert.equal(unmarkedCard.querySelectorAll('[data-knowledge].selected').length,0);
  $('vocabKnowledge').value='passive';$('vocabKnowledge').dispatchEvent(new window.Event('change'));assert.match($('vocabResults').textContent,/из 0/);
  $('vocabKnowledge').value='unmarked';$('vocabKnowledge').dispatchEvent(new window.Event('change'));assert.ok($('vocabCards').querySelector('[data-word-card="1"]'));
  $('vocabReset').click();assert.equal(state.writes.length,writesBeforeTree);
  // A read-only reference must never alter XP or save evidence, even when opening a linked lesson.
  app.selectWorkspace('vocabulary');const phraseLab=$('phraseContextLab');assert.ok(phraseLab);assert.equal(phraseLab.querySelectorAll('input').length,8);assert.match(phraseLab.textContent,/Active vocabulary/);assert.match(phraseLab.textContent,/с нетерпением/);
  const phraseChoice=phraseLab.querySelector('[data-swc-choice]'),phraseWrites=state.writes.length;assert.equal(phraseChoice.options.length,12);phraseChoice.value='collectors-market';phraseChoice.dispatchEvent(new window.Event('change'));assert.match(phraseLab.textContent,/редким|rare figure/);assert.match(phraseLab.textContent,/случайно наткнулся/);assert.equal(phraseLab.querySelectorAll('input').length,8);phraseChoice.value='neighbours-arrangement';phraseChoice.dispatchEvent(new window.Event('change'));assert.match(phraseLab.textContent,/quiet hours/);assert.equal(phraseLab.querySelectorAll('input').length,8);
  phraseChoice.value='unexpected-shift-swap';phraseChoice.dispatchEvent(new window.Event('change'));assert.match(phraseLab.textContent,/Friday shift/);assert.equal(phraseLab.querySelectorAll('input').length,8);phraseChoice.value='reading-a-strong-claim';phraseChoice.dispatchEvent(new window.Event('change'));assert.match(phraseLab.textContent,/original figures/);assert.equal(phraseLab.querySelectorAll('input').length,8);
  phraseChoice.value='second-hand-find';phraseChoice.dispatchEvent(new window.Event('change'));
  assert.match(phraseLab.textContent,/закончился запас/);const phraseInputs=[...phraseLab.querySelectorAll('input')];
  ['run out of','put off','try on','make up her mind','turned out','bring down','worth','ended up'].forEach((answer,i)=>{phraseInputs[i].value=answer;phraseInputs[i].dispatchEvent(new window.Event('input'));});
  phraseLab.querySelector('[data-swc-check]').click();assert.match(phraseLab.querySelector('[data-swc-feedback]').textContent,/8 \/ 8/);assert.equal(state.writes.length,phraseWrites);
  assert.equal(localStorage.getItem('english-rpg:phrase-context-drafts:v1:'+encodeURIComponent(state.user.id)+':@selected'),'second-hand-find');
  app.selectWorkspace('dashboard');app.selectWorkspace('vocabulary');assert.equal(phraseChoice.value,'second-hand-find');assert.match(phraseLab.querySelector('[data-swc-feedback]').textContent,/8 \/ 8/);assert.equal(state.writes.length,phraseWrites);
  phraseChoice.value='wrong-turn-weekend';phraseChoice.dispatchEvent(new window.Event('change'));
  app.selectWorkspace('grammar');const sw=$('smallWordsGuide'),writesBeforeGuide=state.writes.length;
  const builder=$('sentenceBuilder'),builderField=key=>builder.querySelector('[data-sb-'+key+']');
  assert.equal(builderField('choice').options.length,23);
  builderField('mode').value='type';builderField('mode').dispatchEvent(new window.Event('change'));
  builderField('typed').value='My sister bakes bread on Sundays.';builderField('typed').dispatchEvent(new window.Event('input'));
  builderField('check').click();assert.match(builderField('feedback').textContent,/^Совпало/);
  builderField('start').click();assert.match(builderField('progress').textContent,/1\/6/);
  assert.equal(builderField('choice').disabled,true);builderField('exit').click();
  assert.equal(builderField('mode').value,'type');assert.equal(builderField('choice').disabled,false);
  builderField('advanced').click();assert.match(builderField('progress').textContent,/1\/6/);
  const builderLocalKey='english-rpg:sentence-builder:v1:'+encodeURIComponent(state.user.id);
  assert.equal(JSON.parse(localStorage.getItem(builderLocalKey)).tasks.length,6);
  assert.equal(builderField('choice').disabled,true);builderField('exit').click();
  assert.equal(JSON.parse(localStorage.getItem(builderLocalKey)),null);
  assert.equal(builderField('choice').disabled,false);
  assert.equal(state.writes.length,writesBeforeGuide);
  const encyclopedia=$('grammarEncyclopedia'),articleSearch=encyclopedia.querySelector('[data-ge-search]');
  assert.equal(encyclopedia.querySelectorAll('[data-ge-id]').length,21);
  encyclopedia.querySelector('[data-ge-id=comparison]').click();assert.match($('grammarArticleTitle').textContent,/Comparatives/);assert.match(encyclopedia.querySelector('[data-ge-mastery]').textContent,/без экзамена и XP/);
  encyclopedia.querySelector('[data-ge-writing]').click();assert.equal($('view-writing').hidden,false);assert.equal($('writingQuest').value,'model-three-jackets');assert.match($('writingSource').textContent,/Graphite denim/);
  app.selectWorkspace('grammar');encyclopedia.querySelector('[data-ge-id=time-relations]').click();assert.match($('grammarArticleTitle').textContent,/Time relations/);encyclopedia.querySelector('[data-ge-writing]').click();assert.equal($('view-writing').hidden,false);assert.equal($('writingQuest').value,'model-time-window');assert.match($('writingSource').textContent,/reservation confirmation by 11:00/);assert.equal($('writingModelToggle'),null);
  $('writingQuest').value='platform-three';$('writingQuest').dispatchEvent(new window.Event('change'));app.selectWorkspace('grammar');assert.equal(state.writes.length,writesBeforeGuide);
  articleSearch.value='yesterday ключ';articleSearch.dispatchEvent(new window.Event('input'));
  assert.match($('grammarArticleTitle').textContent,/Present Perfect/);
  assert.match(encyclopedia.querySelector('[data-ge-mastery]').textContent,/Связанный модуль/);
  encyclopedia.querySelector('[data-ge-practice]').click();
  assert.equal($('view-academy').hidden,false);assert.match($('academyContent').querySelector('h2').textContent,/Perfect Timepiece/);
  app.selectWorkspace('grammar');
  assert.ok(sw&&$('view-grammar').contains(sw));
  const sg=sw.querySelector('[data-sw-group]'),sc=sw.querySelector('[data-sw-choice]');
  sg.value='time';sg.dispatchEvent(new window.Event('change'));sc.value='deadline';sc.dispatchEvent(new window.Event('change'));
  assert.match(sw.querySelector('[data-sw-result]').textContent,/by \/ until/);
  assert.equal(state.writes.length,writesBeforeGuide);assert.equal($('statXp').textContent,'430');
  // Context practice uses the account adapter mounted in the real Grammar entry point.
  const swc=key=>sw.querySelector('[data-swc-'+key+']'),swcFields=()=>[...swc('text').querySelectorAll('input')];
  swcFields()[0].value='on';swcFields()[0].dispatchEvent(new window.Event('input'));
  assert.match(swc('status').textContent,/1\/8.*аккаунта/);
  swc('choice').value='repair-room';swc('choice').dispatchEvent(new window.Event('change'));
  assert.ok(swcFields().every(f=>!f.value));
  assert.equal(swc('choice').options.length,16);swc('choice').value='market-stall-time';swc('choice').dispatchEvent(new window.Event('change'));assert.match(swc('text').textContent,/handmade bags/);assert.equal(swcFields().length,8);
  swc('choice').value='archive-evidence';swc('choice').dispatchEvent(new window.Event('change'));assert.match(swc('text').textContent,/authenticity is disputed/);assert.equal(swc('feedback').textContent,'');
  ['of','-','from','that','the','no','in','of'].forEach((answer,i)=>{swcFields()[i].value=answer;swcFields()[i].dispatchEvent(new window.Event('input'));});
  swc('check').click();assert.match(swc('feedback').textContent,/8 \/ 8/);assert.equal(state.writes.length,writesBeforeGuide);
  swc('choice').value='missed-train';swc('choice').dispatchEvent(new window.Event('change'));
  assert.equal(swcFields()[0].value,'on');assert.equal(state.writes.length,writesBeforeGuide);
  // Connected sentence editing is reachable in Grammar and does not write or award XP.
  const ced=$('clauseEditor'),cedq=key=>ced.querySelector('[data-ced-'+key+']'),cedFields=()=>[...ced.querySelectorAll('textarea')],editScenario=clauseEditingScenarios[1];
  assert.ok($('view-grammar').contains(ced));assert.equal(cedq('choice').options.length,6);
  cedq('choice').value='rehearsal-report';cedq('choice').dispatchEvent(new window.Event('change'));assert.match(ced.textContent,/Having checked by a technician/);assert.equal(cedFields().length,6);
  cedq('choice').value=editScenario.id;cedq('choice').dispatchEvent(new window.Event('change'));
  assert.ok(!ced.textContent.includes(editScenario.edits[0].model));cedq('check').click();assert.match(cedq('feedback').textContent,/все шесть/);
  cedFields().forEach((field,i)=>field.value=editScenario.edits[i].model);
  cedFields()[0].value=editScenario.edits[0].source;cedq('check').click();assert.match(cedq('feedback').textContent,/5 \/ 6/);
  cedq('retry').click();assert.equal(cedFields()[0].value,'');assert.equal(cedFields()[1].value,editScenario.edits[1].model);
  cedFields()[0].value=editScenario.edits[0].model;cedq('check').click();assert.match(cedq('feedback').textContent,/6 \/ 6/);
  assert.equal(localStorage.getItem('english-rpg-clause-draft:v1:'+encodeURIComponent(state.user.id)+':@selected'),editScenario.id);
  cedq('choice').value='rehearsal-report';cedq('choice').dispatchEvent(new window.Event('change'));assert.equal(cedq('feedback').textContent,'');
  cedq('choice').value=editScenario.id;cedq('choice').dispatchEvent(new window.Event('change'));assert.match(cedq('feedback').textContent,/6 \/ 6/);

  assert.equal(state.writes.length,writesBeforeGuide);assert.equal($('statXp').textContent,'430');

  app.selectWorkspace('universe');assert.equal($('view-universe').hidden,false);assert.match($('universeControl').textContent,/MISSION CONTROL/);
  const universeHost=$('universeControl'),longRoute=universeHost.querySelector('[data-universe-duration="60"]');longRoute.click();assert.equal(universeHost.querySelector('[data-universe-duration="60"]').getAttribute('aria-pressed'),'true');
  const universeCheck=universeHost.querySelector('[data-universe-check]');universeCheck.click();assert.match(universeHost.textContent,/Готово 1 из/);
  universeHost.querySelector('[data-universe-duration="180"]').click();
  assert.ok([...universeHost.querySelectorAll('.universe-mission')].some(row=>row.textContent.includes('Перерыв')));
  $('universeTimerToggle').click();assert.equal($('universeTimerToggle').textContent,'Пауза');
  $('universeTimerToggle').click();assert.equal($('universeTimerToggle').textContent,'Продолжить');
  $('universeNote').value='Первый черновик';
  $('universeNote').dispatchEvent(new window.Event('input'));
  universeHost.querySelector('[data-cloud-save]').click();
  await waitFor(()=>$('universeCloud').textContent.includes('Облачная копия сохранена'));
  const cloudPlan=state.tables.rpg_daily_plans[0];
  assert.equal(cloudPlan.minutes,180);
  assert.equal(cloudPlan.checked.length,1);
  assert.equal(cloudPlan.note,'Первый черновик');
  assert.equal(cloudPlan.timer,undefined);
  cloudPlan.note='Из другого браузера';
  cloudPlan.revision++;
  $('universeNote').value='Местная правка';
  $('universeNote').dispatchEvent(new window.Event('input'));
  universeHost.querySelector('[data-cloud-save]').click();
  await waitFor(()=>$('universeCloud').textContent.includes('другая версия'));
  assert.equal(cloudPlan.note,'Из другого браузера');
  assert.equal($('universeNote').value,'Местная правка');
  universeHost.querySelector('[data-cloud-load]').click();
  await waitFor(()=>$('universeNote').value==='Из другого браузера');
  universeHost.querySelector('[data-cloud-undo]').click();
  assert.equal($('universeNote').value,'Местная правка');
  state.failNextWrite=true;
  universeHost.querySelector('[data-cloud-save]').click();
  await waitFor(()=>$('universeCloud').textContent.includes('Не удалось'));
  assert.equal($('universeNote').value,'Местная правка');
  universeHost.querySelector('[data-cloud-save]').click();
  await waitFor(()=>$('universeCloud').textContent.includes('Облачная копия сохранена'));
  assert.equal(cloudPlan.note,'Местная правка');
  assert.equal(cloudPlan.revision,3);
  $('universeHistoryForm').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}));
  await waitFor(()=>$('universeSavedPlans').textContent.includes('план 180 мин'));
  assert.ok(!$('universeSavedPlans').textContent.includes(cloudPlan.note));
  // A malformed duplicate cloud mark is not equivalent to two different local marks.
  const firstMark=cloudPlan.checked[0];
  const nextMark=[...universeHost.querySelectorAll('[data-universe-check]')].find(button=>button.dataset.universeCheck!==firstMark);
  assert.ok(nextMark);const secondMark=nextMark.dataset.universeCheck;nextMark.click();
  cloudPlan.checked=[firstMark,firstMark];cloudPlan.revision++;
  universeHost.querySelector('[data-cloud-save]').click();
  await waitFor(()=>$('universeCloud').textContent.includes('другая версия'));
  assert.deepEqual(cloudPlan.checked,[firstMark,firstMark]);
  assert.equal([...universeHost.querySelectorAll('[data-universe-check]')].find(button=>button.dataset.universeCheck===secondMark).getAttribute('aria-pressed'),'true');
  assert.equal($('statXp').textContent,'430');
  app.selectWorkspace('mastery');
  state.tables.rpg_exam_attempts=[{id:1,user_id:state.user.id,exam_id:'campaign-1-0',score:2,total:3,passed:false,reward:0,
   created_at:new Date(Date.now()-3*86400000).toISOString(),correct_flags:[true,true,false],selected_answers:[0,0,1]}];
  await app.syncAccount();
  app.selectWorkspace('universe');
  const recommended=$('universeControl').querySelector('.universe-mission');
  assert.match(recommended.textContent,/Отложенная практика: DO \/ DOES \+ V1/);
  recommended.querySelector('[data-universe-recall]').click();
  assert.equal($('view-mastery').hidden,false);
  assert.match($('recallAnswer').labels[0].textContent,/The museum opens/);
  $('recallAnswer').value='Does the museum open at nine?';
  $('recallAnswer').closest('form').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}));
  assert.match($('recallAnswer').closest('form').textContent,/Совпало/);
  $('recallAnswer').closest('form').querySelector('[type=button]').click();
  assert.equal(document.querySelector('[data-recall-start]'),null);
  assert.equal($('universeControl').querySelector('[data-universe-recall]'),null);
  assert.ok(document.querySelector('[data-recall-exercise]').parentElement.textContent.includes('Запланировано: 1'));
  assert.equal($('statXp').textContent,'430');
  assert.match($('masteryErrors').textContent,/Просрочено/);
  assert.match($('masteryEvidenceCounts').textContent,/Discovered: 1/);
  assert.match($('masteryList').querySelector('[data-mastery-evidence="1"]').textContent,/самостоятельный ответ/);
  document.querySelector('[data-recall-sync]').click();
  await waitFor(()=>document.querySelector('[data-recall-sync-status]').textContent.includes('Результаты синхронизированы'));
  const savedRecall=state.tables.rpg_recall_progress[0];
  assert.equal(savedRecall.user_id,state.user.id);
  assert.equal(Object.values(savedRecall.outcomes)[0].streak,1);
  assert.ok(!JSON.stringify(savedRecall.outcomes).includes('Does the museum'));
  app.selectWorkspace('academy');
  document.querySelector('[data-academy-open="campaign-1-0"]').click();
  const practice=[...$('lessonMasteryStatus').querySelectorAll('button')].find(button=>button.textContent.includes('Sentence Architecture'));
  practice.click();
  $('lessonMasteryStatus').querySelector('[data-targeted-answer]').value='an incomplete answer';
  $('lessonMasteryStatus').querySelector('[data-targeted-answer]').closest('form').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}));
  assert.match($('lessonMasteryStatus').textContent,/Образец/);
  assert.equal($('statXp').textContent,'430');
  app.selectWorkspace('academy');const lessonButton=[...document.querySelectorAll('[data-academy-open]')].find((b,i)=>i===1);assert.ok(lessonButton);lessonButton.click();const lessonId=lessonButton.dataset.academyOpen;const picked=$('academyExam').querySelector('input:not(:disabled)');assert.ok(picked,'open module expected');picked.click();assert.match($('answeredCount').textContent,/^1 \//);assert.equal(localStorage.getItem('rpg-last-lesson:'+state.user.id),lessonId);app.selectWorkspace('dashboard');assert.ok($('focusResume'));$('focusResume').click();assert.equal($('app').hidden,false);assert.equal($('academyExam').querySelector('input:checked')?.value,picked.value);assert.match($('answeredCount').textContent,/^1 \//);
  await app.syncAccount();assert.equal($('academyExam').querySelector('input:checked')?.value,picked.value,'draft survives sync rerender');
  // Exam submissions lock answers and remain single-flight through navigation/refresh.
  const submitExamForm=()=>$('academyExam').dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}));
  const fillExam=()=>[...$('academyExam').querySelectorAll('fieldset')].forEach(field=>field.querySelector('input').click());
  fillExam();const pendingKey='rpg-exam-pending-v1:'+state.user.id+':'+lessonId,originalSet=window.Storage.prototype.setItem;
  try{window.Storage.prototype.setItem=function(key,value){if(key===pendingKey)throw Error('test blocked marker');return originalSet.call(this,key,value);};
   submitExamForm();assert.match($('examFeedback').textContent,/Ответы не отправлены/);assert.equal(state.examSubmissions?.length??0,0);assert.equal($('submitExam').disabled,false);
  }finally{window.Storage.prototype.setItem=originalSet;}
  state.failExam=true;state.delay=25;submitExamForm();submitExamForm();assert.equal($('submitExam').disabled,true);assert.ok([...$('academyExam').querySelectorAll('input')].every(x=>x.disabled));
  await waitFor(()=>$('examFeedback').textContent.includes('Не удалось завершить'));assert.equal(state.examSubmissions.length,1);assert.equal($('submitExam').disabled,true);assert.ok($('academyExam').querySelector('input:checked'));
  const examPendingKey='rpg-exam-pending-v1:'+state.user.id+':'+lessonId;
  assert.ok(JSON.parse(localStorage.getItem(examPendingKey)));submitExamForm();assert.equal(state.examSubmissions.length,1);
  await app.syncAccount();assert.equal($('submitExam').disabled,true);assert.equal($('examRecoveryResolve'),null);
  $('examRecoveryRefresh').click();await waitFor(()=>$('examRecoveryResolve'));assert.match($('examFeedback').textContent,/нет новой попытки/);
  $('examRecoveryResolve').click();assert.equal(localStorage.getItem(examPendingKey),null);assert.equal($('submitExam').disabled,false);
  state.failNextRead='rpg_exam_attempts';submitExamForm();assert.equal($('submitExam').disabled,true);
  await waitFor(()=>$('examFeedback').textContent.includes('Попытка записана сервером'));
  assert.equal(state.examSubmissions.length,2);assert.equal(localStorage.getItem(examPendingKey),null);assert.equal($('newExamAttempt').disabled,true);assert.equal($('retrySync').hidden,false);
  await app.syncAccount();assert.match($('examFeedback').textContent,/Пока недостаточно/);
  assert.equal($('submitExam').disabled,true);assert.equal($('newExamAttempt').disabled,false);
  submitExamForm();assert.equal(state.examSubmissions.length,2);
  document.querySelector('[data-academy-open="campaign-1-0"]').click();document.querySelector('[data-academy-open="'+lessonId+'"]').click();assert.match($('examFeedback').textContent,/Пока недостаточно/);
  $('newExamAttempt').click();assert.equal($('academyExam').querySelectorAll('input:checked').length,0);assert.equal($('submitExam').disabled,false);assert.equal($('statXp').textContent,'430');
  fillExam();state.delay=60;submitExamForm();assert.equal(state.examSubmissions.length,3);
  await app.handleSession(null);await app.handleSession({user:{id:'another-mock-user',email:'another@example.invalid'}});
  assert.ok(!$('examFeedback').textContent.includes('Пока недостаточно'));
  assert.equal($('dailyStudyMode').value,'auto');assert.match(vpcControl('summary').textContent,/0 \/ 83/);assert.ok(vctControl('start'));assert.equal(vctControl('feedback'),null);
  await app.handleSession({user:state.user});app.selectWorkspace('academy');assert.match($('examFeedback').textContent,/Пока недостаточно/);
  assert.equal($('dailyStudyMode').value,'minimum');assert.match(vpcControl('summary').textContent,/1 \/ 83/);
  assert.equal($('submitExam').disabled,true);assert.equal($('newExamAttempt').disabled,false);assert.equal(state.examSubmissions.length,3);
  $('newExamAttempt').click();state.delay=5;
  app.selectWorkspace('journal');assert.match($('examHistoryCount').textContent,/3 из 3 попыток/);
  $('examHistoryResult').value='perfect';$('examHistoryResult').dispatchEvent(new window.Event('change'));assert.match($('examHistoryCount').textContent,/0 из 3/);
  $('examHistoryClear').click();const historyEntry=$('examHistoryRows').querySelector('details');historyEntry.open=true;historyEntry.querySelector('button').click();assert.equal($('view-academy').hidden,false);

  app.selectWorkspace('journal');const form=$('sessionForm');form.elements.activity.value='Test grammar';form.elements.minutes.value='25';
  const submit=f=>f.dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}));
  state.delay=35;submit(form);submit(form);await waitFor(()=>form.getAttribute('aria-busy')===null);assert.equal(state.writes.filter(w=>w.table==='rpg_study_sessions').length,1);assert.equal(form.elements.activity.value,'');assert.match($('sessionRecords').textContent,/Test grammar/);assert.match(form.textContent,/Сохранено в облаке/);
  const weekly=$('weeklyForm');weekly.elements.content.value='Test weekly review';submit(weekly);await waitFor(()=>weekly.getAttribute('aria-busy')===null);assert.equal(weekly.elements.content.value,'');assert.match($('allRecords').textContent,/Test weekly review/);
  state.failNextWrite=true;form.elements.activity.value='Keep this draft';form.elements.minutes.value='10';submit(form);await waitFor(()=>form.getAttribute('aria-busy')===null);assert.equal(form.elements.activity.value,'Keep this draft');assert.match(form.textContent,/Текст оставлен/);
  state.failNextRead='rpg_learning_records';submit(form);await waitFor(()=>form.getAttribute('aria-busy')===null);assert.equal(form.elements.activity.value,'');assert.match(form.textContent,/Запись сохранена/);assert.equal($('retrySync').hidden,false);await app.syncAccount();assert.equal($('retrySync').hidden,true);
  // A committed manual entry with a lost reply must not silently clear the pending marker.
  const lostDraftKey='rpg-journal-draft-v1:'+encodeURIComponent(state.user.id)+':sessionForm';
  const journalSetItem=window.Storage.prototype.setItem;
  form.elements.activity.value='Blocked local journal marker';form.elements.minutes.value='12';
  try{
   window.Storage.prototype.setItem=function(key,value){if(key===lostDraftKey)throw Error('test blocked journal marker');return journalSetItem.call(this,key,value);};
   submit(form);assert.match(form.textContent,/Запись не отправлена/);
   assert.equal(form.elements.activity.value,'Blocked local journal marker');assert.equal(form.querySelector('button[type=submit]').disabled,false);
   assert.equal(state.writes.filter(w=>w.row.activity==='Blocked local journal marker').length,0);
  }finally{window.Storage.prototype.setItem=journalSetItem;}
  state.uncertainJournalWrite=true;form.elements.activity.value='Committed but reply lost';form.elements.minutes.value='12';submit(form);
  await waitFor(()=>!form.querySelector('[data-journal-review]').hidden);
  assert.equal(form.elements.activity.value,'Committed but reply lost');assert.equal(form.querySelector('button[type=submit]').disabled,true);
  assert.equal(JSON.parse(localStorage.getItem(lostDraftKey)).uncertain,true);
  submit(form);form.querySelector('[data-journal-review]').click();assert.equal(form.querySelector('button[type=submit]').disabled,true);
  assert.equal(state.writes.filter(w=>w.row.activity==='Committed but reply lost').length,1);
  await app.handleSession({user:{id:'journal-recovery-other',email:'other@example.invalid'}});
  assert.equal(form.elements.activity.value,'');assert.equal(form.querySelector('button[type=submit]').disabled,false);
  await app.handleSession({user:state.user});assert.equal(form.elements.activity.value,'Committed but reply lost');
  assert.equal(form.querySelector('button[type=submit]').disabled,true);assert.match($('sessionRecords').textContent,/Committed but reply lost/);
  try{
   window.Storage.prototype.setItem=function(key,value){if(key===lostDraftKey)throw Error('test blocked resolution');return journalSetItem.call(this,key,value);};
   form.querySelector('[data-journal-review]').click();assert.equal(form.querySelector('button[type=submit]').disabled,true);
   assert.match(form.textContent,/Не удалось сохранить решение/);
   assert.equal(JSON.parse(localStorage.getItem(lostDraftKey)).uncertain,true);
   submit(form);assert.equal(state.writes.filter(w=>w.row.activity==='Committed but reply lost').length,1);
  }finally{window.Storage.prototype.setItem=journalSetItem;}
  form.querySelector('[data-journal-review]').click();assert.equal(form.querySelector('button[type=submit]').disabled,false);
  assert.equal(state.writes.filter(w=>w.row.activity==='Committed but reply lost').length,1);
  form.reset();form.dispatchEvent(new window.Event('change'));assert.equal(localStorage.getItem(lostDraftKey),null);
  // A delayed manual journal request must not lock or reset another account's form.
  let releaseJournal;state.journalGate=new Promise(resolve=>releaseJournal=resolve);
  form.elements.activity.value='Delayed original session';form.elements.minutes.value='15';submit(form);assert.equal(form.getAttribute('aria-busy'),'true');
  form.elements.reflection.value='A newer edit after submitting.';
  await app.handleSession({user:{id:'journal-other',email:'other@example.invalid'}});
  assert.equal(form.elements.activity.value,'');assert.equal(form.getAttribute('aria-busy'),null);assert.equal(form.querySelector('button[type=submit]').disabled,false);
  form.elements.activity.value='Independent account session';form.elements.minutes.value='5';submit(form);
  await waitFor(()=>form.getAttribute('aria-busy')===null);assert.equal(form.elements.activity.value,'');assert.match($('sessionRecords').textContent,/Independent account session/);
  await app.handleSession({user:state.user});assert.equal(form.elements.activity.value,'Delayed original session');assert.equal(form.elements.reflection.value,'A newer edit after submitting.');assert.equal(form.getAttribute('aria-busy'),'true');
  submit(form);releaseJournal();await waitFor(()=>form.getAttribute('aria-busy')===null);state.journalGate=null;
  assert.equal(form.elements.reflection.value,'A newer edit after submitting.');assert.match(form.textContent,/Новые правки/);
  const delayedSessions=state.writes.filter(w=>w.table==='rpg_study_sessions'&&w.row.activity==='Delayed original session');assert.equal(delayedSessions.length,1);assert.equal(delayedSessions[0].row.user_id,state.user.id);assert.equal(delayedSessions[0].row.reflection,'');
  assert.equal(state.writes.filter(w=>w.table==='rpg_study_sessions'&&w.row.activity==='Independent account session')[0].row.user_id,'journal-other');assert.equal($('statXp').textContent,'430');form.reset();
  // Unsubmitted manual journal drafts stay on this device and belong only to their account.
  const draftKey=(uid,id)=>'rpg-journal-draft-v1:'+encodeURIComponent(uid)+':'+id;
  const setJournalDraft=(f,name,value)=>{f.elements.namedItem(name).value=value;f.elements.namedItem(name).dispatchEvent(new window.Event('input',{bubbles:true}));};
  const grammar=$('grammarForm'),manualWrites=()=>state.writes.filter(w=>['rpg_learning_records','rpg_study_sessions'].includes(w.table)).length,beforeDraftWrites=manualWrites();
  setJournalDraft(form,'activity','Unsaved local session');setJournalDraft(form,'minutes','12');
  setJournalDraft(grammar,'title','Unsaved grammar note');setJournalDraft(grammar,'content','A local grammar reflection.');
  assert.match(form.textContent,/Черновик на этом устройстве/);
  assert.equal(JSON.parse(localStorage.getItem(draftKey(state.user.id,'sessionForm'))).uncertain,false);
  await app.syncAccount();assert.equal(form.elements.activity.value,'Unsaved local session');
  await app.handleSession({user:{id:'journal-draft-other',email:'draft@example.invalid'}});
  assert.equal(form.elements.activity.value,'');assert.equal(grammar.elements.title.value,'');
  setJournalDraft(form,'activity','Private second account draft');
  await app.handleSession({user:state.user});assert.equal(form.elements.activity.value,'Unsaved local session');assert.equal(grammar.elements.content.value,'A local grammar reflection.');
  assert.match(form.textContent,/Черновик восстановлен/);assert.equal(manualWrites(),beforeDraftWrites);
  // A local pending marker from a prior page lifecycle cannot submit again by accident.
  const unknownUid='journal-uncertain';localStorage.setItem(draftKey(unknownUid,'sessionForm'),JSON.stringify({fields:[['skill','grammar'],['activity','Possibly saved earlier'],['minutes','12'],['reflection','New draft']],uncertain:true}));
  await app.handleSession({user:{id:unknownUid,email:'uncertain@example.invalid'}});
  assert.equal(form.elements.activity.value,'Possibly saved earlier');assert.equal(form.querySelector('button[type=submit]').disabled,true);assert.match(form.textContent,/Неизвестно, завершилась ли/);
  submit(form);assert.equal(state.writes.filter(w=>w.row.activity==='Possibly saved earlier').length,0);
  setJournalDraft(form,'reflection','Updated without submitting');assert.equal(JSON.parse(localStorage.getItem(draftKey(unknownUid,'sessionForm'))).uncertain,true);
  form.querySelector('[data-journal-review]').click();assert.equal(form.querySelector('button[type=submit]').disabled,false);assert.equal(JSON.parse(localStorage.getItem(draftKey(unknownUid,'sessionForm'))).uncertain,false);
  submit(form);await waitFor(()=>form.getAttribute('aria-busy')===null);assert.equal(form.elements.activity.value,'');assert.equal(localStorage.getItem(draftKey(unknownUid,'sessionForm')),null);
  await app.handleSession({user:state.user});assert.equal(form.elements.activity.value,'Unsaved local session');assert.equal(grammar.elements.content.value,'A local grammar reflection.');
  form.reset();grammar.reset();form.dispatchEvent(new window.Event('change'));grammar.dispatchEvent(new window.Event('change'));assert.equal(localStorage.getItem(draftKey(state.user.id,'sessionForm')),null);assert.equal(localStorage.getItem(draftKey(state.user.id,'grammarForm')),null);assert.equal($('statXp').textContent,'430');
  // Adventure drafts and journal writes are stable through navigation, refresh and account changes.
  app.selectWorkspace('openworld');const raid=worldAdventures.find(q=>q.boss&&q.oral?.length);document.querySelector('[data-quest="'+raid.id+'"]').click();
  const writeText='A synthetic written adventure response for testing.',oralText='A synthetic spoken adventure note with a concrete answer.';
  $('owPractice').value=writeText;$('owPractice').dispatchEvent(new window.Event('input'));
  $('owOralNotes').value=oralText;$('owOralNotes').dispatchEvent(new window.Event('input'));$('owOralNext').click();const oralQuestion=$('owOralQuestion').textContent;
  state.failNextWrite=true;$('owSavePractice').click();app.selectWorkspace('dashboard');app.selectWorkspace('openworld');assert.equal($('owSavePractice').disabled,true);assert.equal($('owPractice').readOnly,true);
  await waitFor(()=>$('owPracticeStatus').textContent.includes('Ошибка сохранения'));assert.equal($('owPractice').value,writeText);assert.equal($('owSavePractice').disabled,false);
  $('owSavePractice').click();await app.syncAccount();$('owSavePractice').click();await waitFor(()=>$('owSavePractice').textContent.includes('Эта версия в журнале'));
  assert.equal(state.writes.filter(w=>w.row.metadata?.kind==='world_practice').length,1);assert.equal($('owPractice').value,writeText);
  $('owOralSave').click();app.selectWorkspace('dashboard');app.selectWorkspace('openworld');assert.equal($('owOralSave').disabled,true);$('owOralSave').click();await waitFor(()=>$('owOralSave').textContent.includes('Эта версия в журнале'));
  assert.equal(state.writes.filter(w=>w.row.metadata?.kind==='world_oral').length,1);assert.equal($('owOralNotes').value,oralText);
  const objective=$('owQuestForm');raid.questions.forEach((q,i)=>objective.querySelector('input[name=wq'+i+'][value="0"]').click());submit(objective);
  assert.equal($('owQuestForm').querySelectorAll('input:not(:disabled)').length,0);app.selectWorkspace('dashboard');app.selectWorkspace('openworld');assert.equal($('owQuestForm').querySelectorAll('input:not(:disabled)').length,0);
  await waitFor(()=>$('owSubmit')&&!$('owSubmit').disabled);assert.deepEqual(state.worldSubmitted,[0,0,0]);assert.match($('owQuestResult').textContent,/1\/3/);
  assert.equal($('owQuestForm').querySelectorAll('input:checked').length,3);assert.equal($('statXp').textContent,'430');
  $('owPractice').value=writeText+' A revision.';$('owPractice').dispatchEvent(new window.Event('input'));assert.equal($('owSavePractice').disabled,false);
  await app.handleSession({user:{id:'quest-other',email:'quest@example.invalid'}});app.selectWorkspace('openworld');document.querySelector('[data-quest="'+raid.id+'"]').click();assert.equal($('owPractice').value,'');assert.equal($('owOralNotes').value,'');
  await app.handleSession({user:state.user});app.selectWorkspace('openworld');document.querySelector('[data-quest="'+raid.id+'"]').click();assert.equal($('owPractice').value,writeText+' A revision.');assert.equal($('owSavePractice').disabled,false);assert.equal($('owOralNotes').value,oralText);assert.equal($('owOralSave').disabled,true);assert.equal($('owOralQuestion').textContent,oralQuestion);
  // Skill notes and drill evidence occupy the same row. Never overwrite one
  // with a concurrent save of the other, or lose a draft during a redraw.
  app.selectWorkspace('skilltree');const node=worldSkillNodes[0],node2=worldSkillNodes[1],micro=worldMicrodrills[node.id];
  const openNode=id=>document.querySelector('[data-node="'+id+'"]').click();
  openNode(node.id);
  const noteText='Synthetic practice for this specific skill goal.';
  $('owNodeNote').value=noteText;$('owNodeNote').dispatchEvent(new window.Event('input'));
  openNode(node2.id);assert.equal($('owNodeNote').value,'');
  openNode(node.id);assert.equal($('owNodeNote').value,noteText);
  await app.syncAccount();assert.equal($('owNodeNote').value,noteText);
  document.querySelector('input[name=owMicroAnswer][value="'+micro.answer+'"]').click();
  state.failNextWrite=true;$('owMicroCheck').click();
  assert.equal($('owNodeSave').disabled,true);assert.equal($('owNodeNote').readOnly,true);
  app.selectWorkspace('dashboard');app.selectWorkspace('skilltree');assert.equal($('owMicroCheck').disabled,true);
  await waitFor(()=>$('owMicroFeedback').textContent.includes('Не сохранено'));
  assert.equal($('owNodeNote').value,noteText);assert.equal($('owMicroCheck').disabled,false);
  $('owMicroCheck').click();$('owNodeSave').click();await app.syncAccount();
  await waitFor(()=>$('owMicroFeedback').textContent.includes('Результат сохранён.'));
  const skillWrites=()=>state.writes.filter(w=>w.row.kind==='skill_note'&&w.row.item_key===node.id);
  assert.equal(skillWrites().length,1);assert.equal($('owNodeSave').disabled,false);
  state.failNextWrite=true;$('owNodeSave').click();await waitFor(()=>$('owNodeStatus').textContent.includes('Ошибка сохранения'));assert.equal($('owNodeNote').value,noteText);assert.equal(skillWrites().length,1);
  $('owNodeSave').click();$('owMicroCheck').click();openNode(node2.id);openNode(node.id);
  assert.equal($('owNodeSave').disabled,true);await waitFor(()=>$('owNodeSave').textContent.includes('Работа сохранена'));
  assert.equal(skillWrites().length,2);const skillRow=state.tables.rpg_personal_items.find(r=>r.kind==='skill_note'&&r.item_key===node.id);
  assert.equal(skillRow.data.text,noteText);assert.equal(skillRow.data.drill.correct,true);assert.equal(skillRow.data.drill.verified,false);
  $('owNodeNote').value=noteText+' Revised locally.';$('owNodeNote').dispatchEvent(new window.Event('input'));
  await app.handleSession({user:{id:'skill-other',email:'skill@example.invalid'}});app.selectWorkspace('skilltree');openNode(node.id);assert.equal($('owNodeNote').value,'');
  await app.handleSession({user:state.user});app.selectWorkspace('skilltree');openNode(node.id);assert.equal($('owNodeNote').value,noteText+' Revised locally.');
  // A changed cloud version is shown as a conflict, not silently discarded.
  skillRow.data.text='Revised on another synthetic device.';await app.syncAccount();
  assert.equal($('owNodeNote').value,noteText+' Revised locally.');assert.match($('owNodeStatus').textContent,/Облачный текст изменился/);
  assert.match($('owNodeSave').textContent,/Заменить облачную версию/);assert.equal($('owNodeConflict').hidden,false);assert.equal($('owNodeConflictText').textContent,'Revised on another synthetic device.');assert.equal($('statXp').textContent,'430');
  // No hints before the answer. Full feedback, result, topic summary and targeted retry.
  app.selectWorkspace('training');document.querySelector('[data-start-game=mixed]').click();const host=$('owGames');let seen=new Set();
  for(let i=0;i<10;i++){let prompt=host.querySelector('.card h2').textContent;const q=mixedGrammarBank.find(q=>q.prompt===prompt);assert.ok(q);assert.ok(!seen.has(q.id));seen.add(q.id);assert.ok(!host.textContent.includes(q.topic));const choices=[...host.querySelectorAll('input[name=gameChoice]')];const pick=choices.find(c=>i===0?c.value!==q.answer:c.value===q.answer);pick.click();$('owGameCheck').click();assert.ok(host.textContent.includes(q.topic));assert.ok(host.textContent.includes(q.explanation));$('owGameCheck').click();}
  assert.match(host.textContent,/9 \/ 10/);assert.match(host.textContent,/Разбор по темам/);assert.equal($('statXp').textContent,'430');state.failNextWrite=true;$('owGameSave').click();app.selectWorkspace('dashboard');app.selectWorkspace('training');assert.equal($('owGameSave').disabled,true);await waitFor(()=>$('owGameStatus')?.textContent.includes('Ошибка сохранения'));assert.equal($('owGameSave').disabled,false);$('owGameSave').click();app.selectWorkspace('dashboard');app.selectWorkspace('training');assert.equal($('owGameSave').disabled,true);$('owGameSave').click();await app.syncAccount();await waitFor(()=>$('owGameSave')?.textContent.includes('Сохранено'));assert.equal(state.writes.filter(x=>x.row.metadata?.kind==='world_game').length,1);const record=state.writes.find(x=>x.row.metadata?.kind==='world_game');assert.equal(record.row.metadata.score,9);assert.equal(record.row.metadata.verified,false);assert.equal(record.row.metadata.question_ids.length,10);assert.equal(record.row.metadata.answered,10);
  await waitFor(()=>$('owRetryMixed')&&!$('owRetryMixed').disabled);$('owRetryMixed').click();assert.match(host.textContent,/1\/1/);assert.equal(host.querySelectorAll('input[name=gameChoice]').length,4);
  $('owGameQuit').click();document.querySelector('[data-start-game=transform]').click();
  let transformationSeen=new Set();
  for(let i=0;i<8;i++){const q=transformBank.find(q=>q.prompt===host.querySelector('.card h2').textContent);assert.ok(q);assert.ok(!transformationSeen.has(q.id));transformationSeen.add(q.id);assert.equal(host.querySelectorAll('input[name=gameChoice]').length,0);assert.ok(!host.textContent.includes(q.explanation));const field=$('owGameInput');field.value=i===0?'Incorrect sample':q.answer;field.dispatchEvent(new window.Event('input'));$('owGameCheck').click();assert.ok(host.textContent.includes(q.explanation));$('owGameCheck').click();}
  assert.match(host.textContent,/7 \/ 8/);assert.match(host.textContent,/Разбор по темам/);$('owGameSave').click();await waitFor(()=>$('owGameSave')?.textContent.includes('Сохранено'));const tr=state.writes.find(x=>x.row.metadata?.question_ids?.some(id=>id.startsWith('transform-')));assert.equal(tr.row.metadata.score,7);assert.equal(tr.row.metadata.verified,false);assert.equal($('statXp').textContent,'430');
  await waitFor(()=>$('owRetryMixed')&&!$('owRetryMixed').disabled);$('owRetryMixed').click();assert.match(host.textContent,/1\/1/);assert.ok($('owGameInput'));$('owGameQuit').click();
  // Vocabulary search, filtered deck, preview and save a rating through the real entry point.
  app.selectWorkspace('vocabulary');
  $('pronunciationStart').click();$('pronunciationPlay').click();
  assert.match($('pronunciationAudioStatus').textContent,/Не удалось/);
  assert.ok([...document.querySelectorAll('[data-pair-choice]')].every(b=>b.disabled));
  let utterance;
  globalThis.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
  globalThis.speechSynthesis=window.speechSynthesis={cancel(){},speak(u){utterance=u;}};
  $('pronunciationPlay').click();assert.equal(utterance.lang,'en-US');
  assert.ok([...document.querySelectorAll('[data-pair-choice]')].every(b=>b.disabled));
  utterance.onend();assert.ok([...document.querySelectorAll('[data-pair-choice]')].every(b=>!b.disabled));
  document.querySelector('[data-pair-choice]').click();assert.ok($('pronunciationNext'));
  $('pronunciationRestart').click();
  delete globalThis.speechSynthesis;delete window.speechSynthesis;delete globalThis.SpeechSynthesisUtterance;
  $('vocabEngineSearch').value='все еще';$('vocabEngineSearch').dispatchEvent(new window.Event('input'));await waitFor(()=>$('vocabResults').textContent.includes('из 1'));assert.ok($('vocabCards').querySelector('[data-word-card="1"]'));
  const writesBeforeForms=state.writes.length;
  $('vocabEngineSearch').value='working';$('vocabEngineSearch').dispatchEvent(new window.Event('input'));await waitFor(()=>$('vocabFormSuggestions').hidden===false);
  const workForm=[...$('vocabFormSuggestions').querySelectorAll('button')].find(b=>b.textContent==='work');assert.ok(workForm);workForm.click();
  assert.equal($('vocabEngineSearch').value,'work');assert.equal($('vocabFormSuggestions').hidden,true);assert.ok($('vocabCards').querySelector('[data-word-card="1"]'));assert.equal(state.writes.length,writesBeforeForms);assert.equal($('statXp').textContent,'430');
  $('vocabEngineSearch').value='wrok';$('vocabEngineSearch').dispatchEvent(new window.Event('input'));await waitFor(()=>$('vocabFormSuggestions').textContent.includes('Возможно, ты имел в виду'));
  assert.match($('vocabResults').textContent,/из 0/);assert.equal($('vocabEngineSearch').value,'wrok');const spelling=[...$('vocabFormSuggestions').querySelectorAll('button')].find(b=>b.textContent==='work');assert.ok(spelling);spelling.click();
  assert.equal($('vocabEngineSearch').value,'work');assert.equal($('vocabFormSuggestions').hidden,true);assert.ok($('vocabCards').querySelector('[data-word-card="1"]'));assert.equal(state.writes.length,writesBeforeForms);assert.equal($('statXp').textContent,'430');
  $('vocabEngineSearch').value='work';$('vocabEngineSearch').dispatchEvent(new window.Event('input'));await waitFor(()=>$('vocabResults').textContent.includes('из 1'));
  $('vocabDeck').click();assert.equal($('flashScope').value,'filtered');$('flashMode').value='new';$('flashMode').dispatchEvent(new window.Event('change'));$('flashLimit').value='5';$('flashLimit').dispatchEvent(new window.Event('change'));$('startFlash').focus();$('startFlash').click();assert.match($('flashStudio').textContent,/work/);assert.equal(document.activeElement,$('flashStudio').querySelector('.flash-front h2'));$('flashReveal').focus();$('flashReveal').click();assert.equal(document.activeElement,$('flashStudio').querySelector('.flash-back h3'));const easy=$('flashStudio').querySelector('[data-flash-rate="easy"]');assert.match(easy.textContent,/4 дн/);easy.focus();easy.click();await app.syncAccount();await waitFor(()=>$('flashStudio').textContent.includes('Сессия завершена'));assert.equal(document.activeElement,$('flashStudio').querySelector('[data-flash-heading]'));assert.match($('flashStudio').textContent,/1Повторено/);const review=state.writes.find(x=>x.table==='rpg_vocabulary_progress');assert.equal(review.row.interval_days,4);assert.equal($('statXp').textContent,'430');
  const card=$('vocabCards').querySelector('[data-word-card="1"]');card.querySelector('[data-reveal]').click();card.querySelector('.vocab-detail').open=true;
  const knowledge=card.querySelector('[data-knowledge="active"]');knowledge.focus();knowledge.click();
  assert.ok([...card.querySelectorAll('[data-rating],[data-knowledge]')].every(b=>b.disabled));
  await waitFor(()=>$('vocabWriteStatus').textContent.includes('Отметка сохранена'));
  const refreshed=$('vocabCards').querySelector('[data-word-card="1"]');assert.equal(refreshed.querySelector('.vocab-translation').hidden,false);assert.equal(refreshed.querySelector('.vocab-detail').open,true);assert.equal(document.activeElement,refreshed.querySelector('[data-knowledge="active"]'));
  assert.ok([...refreshed.querySelectorAll('[data-rating],[data-knowledge]')].every(b=>!b.disabled));
  await app.syncAccount();const afterSync=$('vocabCards').querySelector('[data-word-card="1"]');assert.equal(afterSync.querySelector('.vocab-translation').hidden,false);assert.equal(afterSync.querySelector('.vocab-detail').open,true);
  assert.equal(document.activeElement,afterSync.querySelector('[data-knowledge="active"]'));
  const beforeFailed=state.writes.length;state.failNextWrite=true;afterSync.querySelector('[data-rating="good"]').click();
  await waitFor(()=>$('vocabWriteStatus').textContent.includes('Не удалось сохранить повторение'));assert.equal(state.writes.length,beforeFailed);
  assert.ok([...afterSync.querySelectorAll('[data-rating],[data-knowledge]')].every(b=>!b.disabled));assert.equal(afterSync.querySelector('.vocab-translation').hidden,false);
  assert.equal($('statXp').textContent,'430');
  // A committed write with a lost reply must be recovered without a second write.
  state.uncertainVocabWrite=true;afterSync.querySelector('[data-rating="good"]').click();
  await waitFor(()=>$('vocabWriteStatus').textContent.includes('следующее повторение'));
  assert.equal(state.writes.length,beforeFailed+1);
  assert.equal(state.tables.rpg_vocabulary_progress.filter(x=>x.word_id===1&&x.user_id===state.user.id).length,1);
  // If neither write nor read-back is confirmed, prevent stale scheduling until a fresh cloud load.
  state.uncertainVocabWrite=true;state.failNextRead='rpg_vocabulary_progress';
  $('vocabCards').querySelector('[data-word-card="1"] [data-rating="good"]').click();
  await waitFor(()=>$('vocabWriteStatus').textContent.includes('Сохранение не подтверждено'));
  assert.equal($('retrySync').hidden,false);assert.equal($('vocabDeck').disabled,true);
  assert.ok([...$('vocabCards').querySelectorAll('[data-rating],[data-knowledge]')].every(b=>b.disabled));
  assert.equal(state.writes.length,beforeFailed+2);
  $('retrySync').click();await waitFor(()=>$('sync').textContent.includes('синхронизировано'));
  assert.match($('vocabWriteStatus').textContent,/История обновлена/);assert.equal(state.writes.length,beforeFailed+2);
  assert.equal($('statXp').textContent,'430');
  // Reference-only filtered decks cannot start, explain exclusion, and recover using the bilingual shortcut.
  $('vocabReset').click();$('vocabTranslation').value='english';$('vocabTranslation').dispatchEvent(new window.Event('change'));$('vocabDeck').click();assert.match($('flashAvailable').textContent,/Справочных без русского перевода: 1/);assert.equal($('startFlash').disabled,true);assert.equal($('flashBilingual').hidden,false);$('flashBilingual').click();assert.equal($('vocabTranslation').value,'bilingual');assert.equal($('flashMode').value,'mixed');assert.equal($('startFlash').disabled,false);
  $('vocabTranslation').value='learner';$('vocabTranslation').dispatchEvent(new window.Event('change'));assert.match($('vocabCards').textContent,/achieve/);assert.match($('vocabCards').textContent,/Учебный материал/);$('vocabDeck').click();$('flashMode').value='new';$('flashMode').dispatchEvent(new window.Event('change'));$('startFlash').click();assert.match($('flashStudio').textContent,/She achieved her goal/);assert.ok(!$('flashStudio').textContent.includes('достигать'));$('flashReveal').click();assert.match($('flashStudio').textContent,/достигать/);assert.match($('flashStudio').textContent,/Употребление/);
  const flashKey='rpg-flash-session-v1:'+state.user.id;
  assert.ok(localStorage.getItem(flashKey));await app.handleSession(null);
  await app.handleSession({user:{id:'another-mock-user',email:'another@example.invalid'}});assert.ok(!$('flashStudio').textContent.includes('She achieved her goal'));
  await app.handleSession({user:state.user});app.selectWorkspace('vocabulary');
  assert.match($('flashStudio').textContent,/She achieved her goal/);assert.ok(!$('flashStudio').textContent.includes('достигать'));
  $('endFlash').click();assert.equal(localStorage.getItem(flashKey),null);assert.equal($('statXp').textContent,'430');
  // Reverse recall must not expose the English answer or audio before reveal.
  $('flashDirection').value='ru-en';$('flashDirection').dispatchEvent(new window.Event('change'));$('startFlash').click();
  assert.match($('flashStudio').textContent,/достигать/);assert.doesNotMatch($('flashStudio').textContent,/achieve/i);assert.equal($('flashAudio'),null);
  const guess=$('flashGuess');guess.value='achive';guess.dispatchEvent(new window.Event('input'));guess.focus();guess.setSelectionRange(1,4);
  await app.syncAccount();assert.equal($('flashGuess').value,'achive');assert.equal(document.activeElement,$('flashGuess'));assert.deepEqual([$('flashGuess').selectionStart,$('flashGuess').selectionEnd],[1,4]);
  assert.equal(JSON.parse(localStorage.getItem(flashKey)).direction,'ru-en');assert.doesNotMatch(localStorage.getItem(flashKey),/achive/);
  $('flashGuess').dispatchEvent(new window.KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));assert.equal(document.activeElement,$('flashStudio').querySelector('.flash-back h3'));assert.match($('flashStudio').textContent,/Твой ответ: achive/);assert.match($('flashStudio').textContent,/achieve/);assert.ok($('flashAudio'));
  await app.handleSession(null);await app.handleSession({user:state.user});app.selectWorkspace('vocabulary');
  assert.match($('flashStudio').textContent,/достигать/);assert.doesNotMatch($('flashStudio').textContent,/achieve/i);assert.equal($('flashGuess').value,'');assert.equal($('flashAudio'),null);
  $('endFlash').click();assert.equal(localStorage.getItem(flashKey),null);assert.equal($('statXp').textContent,'430');

  // The active deck also rejects a stale rating after a cloud refresh or a manual dictionary review.
  $('startFlash').click();$('flashReveal').click();
  const firstRate=$('flashStudio').querySelector('[data-flash-rate="good"]');firstRate.focus();state.failNextWrite=true;firstRate.click();
  await waitFor(()=>$('flashStatus').textContent.includes('Не удалось сохранить повторение'));assert.equal(document.activeElement,firstRate);assert.equal(firstRate.disabled,false);
  $('vocabEngineSearch').focus();await app.syncAccount();assert.equal(document.activeElement,$('vocabEngineSearch'));
  const staleRate=$('flashStudio').querySelector('[data-flash-rate="good"]');
  const remote={user_id:state.user.id,word_id:3344,status:'review',due_at:new Date(Date.now()+86400000).toISOString(),last_reviewed_at:new Date().toISOString(),repetitions:2};
  state.tables.rpg_vocabulary_progress.push(remote);
  const staleWrites=state.writes.length;
  await app.syncAccount();assert.match($('flashStudio').textContent,/Сессия завершена/);assert.match($('flashStudio').textContent,/Пропущено карточек с изменённым расписанием: 1/);
  staleRate.click();assert.equal(state.writes.length,staleWrites);assert.equal(localStorage.getItem(flashKey),null);
  state.tables.rpg_vocabulary_progress.splice(state.tables.rpg_vocabulary_progress.indexOf(remote),1);
  await app.syncAccount();$('startFlash').click();$('flashReveal').click();
  const staleManual=$('flashStudio').querySelector('[data-flash-rate="good"]');
  $('vocabCards').querySelector('[data-word-card="3344"] [data-rating="easy"]').click();
  await waitFor(()=>$('flashStudio').textContent.includes('Сессия завершена'));
  assert.match($('flashStudio').textContent,/Пропущено карточек с изменённым расписанием: 1/);
  staleManual.click();assert.equal(state.writes.length,staleWrites+1);assert.equal(localStorage.getItem(flashKey),null);assert.equal($('statXp').textContent,'430');

  // Campaign practice retains the latest draft through a concurrent save and a cloud refresh.
  app.selectWorkspace('academy');const lessonPractice=$('lessonDraft');
  lessonPractice.value='A fictional campaign practice with enough detail.';lessonPractice.dispatchEvent(new window.Event('input'));
  const campaignSetItem=window.Storage.prototype.setItem,campaignWritesBefore=state.writes.length;
  try{window.Storage.prototype.setItem=function(key,value){if(key.startsWith('english-rpg-draft:')&&key.endsWith(':pending'))throw Error('blocked campaign marker');return campaignSetItem.call(this,key,value);};
   $('saveLessonDraft').click();assert.equal(state.writes.length,campaignWritesBefore);assert.match($('academyContent').textContent,/Текст не отправлен/);
  }finally{window.Storage.prototype.setItem=campaignSetItem;}
  $('saveLessonDraft').click();assert.equal($('saveLessonDraft').disabled,true);
  lessonPractice.value='A newer fictional campaign practice with different details.';lessonPractice.dispatchEvent(new window.Event('input'));
  await app.syncAccount();await waitFor(()=>$('saveLessonDraft').disabled===false);
  assert.equal($('lessonDraft').value,'A newer fictional campaign practice with different details.');
  assert.equal(state.writes.filter(w=>w.row.metadata?.kind==='campaign_practice').length,1);
  $('saveLessonDraft').click();await waitFor(()=>$('saveLessonDraft').textContent.includes('Эта версия в журнале'));
  const campaignPracticeRows=state.writes.filter(w=>w.row.metadata?.kind==='campaign_practice');
  assert.equal(campaignPracticeRows.length,2);assert.equal(campaignPracticeRows[1].row.content,'A newer fictional campaign practice with different details.');
  await app.syncAccount();assert.equal($('saveLessonDraft').disabled,true);assert.equal($('statXp').textContent,'430');
  app.selectWorkspace('journal');const campaignHistory=$('campaignWorkHistory');
  assert.match(campaignHistory.textContent,/A fictional campaign practice with enough detail/);
  assert.match(campaignHistory.textContent,/A newer fictional campaign practice with different details/);
  campaignHistory.querySelector('[data-campaign-work]').click();assert.equal($('view-academy').hidden,false);
  await app.handleSession(null);assert.doesNotMatch(campaignHistory.textContent,/fictional campaign practice/);
  await app.handleSession({user:state.user});
  assert.match(campaignHistory.textContent,/A newer fictional campaign practice/);
  // A durable marker from a prior interrupted controller prevents another journal insert.
  app.selectWorkspace('academy');
  const practiceKey='english-rpg-draft:'+state.user.id+':'+campaignPracticeRows[1].row.metadata.lesson_id;
  localStorage.setItem(practiceKey+':pending',JSON.stringify({value:campaignPracticeRows[1].row.content}));
  $('lessonDraft').value='A third fictional version that has not been submitted.';$('lessonDraft').dispatchEvent(new window.Event('input'));
  $('saveLessonDraft').click();assert.equal($('saveLessonDraft').disabled,true);
  assert.equal($('academyContent').querySelector('[data-practice-recovery=true]').closest('.writing-review').hidden,false);
  $('academyContent').querySelector('[data-practice-recovery=true]').click();
  assert.equal($('saveLessonDraft').disabled,false);
  assert.equal($('lessonDraft').value,'A third fictional version that has not been submitted.');
  assert.equal(state.writes.filter(w=>w.row.metadata?.kind==='campaign_practice').length,2);
  assert.equal($('statXp').textContent,'430');

  // Writing follows draft → independent review → revised version; resetting marks never deletes either text.
  app.selectWorkspace('dashboard');$('focusWriting').click();assert.equal($('view-writing').hidden,false);
  app.selectWorkspace('grammar');$('openWritingFromGrammar').click();assert.equal($('view-writing').hidden,false);
  assert.equal($('writingChecks'),null);assert.equal($('writingQuest').options.length,writingQuests.length);assert.ok([...$('writingQuest').options].some(o=>o.value==='model-borrowed-camera'));assert.equal($('writingQuest').value,'platform-three');
  const draft="I did not know where the bag was. I asked the driver for help.";
  $('writingDraft').value=draft;$('writingDraft').dispatchEvent(new window.Event('input'));assert.match($('writingCount').textContent,/14 слов/);
  $('writingReview').click();assert.equal($('writingDraft').readOnly,true);assert.equal($('writingRevision').value,draft);
  const revised="I did not know where my bag was. I asked the driver for help.";
  $('writingRevision').value=revised;$('writingRevision').dispatchEvent(new window.Event('input'));$('writingChecks').querySelector('input').click();assert.match($('writingChecklistCount').textContent,/1\/5/);
  $('writingRevision').value=revised+' Again.';$('writingRevision').dispatchEvent(new window.Event('input'));
  assert.match($('writingChecklistCount').textContent,/0\/5/);assert.equal($('writingChecks').querySelector('input:checked'),null);
  const localWriting=JSON.parse(localStorage.getItem('rpg-writing-v1:'+state.user.id+':platform-three'));
  assert.deepEqual(localWriting.checks,[]);assert.equal(localWriting.draft,draft);
  $('writingRevision').value=revised;$('writingRevision').dispatchEvent(new window.Event('input'));
  $('writingChecks').querySelector('input').click();
  $('writingResetChecks').click();assert.match($('writingChecklistCount').textContent,/0\/5/);assert.equal($('writingDraft').value,draft);assert.equal($('writingRevision').value,revised);
  $('writingQuest').value='midnight-exhibition';$('writingQuest').dispatchEvent(new window.Event('change'));assert.equal($('writingDraft').value,'');
  $('writingQuest').value='platform-three';$('writingQuest').dispatchEvent(new window.Event('change'));assert.equal($('writingRevision').value,revised);assert.equal($('writingDraft').value,draft);
  // A slow clipboard result must not claim that a previous revision is ready after an edit.
  let finishCopy,clipboardCalls=[];Object.defineProperty(window.navigator,'clipboard',{value:{writeText:value=>{clipboardCalls.push(value);return new Promise(resolve=>{finishCopy=resolve;});}},configurable:true});
  $('writingCopy').click();assert.ok($('writingPacket').value.includes(revised));assert.equal(clipboardCalls.length,0);assert.equal($('writingPacket').readOnly,false);$('writingPacket').value='Redacted writing packet';$('writingPacket').dispatchEvent(new window.Event('input'));$('writingCopy').click();assert.equal($('writingPacket').value,'Redacted writing packet');$('writingSendCopy').click();assert.deepEqual(clipboardCalls,['Redacted writing packet']);assert.equal($('writingRevision').value,revised);
  $('writingRevision').value=revised+' Later.';$('writingRevision').dispatchEvent(new window.Event('input'));finishCopy();await pause(0);
  assert.equal($('writingStatus').textContent,'');assert.equal($('writingExport').hidden,true);
  $('writingRevision').value=revised;$('writingRevision').dispatchEvent(new window.Event('input'));
  Object.defineProperty(window.navigator,'clipboard',{value:{writeText:async()=>{}},configurable:true});
  $('writingCopy').click();$('writingSendCopy').click();await waitFor(()=>$('writingStatus').textContent.includes('Пакет'));assert.match($('writingPacket').value,/TWO most important/);assert.ok($('writingPacket').value.includes(revised));
  const writingSetItem=window.Storage.prototype.setItem,writingWritesBefore=state.writes.length;
  try{window.Storage.prototype.setItem=function(key,value){if(key.endsWith(':submission'))throw Error('blocked writing marker');return writingSetItem.call(this,key,value);};
   $('writingSave').click();assert.equal(state.writes.length,writingWritesBefore);assert.match($('writingStatus').textContent,/Текст не отправлен/);
  }finally{window.Storage.prototype.setItem=writingSetItem;}
  state.failNextWrite=true;$('writingSave').click();await waitFor(()=>$('writingStatus').textContent.includes('Ошибка сохранения'));assert.equal($('writingRevision').value,revised);assert.equal($('writingSave').disabled,false);
  $('writingSave').click();$('writingSave').click();await waitFor(()=>$('writingSave').textContent.includes('Эта версия в журнале'));const writingRows=state.writes.filter(w=>w.row.metadata?.kind==='writing_quest');assert.equal(writingRows.length,1);assert.equal(writingRows[0].row.metadata.verified,false);assert.equal(writingRows[0].row.metadata.review,'pending');assert.equal($('statXp').textContent,'430');assert.match($('allRecords').textContent,/Writing quest/);
  // Recover the exact prior submission even after the learner edited a newer revision.
  const priorWritingKey='rpg-writing-v1:'+state.user.id+':platform-three:submission';
  localStorage.setItem(priorWritingKey,JSON.stringify({id:'interrupted-writing',mark:JSON.stringify([draft,revised])}));
  $('writingRevision').value=revised+' An unsent edit.';$('writingRevision').dispatchEvent(new window.Event('input'));
  assert.equal($('writingSave').disabled,true);assert.equal($('writingSubmittedDraft').textContent,draft);assert.equal($('writingSubmittedRevision').textContent,revised);assert.match($('writingSubmittedChanged').textContent,/отличается/);
  $('writingAlreadySaved').click();assert.equal(localStorage.getItem(priorWritingKey),null);assert.equal($('writingRevision').value,revised+' An unsent edit.');
  $('writingRevision').value=revised;$('writingRevision').dispatchEvent(new window.Event('input'));assert.equal($('writingSave').disabled,true);assert.equal(state.writes.filter(w=>w.row.metadata?.kind==='writing_quest').length,1);
  assert.ok($('writingHistory').textContent.includes(revised));assert.match($('writingHistory').textContent,/Версия после правок/);
  $('writingHistory').querySelector('[data-review-export]').click();
  const reviewPreview=$('writingHistory').querySelector('.practice-review-export textarea');
  assert.ok(reviewPreview.value.includes(revised));
  assert.ok(!reviewPreview.value.includes(state.user.id));
  $('writingHistory').querySelector('[data-add-feedback]').click();
  const feedback=$('writingHistory').querySelector('.learning-form');
  feedback.querySelector('textarea').value=JSON.stringify({format:'english-rpg-feedback-v1',comment:'Synthetic review for this revision',next_step:'Write a second example.'});
  feedback.dispatchEvent(new window.Event('submit',{bubbles:true,cancelable:true}));
  assert.match(feedback.querySelector('[data-feedback-status]').textContent,/Synthetic review/);
  feedback.querySelector('[data-feedback-save]').click();
  await waitFor(()=>feedback.hidden);
  assert.match($('writingHistory').textContent,/Synthetic review for this revision/);
  assert.ok(!$('speakingHistory').textContent.includes('Synthetic review'));
  assert.ok(!$('speakingHistory').textContent.includes(revised));
  app.selectWorkspace('skilltree');
  const writingTree=$('writingSkillTree'),writingNode=id=>writingTree.querySelector('.grammar-tree-list [data-writing-node="'+id+'"]');
  assert.equal(writingTree.querySelectorAll('.grammar-tree-list button').length,10);
  writingNode('paragraphs').click();
  $('writingTreeDetail').querySelector('[data-writing-node="sentences"]').click();
  assert.equal(document.activeElement,$('writingTreeDetail'));
  assert.match(writingTree.querySelector('[data-writing-progress]').textContent,/версий: 1.*редактуры: 1.*комментариями: 1/);
  const openWritingQuest=id=>writingTree.querySelector('[data-writing-quest="'+id+'"]').click();
  openWritingQuest('first-day-market');
  assert.equal($('view-writing').hidden,false);assert.equal($('writingQuest').value,'first-day-market');
  app.selectWorkspace('skilltree');openWritingQuest('platform-three');
  assert.equal($('writingRevision').value,revised);
  await app.handleSession(null);assert.equal($('writingDraft'),null);assert.ok(!$('writingHistory').textContent.includes(revised));
  assert.equal(reviewPreview.value,'');
  await app.handleSession({user:{id:'another-mock-user',email:'another@example.invalid'}});assert.equal($('writingDraft').value,'');assert.ok(!$('writingHistory').textContent.includes(revised));
  app.selectWorkspace('skilltree');assert.match($('writingSkillTree').querySelector('[data-writing-progress]').textContent,/пока нет/);
  await app.handleSession({user:state.user});assert.equal($('writingRevision').value,revised);assert.equal($('writingSave').disabled,true);
  // Dictation: text and checked feedback are local per account and exercise; stale results cannot save.
  app.selectWorkspace('listening');
  const mediaWrites=state.writes.length;
  for(const [id,value] of [['mediaTitle','Original practice recording'],['mediaAttempt','We arrived late She tea'],['mediaReference','We arrived late.\nShe drank tea.']]){$(id).value=value;$(id).dispatchEvent(new window.Event('input'));}
  $('mediaCompare').click();const mediaOverview=$('mediaResult').querySelector('[data-media-overview]');assert.match(mediaOverview.textContent,/Пропущено: 1/);
  mediaOverview.querySelector('[data-media-focus="0"]').click();assert.equal(mediaOverview.hidden,true);assert.equal($('mediaReference').closest('details').hidden,true);assert.equal($('mediaSave').disabled,true);
  const mediaRetry=$('mediaResult').querySelector('[data-media-retry]');assert.equal(mediaRetry.querySelector('[data-dr-play]').hidden,true);mediaRetry.querySelector('[data-dr-answer]').value='She drank tea.';mediaRetry.querySelector('[data-dr-check]').click();assert.match(mediaRetry.textContent,/100%/);
  mediaRetry.querySelector('[data-dr-close]').click();assert.equal(mediaOverview.hidden,false);assert.equal($('mediaSave').disabled,false);$('mediaClear').click();assert.equal($('mediaResult').textContent,'');assert.equal(state.writes.length,mediaWrites);assert.equal($('statXp').textContent,'430');
  assert.equal($('listenChoice').options.length,35);assert.ok($('listenChoice').querySelectorAll('optgroup').length>5);
  const initialListen=$('listenChoice').value;let listened;
  $('playDictation').click();assert.match($('listenAudioStatus').textContent,/Не удалось/);
  globalThis.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
  globalThis.speechSynthesis=window.speechSynthesis={cancel(){},speak(u){listened=u;}};
  // An original new dictation is reachable through the actual studio and can be played without changing progress.
  const newAudio=[...$('listenChoice').options].find(o=>o.textContent.includes('A concert venue update'));assert.ok(newAudio);
  const dictationWrites=state.writes.length;$('listenChoice').value=newAudio.value;$('listenChoice').dispatchEvent(new window.Event('change'));
  assert.equal($('dictationText').value,'');$('playDictation').click();assert.match(listened.text,/a quarter past seven/);assert.match(listened.text,/hasn't been cancelled/);
  listened.onend();assert.equal(state.writes.length,dictationWrites);assert.equal($('statXp').textContent,'430');
  for(const [title,match] of [['A message about an appointment',/ten to eleven/],['A parcel locker reminder',/doesn't recognise/],['A rehearsal that ran late',/We'd been rehearsing/]]){
   const opt=[...$('listenChoice').options].find(o=>o.textContent.includes(title));assert.ok(opt);
   $('listenChoice').value=opt.value;$('listenChoice').dispatchEvent(new window.Event('change'));assert.equal($('dictationText').value,'');
   $('playDictation').click();assert.match(listened.text,match);listened.onend();
   assert.equal(state.writes.length,dictationWrites);assert.equal($('statXp').textContent,'430');
  }
  $('listenChoice').value=initialListen;$('listenChoice').dispatchEvent(new window.Event('change'));
  // Comprehension uses a separate local exercise, no transcript or learning write beforehand.
  const lc=$('listenStudio'),lcq=key=>lc.querySelector('[data-lc-'+key+']'),lcWrites=state.writes.length;
  assert.equal(lcq('choice').options.length,32);assert.ok(!lc.textContent.includes('I went to collect our fruit order'));
  lcq('play').click();assert.match(listened.text,/I went to collect our fruit order/);const oldLc=listened;
  $('playDictation').click();oldLc.onend();assert.match(lcq('audio').textContent,/Готов/);
  const oldDictation=listened;lcq('play').click();oldDictation.onend();assert.match($('listenAudioStatus').textContent,/Готов/);
  listened.onend();assert.match(lcq('audio').textContent,/1/);
  assert.match(lcq('count').textContent,/: 1\./);lcq('speed').value='.85';lcq('speed').dispatchEvent(new window.Event('change'));lcq('accent').value='en-US';lcq('accent').dispatchEvent(new window.Event('change'));

  const lcFields=[...lcq('questions').querySelectorAll('select')];[2,0,1,2].forEach((a,i)=>lcFields[i].value=String(a));lcq('check').click();assert.match(lcq('feedback').textContent,/4 \/ 4/);
  assert.match(lcq('feedback').textContent,/I went to collect our fruit order/);
  lcq('play').click();const departedLc=listened;app.selectWorkspace('dashboard');departedLc.onend();assert.match(lcq('audio').textContent,/Готов/);app.selectWorkspace('listening');
  assert.equal(state.writes.length,lcWrites);assert.equal($('statXp').textContent,'430');
  lcq('choice').value='museum-panel';lcq('choice').dispatchEvent(new window.Event('change'));assert.equal(lcq('feedback').textContent,'');
  lcq('choice').value='market-order';lcq('choice').dispatchEvent(new window.Event('change'));assert.match(lcq('feedback').textContent,/4 \/ 4/);assert.equal(lcq('speed').value,'.85');assert.equal(lcq('accent').value,'en-US');assert.match(lcq('count').textContent,/: 1\./);
  assert.equal(state.writes.length,lcWrites);
  lcq('reset').click();assert.equal(lcq('feedback').textContent,'');
  lcq('choice').value='museum-panel';lcq('choice').dispatchEvent(new window.Event('change'));
  assert.ok(!lcq('feedback').textContent.includes('restoration proposal'));lcq('play').click();assert.match(listened.text,/restoration proposal/);listened.onend();
  const advancedFields=[...lcq('questions').querySelectorAll('select')];[2,0,1,2].forEach((a,i)=>advancedFields[i].value=String(a));lcq('check').click();assert.match(lcq('feedback').textContent,/4 \/ 4/);assert.match(lcq('feedback').textContent,/restoration proposal/);assert.equal(state.writes.length,lcWrites);
  lcq('choice').value='viewing-voice-message';lcq('choice').dispatchEvent(new window.Event('change'));
  assert.ok(!lcq('feedback').textContent.includes('quarter to six'));lcq('play').click();assert.match(listened.text,/quarter to six/);listened.onend();
  [...lcq('questions').querySelectorAll('select')].forEach((el,i)=>el.value=String([2,0,1,2][i]));lcq('check').click();assert.match(lcq('feedback').textContent,/4 \/ 4/);
  assert.match(lcq('feedback').textContent,/quarter to six/);assert.equal(state.writes.length,lcWrites);assert.equal($('statXp').textContent,'430');
  $('listenChoice').value='14';$('listenChoice').dispatchEvent(new window.Event('change'));
  $('listenMode').value='segments';$('listenMode').dispatchEvent(new window.Event('change'));
  assert.equal($('listenSegments').hidden,false);assert.equal($('listenPrev').disabled,true);
  $('playDictation').click();assert.equal(listened.text,'Good afternoon.');assert.equal(listened.lang,'en-GB');
  const stale=listened;$('listenNext').click();assert.match($('listenSegment').textContent,/2 \/ 7/);
  $('playDictation').click();assert.equal(listened.text,'I need a new phone number.');
  stale.onend();assert.match($('listenAudioStatus').textContent,/Воспроизведение/);
  listened.onend();assert.match($('listenAudioStatus').textContent,/завершено/);
  $('playDictation').click();const departed=listened;app.selectWorkspace('dashboard');departed.onend();
  app.selectWorkspace('listening');assert.match($('listenAudioStatus').textContent,/Готов/);
  // Audio preferences and sentence position are local to this dictation.
  $('listenSpeed').value='1.15';$('listenSpeed').dispatchEvent(new window.Event('change'));$('listenAccent').value='en-US';$('listenAccent').dispatchEvent(new window.Event('change'));
  $('listenChoice').value='0';$('listenChoice').dispatchEvent(new window.Event('change'));assert.equal($('listenMode').value,'full');assert.equal($('listenSpeed').value,'.85');assert.equal($('listenAccent').value,'en-GB');
  $('listenChoice').value='14';$('listenChoice').dispatchEvent(new window.Event('change'));assert.equal($('listenMode').value,'segments');assert.match($('listenSegment').textContent,/2 \/ 7/);assert.equal($('listenSpeed').value,'1.15');assert.equal($('listenAccent').value,'en-US');assert.match($('listenAudioStatus').textContent,/Готов/);assert.equal(state.writes.length,lcWrites);
  $('listenMode').value='full';$('listenMode').dispatchEvent(new window.Event('change'));
  $('playDictation').click();assert.match(listened.text,/Thank you for your help/);
  $('stopDictation').click();listened.onend();assert.match($('listenAudioStatus').textContent,/Остановлено/);
  $('listenChoice').value=initialListen;$('listenChoice').dispatchEvent(new window.Event('change'));
  // New practical A0–A1 message and advanced lecture are playable without exposing the transcript.
  $('listenChoice').value='21';$('listenChoice').dispatchEvent(new window.Event('change'));
  assert.equal($('dictationText').value,'');assert.equal($('dictationResult').textContent,'');
  $('playDictation').click();assert.match(listened.text,/I'm at the supermarket now/);listened.onend();
  $('listenChoice').value='28';$('listenChoice').dispatchEvent(new window.Event('change'));
  $('playDictation').click();assert.match(listened.text,/retrospect/);listened.onend();
  $('listenChoice').value=initialListen;$('listenChoice').dispatchEvent(new window.Event('change'));
  delete globalThis.speechSynthesis;delete window.speechSynthesis;delete globalThis.SpeechSynthesisUtterance;
  const listenChoice=$('listenChoice'),originalChoice=listenChoice.value,dictation=$('dictationText');
  const attempt='Yesterday I was walking to the station.';
  dictation.value=attempt;dictation.dispatchEvent(new window.Event('input'));assert.match(listenChoice.selectedOptions[0].textContent,/Черновик/);
  assert.match($('dictationLevelStatus').textContent,/черновики 1/);
  const ownLevel=listenChoice.selectedOptions[0].parentElement.label;
  assert.equal($('dictationNextNew').disabled,false);
  $('dictationNextNew').click();assert.notEqual(listenChoice.value,originalChoice);assert.equal(listenChoice.selectedOptions[0].parentElement.label,ownLevel);assert.equal(dictation.value,'');
  assert.equal($('dictationResumeDraft').disabled,false);
  $('dictationResumeDraft').click();assert.equal(listenChoice.value,originalChoice);assert.equal(dictation.value,attempt);assert.equal(state.writes.length,lcWrites);

  assert.equal($('dictationResult').textContent,'');assert.equal($('saveDictation').disabled,true);
  $('checkDictation').click();assert.match($('dictationResult').textContent,/Совпадение слов:/);
  assert.match(listenChoice.selectedOptions[0].textContent,/Проверено локально/);const currentFeedback=$('dictationResult').textContent;
  assert.match($('dictationBreakdown').textContent,/Пропуски: [1-9]/);const replay=$('dictationFocus').querySelector('button');assert.ok(replay);
  globalThis.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
  globalThis.speechSynthesis=window.speechSynthesis={cancel(){},speak(u){listened=u;}};
  replay.click();assert.equal($('listenMode').value,'segments');assert.match($('listenSegment').textContent,new RegExp('Предложение '+(Number(replay.dataset.dictationSegment)+1)));assert.ok(listened.text.length>10);const replayed=listened;replayed.onend();assert.match($('listenAudioStatus').textContent,/завершено/);
  const retryButtons=$('dictationFocus').querySelectorAll('[data-dictation-retry]'),retryFocus=retryButtons[retryButtons.length-1],retryHost=$('dictationRetry'),dr=k=>retryHost.querySelector('[data-dr-'+k+']'),beforeRetryWrites=state.writes.length;
  retryFocus.click();assert.equal(retryHost.hidden,false);assert.equal($('dictationResult').hidden,true);assert.equal(dictation.readOnly,true);assert.equal($('saveDictation').disabled,true);
  for(const id of ['listenMode','listenPrev','listenNext','playDictation'])assert.equal($(id).disabled,true,id);
  const retrySegment=$('listenSegment').textContent;$('listenMode').value='full';$('listenMode').dispatchEvent(new window.Event('change'));assert.equal($('listenMode').value,'segments');$('listenPrev').click();$('listenNext').click();assert.equal($('listenSegment').textContent,retrySegment);
  dr('play').click();const sentence=listened.text;assert.equal(retryHost.textContent.includes(sentence),false);
  dr('answer').value=sentence;dr('check').click();assert.match(dr('feedback').textContent,/100%/);
  dr('close').click();assert.equal(document.activeElement,retryFocus);assert.equal($('listenMode').disabled,false);assert.equal($('playDictation').disabled,false);assert.equal(retryHost.hidden,true);assert.equal($('dictationResult').hidden,false);assert.equal(dictation.value,attempt);assert.equal($('dictationResult').textContent,currentFeedback);assert.equal(state.writes.length,beforeRetryWrites);assert.equal($('statXp').textContent,'430');
  const retryAudio=listened;
  delete globalThis.speechSynthesis;delete window.speechSynthesis;delete globalThis.SpeechSynthesisUtterance;
  listenChoice.value='0';listenChoice.dispatchEvent(new window.Event('change'));assert.equal(dictation.value,'');assert.equal($('dictationResult').textContent,'');
  listenChoice.value=originalChoice;listenChoice.dispatchEvent(new window.Event('change'));assert.equal(dictation.value,attempt);assert.equal($('dictationResult').textContent,currentFeedback);
  await app.syncAccount();assert.equal($('dictationText'),dictation);assert.equal(dictation.value,attempt);
  dictation.value=attempt+' Extra.';dictation.dispatchEvent(new window.Event('input'));assert.equal($('dictationResult').textContent,'');assert.equal($('dictationFocus'),null);replay.click();assert.equal(listened,retryAudio);assert.equal($('saveDictation').disabled,true);
  dictation.value='a '.repeat(501);dictation.dispatchEvent(new window.Event('input'));$('checkDictation').click();assert.match($('dictationSaved').textContent,/500 слов/);assert.equal($('saveDictation').disabled,true);
  dictation.value=attempt;dictation.dispatchEvent(new window.Event('input'));$('checkDictation').click();
  const beforeBlockedStudio=state.writes.length,studioSetItem=window.Storage.prototype.setItem;
  try{
   window.Storage.prototype.setItem=function(key,value){if(key.startsWith('rpg-studio-pending-v1:'))throw Error('test blocked marker');return studioSetItem.call(this,key,value);};
   $('saveDictation').click();assert.match($('dictationSaved').textContent,/Работа не отправлена/);assert.equal(dictation.value,attempt);assert.equal($('saveDictation').disabled,false);assert.equal(state.writes.length,beforeBlockedStudio);
  }finally{window.Storage.prototype.setItem=studioSetItem;}
  state.failNextWrite=true;$('saveDictation').click();assert.equal(listenChoice.disabled,true);assert.equal(dictation.readOnly,true);assert.equal($('dictationNextNew').disabled,true);assert.equal($('dictationResumeDraft').disabled,true);
  await waitFor(()=>$('dictationSaved').textContent.includes('Ошибка сохранения'));assert.equal(dictation.value,attempt);assert.equal($('saveDictation').disabled,false);
  $('saveDictation').click();$('saveDictation').click();await app.syncAccount();
  await waitFor(()=>$('saveDictation').textContent.includes('Эта версия в журнале'));assert.equal($('dictationText'),dictation);assert.match(listenChoice.selectedOptions[0].textContent,/В журнале/);
  $('checkDictation').click();assert.equal($('saveDictation').disabled,true);
  app.selectWorkspace('skilltree');
  const listeningTree=$('listeningSkillTree');
  assert.equal(listeningTree.querySelectorAll('.grammar-tree-list [data-listening-node]').length,10);
  listeningTree.querySelector('.grammar-tree-list [data-listening-node="contractions"]').click();
  assert.match(listeningTree.querySelector('[data-listening-progress]').textContent,/попыток: 1/);
  listeningTree.querySelector('[data-listening-comprehension]').click();
  assert.equal($('view-listening').hidden,false);assert.equal($('listeningComprehension').querySelector('[data-lc-choice]').value,'borrowed-bike');
  const lcChoice=$('listeningComprehension').querySelector('[data-lc-choice]');assert.ok([...lcChoice.options].some(o=>o.value==='delivery-count-correction'));assert.ok([...lcChoice.options].some(o=>o.value==='automation-trial-report'));
  lcChoice.value='delivery-count-correction';lcChoice.dispatchEvent(new window.Event('change'));assert.match($('listeningComprehension').textContent,/A delivery that does not match the list/);assert.doesNotMatch($('listeningComprehension').textContent,/We received twelve boxes/);

  app.selectWorkspace('skilltree');listeningTree.querySelector('[data-listening-dictation]').click();
  assert.equal(listenChoice.value,originalChoice);assert.equal(dictation.value,attempt);
  const dictRows=state.writes.filter(w=>w.row.metadata?.kind==='dictation');assert.equal(dictRows.length,1);assert.equal(dictRows[0].row.content,attempt);assert.equal(dictRows[0].row.metadata.verified,false);assert.equal($('statXp').textContent,'430');
  $('listenMode').value='segments';$('listenMode').dispatchEvent(new window.Event('change'));$('listenNext').click();$('listenSpeed').value='.75';$('listenSpeed').dispatchEvent(new window.Event('change'));$('listenAccent').value='en-US';$('listenAccent').dispatchEvent(new window.Event('change'));
  const audioCheckpoint=$('listenSegment').textContent;
  await app.handleSession(null);assert.equal($('dictationText'),null);await app.handleSession({user:{id:'another-mock-user',email:'another@example.invalid'}});assert.equal($('dictationText').value,'');assert.ok([...$('listenChoice').options].every(o=>o.textContent.endsWith('Не начато')));
  assert.equal($('listenMode').value,'full');assert.equal($('listenSpeed').value,'.85');assert.equal($('listenAccent').value,'en-GB');
  await app.handleSession({user:state.user});assert.equal($('dictationText').value,attempt);assert.equal($('saveDictation').disabled,true);assert.equal($('dictationResult').textContent,currentFeedback);assert.equal($('listenMode').value,'segments');assert.equal($('listenSpeed').value,'.75');assert.equal($('listenAccent').value,'en-US');assert.equal($('listenSegment').textContent,audioCheckpoint);assert.match($('listenAudioStatus').textContent,/Готов/);
  // A dictation insert may settle after leaving and returning to the same account.
  const delayedAttempt='A synthetic dictation for the delayed journal save.';
  const separateDictation=originalChoice==='0'?'1':'0';
  $('listenChoice').value=separateDictation;$('listenChoice').dispatchEvent(new window.Event('change'));
  $('dictationText').value=delayedAttempt;$('dictationText').dispatchEvent(new window.Event('input'));$('checkDictation').click();
  let releaseDictation;state.dictationGate=new Promise(resolve=>releaseDictation=resolve);
  const oldDictationSave=$('saveDictation'),pendingDictation=oldDictationSave.onclick();
  const markerFor=kind=>Object.keys(localStorage).find(k=>k.startsWith('rpg-studio-pending-v1:rpg-'+kind+'-v1:'+state.user.id+':')&&localStorage.getItem(k)!=='null');
  const dictMarkerKey=markerFor('dictation'),dictMarker=localStorage.getItem(dictMarkerKey);assert.ok(dictMarkerKey&&dictMarker);
  assert.equal($('listenChoice').disabled,true);assert.equal($('dictationText').readOnly,true);
  await app.handleSession(null);
  await app.handleSession({user:{id:'another-mock-user',email:'another@example.invalid'}});
  assert.equal($('dictationText').value,'');await oldDictationSave.onclick();
  await app.handleSession({user:state.user});assert.equal($('dictationText').value,delayedAttempt);
  assert.match($('dictationResult').textContent,/Совпадение слов:/);
  assert.equal($('listenChoice').disabled,true);assert.equal($('checkDictation').disabled,true);assert.equal($('saveDictation').disabled,true);
  await $('saveDictation').onclick();releaseDictation();await pendingDictation;state.dictationGate=null;
  assert.equal($('dictationText').readOnly,false);assert.equal($('saveDictation').disabled,true);assert.match($('saveDictation').textContent,/Эта версия в журнале/);
  const delayedDictationRecords=state.writes.filter(w=>w.row.metadata?.kind==='dictation'&&w.row.content===delayedAttempt);
  assert.equal(delayedDictationRecords.length,1);assert.equal(delayedDictationRecords[0].row.user_id,state.user.id);assert.equal(delayedDictationRecords[0].row.metadata.verified,false);assert.equal($('statXp').textContent,'430');
  // Simulate reopening after the insert committed but before its acknowledgement was stored.
  const beforeStudioRecovery=state.writes.length;
  localStorage.setItem(dictMarkerKey,dictMarker);await app.handleSession(null);await app.handleSession({user:state.user});
  const dictRecovery=$('listenStudio').querySelector('[data-studio-recovery="true"]');
  assert.equal(dictRecovery.closest('.writing-review').hidden,false);assert.equal($('saveDictation').disabled,true);
  const priorDict=dictRecovery.closest('.writing-review').querySelector('[data-studio-submitted-version]');assert.equal(priorDict.value,delayedAttempt);assert.equal(priorDict.readOnly,true);
  dictRecovery.click();assert.equal(priorDict.value,'');assert.equal(dictRecovery.closest('.writing-review').hidden,true);assert.equal($('saveDictation').disabled,true);assert.equal(state.writes.length,beforeStudioRecovery);
  const unknownDictation='A synthetic dictation with a lost response.';
  $('dictationText').value=unknownDictation;$('dictationText').dispatchEvent(new window.Event('input'));$('checkDictation').click();
  state.uncertainStudioWrite=true;await $('saveDictation').onclick();
  assert.equal($('saveDictation').disabled,true);assert.match($('dictationSaved').textContent,/Не удалось подтвердить/);
  const unknownRecovery=$('listenStudio').querySelector('[data-studio-recovery="true"]');
  assert.equal(unknownRecovery.closest('.writing-review').hidden,false);unknownRecovery.click();assert.equal($('saveDictation').disabled,true);
  await $('saveDictation').onclick();assert.equal(state.writes.filter(w=>w.row.content===unknownDictation).length,1);
  await app.syncAccount();unknownRecovery.click();assert.equal(unknownRecovery.closest('.writing-review').hidden,true);assert.equal($('saveDictation').disabled,true);
  assert.equal(state.writes.filter(w=>w.row.content===unknownDictation).length,1);
  $('listenChoice').value=originalChoice;$('listenChoice').dispatchEvent(new window.Event('change'));
  // Speaking notes remain scoped to scenario and account, and the same journal version cannot be saved twice.
  app.selectWorkspace('speaking');assert.equal($('speakingChoice').options.length,40);assert.ok($('speakingChoice').querySelectorAll('optgroup').length>5);const speakingChoice=$('speakingChoice'),speakIndex=speakingChoice.value,notes=$('speakingNotes');
  const fantasyChoice=[...speakingChoice.options].find(o=>o.textContent.includes('A spoiler-free fantasy book recommendation'));assert.ok(fantasyChoice);
  const freshRoleplay=[...speakingChoice.options].find(o=>o.textContent.includes('Clarifying a shift before agreeing'));assert.ok(freshRoleplay);
  speakingChoice.value=freshRoleplay.value;speakingChoice.dispatchEvent(new window.Event('change'));assert.match($('speakingPrompt').textContent,/Friday morning/);
  $('speakingCoach').click();assert.match($('speakingPacket').value,/indirect questions/);assert.match($('speakingPacket').value,/what has not/);assert.equal($('speakingTurnAnswer').value,'');
  speakingChoice.value=speakIndex;speakingChoice.dispatchEvent(new window.Event('change'));
  const beforeCareerSpeaking=state.writes.length;
  for(const [title,firstQuestion,coaching] of [
   ['A first conversation with a recruiter',/what kind of work would you like to learn/i,/honest beginner self-description/],
   ['Learning a new task on the first day',/sort labelled boxes/,/Never encourage guessing/],
   ['A discrepancy on a delivery note',/twelve boxes/,/Do not invent missing stock/],
   ['Explaining an automation to a nontechnical colleague',/without using technical jargon/,/Do not overstate an untested system/]
  ]){
   const option=[...speakingChoice.options].find(o=>o.textContent.includes(title));assert.ok(option);
   speakingChoice.value=option.value;speakingChoice.dispatchEvent(new window.Event('change'));
   assert.match($('speakingPrompt').textContent,firstQuestion);
   $('speakingCoach').click();assert.match($('speakingPacket').value,coaching);assert.match($('speakingPacket').value,/one question at a time/);
   assert.equal($('speakingTurnAnswer').value,'');
   speakingChoice.value=speakIndex;speakingChoice.dispatchEvent(new window.Event('change'));
  }
  assert.equal(state.writes.length,beforeCareerSpeaking);
  const beforeFantasy=state.writes.length;
  speakingChoice.value=fantasyChoice.value;speakingChoice.dispatchEvent(new window.Event('change'));assert.match($('speakingPrompt').textContent,/fantasy novel/);
  $('speakingCoach').click();assert.match($('speakingPacket').value,/spoiler-free retelling/);assert.match($('speakingPacket').value,/one question at a time/);
  assert.equal(state.writes.length,beforeFantasy);speakingChoice.value=speakIndex;speakingChoice.dispatchEvent(new window.Event('change'));
  assert.equal($('speakingDuration').value,'600');$('speakingDuration').value='900';$('speakingDuration').dispatchEvent(new window.Event('change'));assert.match($('speakingClock').textContent,/15:00/);
  const turnAnswer=$('speakingTurnAnswer'),firstTurn='I would like to rent a small flat.';
  turnAnswer.value=firstTurn;turnAnswer.dispatchEvent(new window.Event('input'));assert.match($('speakingTurnCount').textContent,/1\//);assert.equal($('speakingReview').disabled,false);
  const turnMap=$('speakingTurnMap'),turnButtons=()=>Array.from(turnMap.querySelectorAll('button'));
  assert.ok(turnButtons().length>=5);assert.equal(turnButtons()[0].textContent,'1 ✓');assert.equal(turnButtons()[0].getAttribute('aria-current'),'step');
  const beforeJump=state.writes.length;turnButtons()[2].click();assert.equal(turnButtons()[2].getAttribute('aria-current'),'step');assert.equal(turnAnswer.value,'');assert.equal(turnButtons()[0].hasAttribute('aria-current'),false);
  turnAnswer.value='Temporary response';turnAnswer.dispatchEvent(new window.Event('input'));assert.equal(turnButtons()[2].textContent,'3 ✓');
  turnAnswer.value='';turnAnswer.dispatchEvent(new window.Event('input'));assert.equal(turnButtons()[2].textContent,'3');turnButtons()[0].click();assert.equal(turnAnswer.value,firstTurn);assert.equal(state.writes.length,beforeJump);

  $('speakingReview').click();assert.match($('speakingPacket').value,/My remembered answer: I would like to rent a small flat/);
  assert.match($('speakingPacket').value,/Question \(scenario prompt\)/);assert.equal(state.writes.filter(w=>w.row.metadata?.kind==='roleplay').length,0);
  notes.value='A synthetic speaking practice note.';notes.dispatchEvent(new window.Event('input'));assert.match(speakingChoice.selectedOptions[0].textContent,/Черновик/);$('speakNext').click();
  assert.equal(turnAnswer.value,'');$('speakPrev').click();assert.equal(turnAnswer.value,firstTurn);$('speakNext').click();assert.equal(turnAnswer.value,'');
  assert.match($('speakingLevelStatus').textContent,/A2–B1.*черновики 1/);
  const originalLevel=speakingChoice.selectedOptions[0].parentElement.label;
  assert.equal($('speakingNextNew').disabled,false);$('speakingNextNew').click();
  assert.notEqual(speakingChoice.value,speakIndex);assert.equal(speakingChoice.selectedOptions[0].parentElement.label,originalLevel);assert.equal(notes.value,'');
  assert.equal($('speakingResumeDraft').disabled,false);$('speakingResumeDraft').click();
  assert.equal(speakingChoice.value,speakIndex);assert.equal(notes.value,'A synthetic speaking practice note.');assert.equal($('speakingDuration').value,'900');assert.equal(turnButtons()[0].textContent,'1 ✓');assert.equal(turnButtons()[1].getAttribute('aria-current'),'step');$('speakPrev').click();assert.equal(turnAnswer.value,firstTurn);$('speakNext').click();
  $('speakingCoach').click();assert.equal($('speakingExport').hidden,false);assert.match($('speakingPacket').value,/one question at a time/);assert.match($('speakingPacket').value,/about 15 minutes/);assert.match($('speakingPacket').value,/5–10 useful English expressions/);assert.match($('speakingPacket').value,/Как звучит естественно/);assert.ok(!$('speakingPacket').value.includes(notes.value));
  $('speakingReview').click();assert.match($('speakingPacket').value,/at most two/);assert.ok($('speakingPacket').value.includes(notes.value));assert.equal(state.writes.filter(w=>w.row.metadata?.kind==='roleplay').length,0);
  // Explicit clipboard export: editable redaction is separate from the journal notes.
  assert.equal($('speakingPacket').readOnly,false);let copiedSpeaking=[];
  Object.defineProperty(window.navigator,'clipboard',{value:{writeText:async value=>copiedSpeaking.push(value)},configurable:true});
  assert.deepEqual(copiedSpeaking,[]);$('speakingPacket').value='Redacted synthetic speaking packet';$('speakingPacket').dispatchEvent(new window.Event('input'));
  $('speakingReview').click();assert.equal($('speakingPacket').value,'Redacted synthetic speaking packet');
  await $('speakingSendCopy').onclick();assert.deepEqual(copiedSpeaking,['Redacted synthetic speaking packet']);assert.match($('speakingCopyStatus').textContent,/скопирован/);
  assert.equal(notes.value,'A synthetic speaking practice note.');assert.equal(state.writes.filter(w=>w.row.metadata?.kind==='roleplay').length,0);
  let speakingCopyResolve;Object.defineProperty(window.navigator,'clipboard',{value:{writeText:()=>new Promise(resolve=>{speakingCopyResolve=resolve;})},configurable:true});
  const pendingSpeakingCopy=$('speakingSendCopy').onclick();$('speakingCloseExport').click();speakingCopyResolve();await pendingSpeakingCopy;
  assert.equal($('speakingExport').hidden,true);assert.equal($('speakingCopyStatus').textContent,'');assert.equal($('speakingPacket').value,'');
  $('speakingReview').click();assert.ok($('speakingPacket').value.includes(notes.value));
  Object.defineProperty(window.navigator,'clipboard',{value:{writeText:async()=>{throw Error('clipboard unavailable');}},configurable:true});
  await $('speakingSendCopy').onclick();assert.match($('speakingCopyStatus').textContent,/вручную/);
  Object.defineProperty(window.navigator,'clipboard',{value:{writeText:async()=>{}},configurable:true});
  const savedPrompt=$('speakingPrompt').textContent;
  speakingChoice.value='0';speakingChoice.dispatchEvent(new window.Event('change'));assert.equal(notes.value,'');assert.equal($('speakingDuration').value,'600');assert.equal($('speakingExport').hidden,true);assert.equal($('speakingPacket').value,'');
  speakingChoice.value=speakIndex;speakingChoice.dispatchEvent(new window.Event('change'));assert.equal(notes.value,'A synthetic speaking practice note.');assert.equal($('speakingPrompt').textContent,savedPrompt);assert.equal($('speakingDuration').value,'900');
  $('startTimer').click();assert.equal($('startTimer').disabled,true);assert.equal($('speakingDuration').disabled,true);assert.equal($('speakingNextNew').disabled,true);assert.equal($('speakingResumeDraft').disabled,true);await app.syncAccount();assert.equal($('speakingNotes'),notes);assert.equal($('stopTimer').disabled,false);
  $('stopTimer').click();assert.equal($('startTimer').disabled,false);assert.equal($('speakingDuration').disabled,false);
  state.failNextWrite=true;$('saveSpeakingStudio').click();assert.equal(notes.readOnly,true);await waitFor(()=>$('speakSaved').textContent.includes('Ошибка сохранения'));assert.equal(notes.value,'A synthetic speaking practice note.');assert.equal($('saveSpeakingStudio').disabled,false);
  $('saveSpeakingStudio').click();$('saveSpeakingStudio').click();await waitFor(()=>$('saveSpeakingStudio').textContent.includes('Эта версия в журнале'));
  const speakRows=state.writes.filter(w=>w.row.metadata?.kind==='roleplay');assert.equal(speakRows.length,1);assert.equal(speakRows[0].row.metadata.verified,false);assert.equal($('statXp').textContent,'430');
  assert.equal(speakRows[0].row.metadata.scenario_title,'Finding a place to live');assert.equal(speakRows[0].row.metadata.turn_notes_count,1);assert.match(speakRows[0].row.content,/My remembered answer: I would like to rent a small flat/);
  assert.match($('speakingHistory').textContent,/Заметки к ролевому диалогу/);
  assert.ok(!$('writingHistory').textContent.includes(notes.value));
  app.selectWorkspace('skilltree');
  const speakingTree=$('speakingSkillTree');
  assert.equal(speakingTree.querySelectorAll('.grammar-tree-list [data-speaking-node]').length,9);
  assert.match(speakingTree.querySelector('[data-speaking-progress]').textContent,/заметок: 1/);
  const openSpeakingScenario=index=>speakingTree.querySelector('[data-speaking-scenario="'+index+'"]').click();
  openSpeakingScenario(0);
  assert.equal($('view-speaking').hidden,false);assert.equal(speakingChoice.value,'0');assert.equal(notes.value,'');
  app.selectWorkspace('skilltree');openSpeakingScenario(speakIndex);
  assert.equal(notes.value,'A synthetic speaking practice note.');assert.equal($('speakingPrompt').textContent,savedPrompt);
  // Simulate delayed permission and delayed recorder stop. No real microphone or audio is used.
  let resolvePermission,requests=0,stops=0,recorders=[];
  const fakeStream=()=>({getTracks:()=>[{stop(){stops++;}}]});
  Object.defineProperty(window.navigator,'mediaDevices',{value:{getUserMedia:()=>{requests++;return new Promise(resolve=>{resolvePermission=resolve;});}},configurable:true});
  window.MediaRecorder=class{constructor(stream){this.stream=stream;this.state='inactive';recorders.push(this);}start(){this.state='recording';}stop(){this.state='inactive';}};
  $('recordVoice').click();$('recordVoice').click();assert.equal(requests,1);
  app.selectWorkspace('dashboard');app.selectWorkspace('speaking');resolvePermission(fakeStream());await pause(0);assert.equal(stops,1);assert.equal(recorders.length,0);assert.equal($('recordVoice').disabled,false);
  $('recordVoice').click();resolvePermission(fakeStream());await waitFor(()=>recorders.length===1);assert.equal(recorders[0].state,'recording');
  app.selectWorkspace('dashboard');assert.equal(recorders[0].state,'inactive');assert.ok(stops>=2);
  app.selectWorkspace('speaking');$('recordVoice').click();resolvePermission(fakeStream());await waitFor(()=>recorders.length===2);recorders[0].onstop();assert.equal($('recordVoice').disabled,true);assert.equal(recorders[1].state,'recording');
  await app.handleSession(null);assert.equal(recorders[1].state,'inactive');assert.equal($('speakingNotes'),null);recorders[1].onstop();
  await app.handleSession({user:{id:'another-mock-user',email:'another@example.invalid'}});assert.equal($('speakingNotes').value,'');assert.equal($('speakingTurnAnswer').value,'');assert.ok([...$('speakingTurnMap').querySelectorAll('button')].every(b=>!b.textContent.includes('✓')));
  await app.handleSession({user:state.user});assert.equal($('speakingNotes').value,'A synthetic speaking practice note.');assert.equal($('saveSpeakingStudio').disabled,true);assert.equal($('speakingPrompt').textContent,savedPrompt);
  // A roleplay journal response can arrive after switching accounts and returning.
  const pendingNotes='A separate synthetic speaking submission.';
  const separateSpeakIndex=speakIndex==='0'?'1':'0';
  $('speakingChoice').value=separateSpeakIndex;$('speakingChoice').dispatchEvent(new window.Event('change'));
  $('speakingNotes').value=pendingNotes;$('speakingNotes').dispatchEvent(new window.Event('input'));
  let releaseSpeaking;state.speakingGate=new Promise(resolve=>releaseSpeaking=resolve);
  const oldSpeakingSave=$('saveSpeakingStudio'),pendingSpeaking=oldSpeakingSave.onclick();
  const speakMarkerKey=markerFor('speaking'),speakMarker=localStorage.getItem(speakMarkerKey);assert.ok(speakMarkerKey&&speakMarker);
  assert.equal($('speakingNotes').readOnly,true);
  await app.handleSession(null);
  await app.handleSession({user:{id:'another-mock-user',email:'another@example.invalid'}});
  assert.equal($('speakingNotes').value,'');await oldSpeakingSave.onclick();
  await app.handleSession({user:state.user});assert.equal($('speakingNotes').value,pendingNotes);
  assert.equal($('speakingChoice').disabled,true);assert.equal($('speakingNotes').readOnly,true);assert.equal($('saveSpeakingStudio').disabled,true);
  await $('saveSpeakingStudio').onclick();releaseSpeaking();await pendingSpeaking;state.speakingGate=null;
  assert.equal($('speakingNotes').readOnly,false);assert.equal($('saveSpeakingStudio').disabled,true);assert.match($('saveSpeakingStudio').textContent,/Эта версия в журнале/);
  const delayedSpeakingRecords=state.writes.filter(w=>w.row.metadata?.kind==='roleplay'&&w.row.content===pendingNotes);
  assert.equal(delayedSpeakingRecords.length,1);assert.equal(delayedSpeakingRecords[0].row.user_id,state.user.id);assert.equal(delayedSpeakingRecords[0].row.metadata.verified,false);assert.equal($('statXp').textContent,'430');
  const beforeSpeakRecovery=state.writes.length;localStorage.setItem(speakMarkerKey,speakMarker);
  await app.handleSession(null);await app.handleSession({user:state.user});
  const speakRecovery=$('speakStudio').querySelector('[data-studio-recovery="true"]');
  assert.equal(speakRecovery.closest('.writing-review').hidden,false);assert.equal($('saveSpeakingStudio').disabled,true);
  const priorSpeak=speakRecovery.closest('.writing-review').querySelector('[data-studio-submitted-version]');assert.equal(priorSpeak.value,pendingNotes);assert.equal(priorSpeak.readOnly,true);
  // Preserve editable notes while showing only the submitted version for reconciliation.
  const newerSpeaking='Another synthetic note created after the submitted version.';
  $('speakingNotes').value=newerSpeaking;$('speakingNotes').dispatchEvent(new window.Event('input'));assert.equal(priorSpeak.value,pendingNotes);assert.equal($('saveSpeakingStudio').disabled,true);
  speakRecovery.click();assert.equal(speakRecovery.closest('.writing-review').hidden,true);assert.equal(priorSpeak.value,'');assert.equal($('speakingNotes').value,newerSpeaking);assert.equal($('saveSpeakingStudio').disabled,false);assert.equal(state.writes.length,beforeSpeakRecovery);
  $('speakingChoice').value=speakIndex;$('speakingChoice').dispatchEvent(new window.Event('change'));
  // Reading check is complete-response only; edits clear stale scores and local drafts survive text selection/sync.
  app.selectWorkspace('reading');const book=additionalReading[0];let readChoice=$('readChoice');assert.equal(readChoice.options.length,52);assert.ok(readChoice.querySelectorAll('optgroup').length>5);
  const busReader=[...readChoice.options].find(o=>o.textContent.includes('Which bus goes to town?'));assert.ok(busReader);readChoice.value=busReader.value;readChoice.dispatchEvent(new window.Event('change'));assert.match($('readSource').textContent,/Bus 8 goes to the town centre/);assert.match($('readRetellLength').textContent,/15–30/);
  const c2Reader=[...readChoice.options].find(o=>o.textContent.includes('The silence in the catalogue'));assert.ok(c2Reader);readChoice.value=c2Reader.value;readChoice.dispatchEvent(new window.Event('change'));assert.match($('readSource').textContent,/acquisition policies/);assert.equal($('readCheck').querySelectorAll('input[type=radio]').length,12);
  const lantern=[...readChoice.options].find(o=>o.textContent.includes('The Lantern Keeper — The second light'));assert.ok(lantern);readChoice.value=lantern.value;readChoice.dispatchEvent(new window.Event('change'));assert.match($('readSource').textContent,/did not establish/);assert.equal($('readCheck').querySelectorAll('input[type=radio]').length,12);
  const advancedReader=[...readChoice.options].find(o=>o.textContent.includes('What the exchange ledger cannot tell us'));assert.ok(advancedReader);readChoice.value=advancedReader.value;readChoice.dispatchEvent(new window.Event('change'));assert.match($('readSource').textContent,/not necessarily representative/);assert.equal($('readCheck').querySelectorAll('input[type=radio]').length,12);
  const newReader=[...readChoice.options].find(o=>o.textContent.includes('The clockmaker’s apprentice'));assert.ok(newReader);readChoice.value=newReader.value;readChoice.dispatchEvent(new window.Event('change'));
  assert.match($('readSource').textContent,/at exactly midnight/);assert.match($('readingExercise').textContent,/apprentice/);assert.equal($('readCheck').querySelectorAll('input[type=radio]').length,12);
  readChoice.value='31';readChoice.dispatchEvent(new window.Event('change'));assert.match($('readingExercise').textContent,/The door below the map room/);assert.equal($('readCheck').querySelectorAll('input[type=radio]').length,12);assert.match($('readingExercise').textContent,/supernatural/);
  readChoice.value='29';readChoice.dispatchEvent(new window.Event('change'));assert.match($('readingExercise').textContent,/When a correction becomes a convention/);assert.equal($('readCheck').querySelectorAll('input[type=radio]').length,12);readChoice.value='23';readChoice.dispatchEvent(new window.Event('change'));assert.match($('readingExercise').textContent,/The argument that outlived its purpose/);assert.equal($('readCheck').querySelectorAll('input[type=radio]').length,12);readChoice.value='0';readChoice.dispatchEvent(new window.Event('change'));assert.match($('readingExercise').textContent,/The red umbrella/);
  const wordNotes=$('readVocabularyNotes');wordNotes.value='umbrella\nleft it behind';wordNotes.dispatchEvent(new window.Event('input'));
  assert.equal($('readCoach').disabled,false);assert.equal($('saveReadingStudio').disabled,true);assert.match($('readChoice').selectedOptions[0].textContent,/Черновик/);
  const wordsOnlyWrites=state.writes.length;$('readCoach').click();assert.ok($('readPacket').value.includes('umbrella\nleft it behind'));assert.match($('readPacket').value,/I have not written a retelling yet/);assert.equal(state.writes.length,wordsOnlyWrites);$('readCloseExport').click();
  readChoice.value='1';readChoice.dispatchEvent(new window.Event('change'));assert.equal($('readVocabularyNotes').value,'');
  readChoice.value='0';readChoice.dispatchEvent(new window.Event('change'));assert.equal($('readVocabularyNotes').value,'umbrella\nleft it behind');
  const orderOfChoices=()=>book.questions.map((_,i)=>[...$('readQ'+i).querySelectorAll('input')].map(x=>Number(x.value)));const firstReadingOrder=orderOfChoices();
  submit($('readCheck'));assert.match($('readingResult').textContent,/Ответь на все/);assert.equal($('saveReadingStudio').disabled,true);assert.equal($('readEvidence0').hidden,true);assert.equal($('readEvidenceBody0').textContent,'');
  book.questions.forEach((q,i)=>document.querySelector('input[name=r'+i+'][value="'+q[2]+'"]').click());submit($('readCheck'));assert.match($('readingResult').textContent,/4\/4/);assert.equal($('readExplain0').hidden,false);assert.ok($('readExplain0').textContent.includes(book.questions[0][3]));assert.equal($('readEvidence0').hidden,false);assert.equal($('readEvidence0').open,false);assert.match($('readEvidenceBody0').textContent,/because it is raining/);assert.match($('readEvidenceBody2').textContent,/In the afternoon, it rains again/);$('readEvidence0').open=true;
  document.querySelector('input[name=r0][value="'+((book.questions[0][2]+1)%3)+'"]').click();assert.equal($('readingResult').textContent,'');assert.equal($('readExplain0').hidden,true);assert.equal($('readEvidence0').hidden,true);assert.equal($('readEvidence0').open,false);assert.equal($('readEvidenceBody0').textContent,'');submit($('readCheck'));assert.match($('readingResult').textContent,/3\/4/);
  $('readingRetell').value='Lea finds her umbrella at the café.';$('readingRetell').dispatchEvent(new window.Event('input'));readChoice.value='1';readChoice.dispatchEvent(new window.Event('change'));assert.equal($('readingRetell').value,'');readChoice.value='0';readChoice.dispatchEvent(new window.Event('change'));assert.match($('readingResult').textContent,/3\/4/);assert.equal($('readEvidence0').hidden,false);assert.match($('readEvidenceBody0').textContent,/because it is raining/);assert.equal($('readingRetell').value,'Lea finds her umbrella at the café.');assert.deepEqual(orderOfChoices(),firstReadingOrder);assert.match($('readRetellLength').textContent,/Слов: 7/);assert.match($('readRetellLength').textContent,/не оценка качества/);
  assert.match($('readingLevelStatus').textContent,/A1.*проверено локально 1/);
  const oldReader=readChoice.value;assert.equal($('readingNextNew').disabled,false);$('readingNextNew').click();
  assert.notEqual(readChoice.value,oldReader);assert.equal(readChoice.selectedOptions[0].parentElement.label,'A1');assert.equal($('readingRetell').value,'');
  assert.equal($('readingResumeDraft').disabled,false);$('readingResumeDraft').click();
  assert.equal(readChoice.value,oldReader);assert.equal($('readingRetell').value,'Lea finds her umbrella at the café.');assert.match($('readingResult').textContent,/3\/4/);
  assert.equal($('readSource').hidden,false);$('readHideSource').click();assert.equal($('readSource').hidden,true);assert.equal($('readHideSource').getAttribute('aria-expanded'),'false');
  // A true memory retell hides all answer cues, not just the source, without changing answers.
  $('readMemoryMode').click();assert.equal($('readMemoryMode').getAttribute('aria-pressed'),'true');assert.equal(document.activeElement,$('readingRetell'));
  for(const id of ['readSource','readCheck','readingResult','readClues','readRetellPlan','readCoach'])assert.equal($(id).hidden,true,id);
  assert.equal($('readMemoryHint').hidden,false);assert.equal($('readExport').hidden,true);assert.equal($('readingRetell').value,'Lea finds her umbrella at the café.');
  const memoryWrites=state.writes.length;
  readChoice.value='1';readChoice.dispatchEvent(new window.Event('change'));assert.equal($('readMemoryMode').getAttribute('aria-pressed'),'false');assert.equal($('readCheck').hidden,false);
  readChoice.value='0';readChoice.dispatchEvent(new window.Event('change'));assert.equal($('readMemoryMode').getAttribute('aria-pressed'),'true');assert.equal($('readCheck').hidden,true);
  assert.equal(state.writes.length,memoryWrites);
  const hiddenReadingWrites=state.writes.length;
  readChoice.value='1';readChoice.dispatchEvent(new window.Event('change'));assert.equal($('readSource').hidden,false);
  readChoice.value='0';readChoice.dispatchEvent(new window.Event('change'));assert.equal($('readSource').hidden,true);
  assert.equal($('readHideSource').getAttribute('aria-expanded'),'false');assert.equal($('readingRetell').value,'Lea finds her umbrella at the café.');
  await app.handleSession(null);await app.handleSession({user:{id:'another-mock-user',email:'another@example.invalid'}});assert.equal($('readSource').hidden,false);assert.equal($('readVocabularyNotes').value,'');assert.equal($('readMemoryMode').getAttribute('aria-pressed'),'false');
  await app.handleSession({user:state.user});app.selectWorkspace('reading');readChoice=$('readChoice');assert.equal($('readSource').hidden,true);assert.equal($('readVocabularyNotes').value,'umbrella\nleft it behind');assert.equal($('readMemoryMode').getAttribute('aria-pressed'),'true');
  $('readMemoryMode').click();assert.equal($('readSource').hidden,true);assert.equal($('readCheck').hidden,false);assert.equal($('readClues').hidden,false);assert.match($('readingResult').textContent,/3\/4/);
  assert.equal(state.writes.length,hiddenReadingWrites);assert.equal($('statXp').textContent,'430');
  $('readHideSource').click();assert.equal($('readSource').hidden,false);
  const writesBeforePacket=state.writes.length;let copiedReading=[];Object.defineProperty(window.navigator,'clipboard',{value:{writeText:async value=>copiedReading.push(value)},configurable:true});$('readCoach').click();assert.deepEqual(copiedReading,[]);assert.equal($('readExport').hidden,false);assert.ok($('readPacket').value.includes(book.text));assert.ok($('readPacket').value.includes('Lea finds her umbrella at the café.'));assert.ok($('readPacket').value.includes('umbrella\nleft it behind'));assert.match($('readPacket').value,/Completed local comprehension check: 3\/4/);assert.match($('readPacket').value,/Explanation from the exercise:/);assert.match($('readPacket').value,/5–10 useful expressions actually found in the passage/);assert.equal(state.writes.length,writesBeforePacket);assert.equal($('readPacket').readOnly,false);$('readPacket').value='Redacted reading packet';$('readPacket').dispatchEvent(new window.Event('input'));$('readCoach').click();assert.equal($('readPacket').value,'Redacted reading packet');await $('readSendCopy').onclick();assert.deepEqual(copiedReading,['Redacted reading packet']);assert.equal($('readingRetell').value,'Lea finds her umbrella at the café.');$('readCloseExport').click();assert.ok($('readExport').hidden);assert.equal($('readPacket').value,'');$('readCoach').click();assert.ok($('readPacket').value.includes(book.text));
  $('readingRetell').dispatchEvent(new window.Event('input'));assert.equal($('readExport').hidden,true);assert.equal($('readPacket').value,'');
  const readForm=$('readCheck'),retell=$('readingRetell');await app.syncAccount();assert.equal($('readCheck'),readForm);assert.equal($('readingRetell'),retell);assert.match($('readingResult').textContent,/3\/4/);state.failNextWrite=true;$('saveReadingStudio').click();await waitFor(()=>$('readSaved').textContent.includes('Ошибка сохранения'));assert.equal($('readingRetell').value,'Lea finds her umbrella at the café.');$('saveReadingStudio').click();assert.equal(readChoice.disabled,true);assert.equal(retell.readOnly,true);assert.equal($('readVocabularyNotes').readOnly,true);assert.equal($('readingNextNew').disabled,true);assert.equal($('readingResumeDraft').disabled,true);$('saveReadingStudio').click();await app.syncAccount();await waitFor(()=>$('saveReadingStudio').textContent.includes('Эта версия в журнале'));assert.equal($('readCheck'),readForm);assert.equal(state.writes.filter(w=>w.row.metadata?.kind==='reading_studio').length,1);const rr=state.writes.find(w=>w.row.metadata?.kind==='reading_studio');assert.equal(rr.row.metadata.score,3);assert.equal(rr.row.metadata.verified,false);assert.equal(rr.row.metadata.reader_id,book.id);assert.equal(rr.row.metadata.vocabulary_notes,'umbrella\nleft it behind');assert.match($('readingRecords').textContent,/Мои слова: umbrella\nleft it behind/);assert.equal(state.writes.filter(w=>w.row.metadata?.kind==='reading_studio').length,1);assert.equal($('statXp').textContent,'430');
  assert.equal($('readRetryMisses').hidden,false);assert.match($('readExplain0').textContent,/Твой ответ:.*Верно:/);
  app.selectWorkspace('skilltree');
  const readingBranch=[...$('view-skilltree').querySelectorAll('nav button')].find(button=>button.textContent==='Чтение');
  readingBranch.click();
  const readingTree=$('readingSkillTree');assert.equal(document.activeElement,readingTree);
  assert.equal(readingTree.querySelectorAll('.grammar-tree-list [data-reading-node]').length,10);
  assert.match(readingTree.querySelector('[data-reading-progress]').textContent,/Последняя проверка: 3\/4/);
  assert.match(readingTree.querySelector('[data-reading-next]').textContent,/The red umbrella/);
  readingTree.querySelector('[data-reading-next]').click();
  assert.equal($('view-reading').hidden,false);assert.equal($('readCheck'),readForm);
  $('readRetryMisses').click();assert.equal($('readCheck').querySelectorAll('input:checked').length,3);assert.equal($('readQ0').querySelector('input:checked'),null);assert.equal($('readingResult').textContent,'');assert.equal($('readExplain0').hidden,true);assert.equal($('readEvidence0').hidden,true);assert.equal($('readEvidenceBody0').textContent,'');assert.equal($('readRetryMisses').hidden,true);assert.ok($('readQ0').contains(document.activeElement));assert.equal($('readingRetell').value,'Lea finds her umbrella at the café.');
  const missedOrder=orderOfChoices();for(let i=0;i<missedOrder.length;i++)assert.notDeepEqual(missedOrder[i],firstReadingOrder[i]);
  readChoice.value='1';readChoice.dispatchEvent(new window.Event('change'));readChoice.value='0';readChoice.dispatchEvent(new window.Event('change'));assert.equal($('readCheck').querySelectorAll('input:checked').length,3);assert.deepEqual(orderOfChoices(),missedOrder);
  document.querySelector('input[name=r0][value="'+book.questions[0][2]+'"]').click();submit($('readCheck'));assert.match($('readingResult').textContent,/4\/4/);assert.equal($('readRetryMisses').hidden,true);assert.equal($('statXp').textContent,'430');
  $('readRetry').click();const retryOrder=orderOfChoices();for(let i=0;i<retryOrder.length;i++)assert.notDeepEqual(retryOrder[i],missedOrder[i]);assert.equal($('readingRetell').value,'Lea finds her umbrella at the café.');assert.equal($('readingResult').textContent,'');assert.equal($('readCheck').querySelectorAll('input:checked').length,0);await $('readCoach').onclick();assert.doesNotMatch($('readPacket').value,/Completed local comprehension check/);
  // A delayed reading insert keeps its original account and passage locked across logout/return.
  readChoice.value='1';readChoice.dispatchEvent(new window.Event('change'));
  const delayedReading='A synthetic reading retelling from the first account.';
  $('readingRetell').value=delayedReading;$('readingRetell').dispatchEvent(new window.Event('input'));
  let releaseReading;state.readingGate=new Promise(resolve=>releaseReading=resolve);
  const oldReadingSave=$('saveReadingStudio'),pendingReading=oldReadingSave.onclick();
  const readMarkerKey=markerFor('reading'),readMarker=localStorage.getItem(readMarkerKey);assert.ok(readMarkerKey&&readMarker);
  assert.equal($('readingRetell').readOnly,true);assert.equal($('readHideSource').disabled,true);
  await app.handleSession(null);
  await app.handleSession({user:{id:'another-mock-user',email:'another@example.invalid'}});
  assert.equal($('readingRetell').value,'');await oldReadingSave.onclick();
  await app.handleSession({user:state.user});assert.equal($('readingRetell').value,delayedReading);
  assert.equal($('saveReadingStudio').disabled,true);assert.equal($('readChoice').disabled,true);assert.equal($('readingRetell').readOnly,true);
  await $('saveReadingStudio').onclick();releaseReading();await pendingReading;state.readingGate=null;
  assert.equal($('saveReadingStudio').disabled,true);assert.match($('saveReadingStudio').textContent,/Эта версия в журнале/);assert.equal($('readingRetell').readOnly,false);
  const delayedRecords=state.writes.filter(w=>w.row.metadata?.kind==='reading_studio'&&w.row.content===delayedReading);
  assert.equal(delayedRecords.length,1);assert.equal(delayedRecords[0].row.user_id,state.user.id);assert.equal(delayedRecords[0].row.metadata.verified,false);assert.equal($('statXp').textContent,'430');
  const beforeReadRecovery=state.writes.length;localStorage.setItem(readMarkerKey,readMarker);
  await app.handleSession(null);await app.handleSession({user:state.user});
  const readRecovery=$('readStudio').querySelector('[data-studio-recovery="false"]');
  assert.equal(readRecovery.closest('.writing-review').hidden,false);
  const priorRead=readRecovery.closest('.writing-review').querySelector('[data-studio-submitted-version]');assert.ok(priorRead.value.includes(delayedReading));assert.equal(priorRead.readOnly,true);
  $('readingRetell').value='Newer reading draft for a later practice.';$('readingRetell').dispatchEvent(new window.Event('input'));
  assert.equal($('saveReadingStudio').disabled,true);assert.ok(priorRead.value.includes(delayedReading));assert.doesNotMatch(priorRead.value,/Newer reading draft/);
  readRecovery.click();assert.equal($('readStudio').querySelector('[data-studio-recovery="false"]').closest('.writing-review').hidden,true);
  assert.equal($('readingRetell').value,'Newer reading draft for a later practice.');assert.equal($('saveReadingStudio').disabled,false);
  assert.equal(state.writes.length,beforeReadRecovery);assert.equal($('statXp').textContent,'430');
  $('readChoice').value='0';$('readChoice').dispatchEvent(new window.Event('change'));
  // External XP is read-only journal evidence, scoped to the current account.
  const importBefore=state.writes.length;
  (state.tables.rpg_learning_records??=[]).push(
   {id:90001,user_id:state.user.id,record_type:'grammar',title:'Imported mock practice',content:'Synthetic',created_at:new Date().toISOString(),metadata:{import_key:'chat:mock-external-1',external_source:'ChatGPT',external_xp:25,outcome:'completed'}},
   {id:90002,user_id:'another-mock-user',record_type:'grammar',title:'Other account practice',content:'Synthetic',created_at:new Date().toISOString(),metadata:{import_key:'notion:mock-external-2',external_source:'Notion',external_xp:50,outcome:'completed'}});
  await app.loadLearningHub();app.selectWorkspace('journal');
  assert.match($('journalExternalStudy').textContent,/Imported mock practice/);
  assert.match($('journalExternalStudy').textContent,/25 XP/);
  assert.doesNotMatch($('journalExternalStudy').textContent,/Other account practice/);
  const ledgerSource=$('journalExternalStudy').querySelector('select[aria-label="Источник начисления"]');ledgerSource.value='Notion';ledgerSource.dispatchEvent(new window.Event('change'));
  assert.match($('journalExternalStudy').textContent,/Нет начислений с выбранными фильтрами/);assert.match($('journalExternalStudy').textContent,/25 XP/);
  await app.loadLearningHub();assert.equal($('journalExternalStudy').querySelector('select[aria-label="Источник начисления"]').value,'Notion');
  const currentLedgerSource=$('journalExternalStudy').querySelector('select[aria-label="Источник начисления"]');currentLedgerSource.value='all';currentLedgerSource.dispatchEvent(new window.Event('change'));assert.match($('journalExternalStudy').textContent,/Imported mock practice/);
  assert.equal(state.writes.length,importBefore);assert.equal($('statXp').textContent,'430');
  // The actual studios retain drafts in account-local memory when writes are blocked.
  const realSetItem=window.Storage.prototype.setItem;
  window.Storage.prototype.setItem=function(key,value){if(/^rpg-(dictation|reading|speaking)-/.test(key))throw Error('test blocked studio storage');return realSetItem.call(this,key,value);};
  const switchOption=(id,value)=>{const a=$(id);a.value=value;a.dispatchEvent(new window.Event('change'));};
  const liveWriteCount=state.writes.length;
  app.selectWorkspace('listening');const fallbackDict=$('listenChoice').value; $('dictationText').value='Temporary listening draft';$('dictationText').dispatchEvent(new window.Event('input'));assert.match($('dictationLocal').textContent,/до выхода из аккаунта/);
  switchOption('listenChoice',fallbackDict==='0'?'1':'0');switchOption('listenChoice',fallbackDict);assert.equal($('dictationText').value,'Temporary listening draft');assert.match($('listenChoice').selectedOptions[0].textContent,/Черновик/);
  app.selectWorkspace('reading');const fallbackRead=$('readChoice').value; $('readingRetell').value='Temporary reading draft';$('readingRetell').dispatchEvent(new window.Event('input'));$('readCheck').querySelector('input').click();assert.match($('readLocal').textContent,/до выхода из аккаунта/);
  switchOption('readChoice',fallbackRead==='0'?'1':'0');switchOption('readChoice',fallbackRead);assert.equal($('readingRetell').value,'Temporary reading draft');assert.equal($('readCheck').querySelectorAll('input:checked').length,1);
  app.selectWorkspace('speaking');const fallbackSpeak=$('speakingChoice').value; $('speakingNotes').value='Temporary speaking draft';$('speakingNotes').dispatchEvent(new window.Event('input'));$('speakNext').click();const fallbackPrompt=$('speakingPrompt').textContent;assert.match($('speakLocal').textContent,/до выхода из аккаунта/);
  switchOption('speakingChoice',fallbackSpeak==='0'?'1':'0');switchOption('speakingChoice',fallbackSpeak);assert.equal($('speakingNotes').value,'Temporary speaking draft');assert.equal($('speakingPrompt').textContent,fallbackPrompt);
  assert.equal(state.writes.length,liveWriteCount);assert.equal($('statXp').textContent,'430');
  // Private form drafts must not leak to a different signed-in user.
  form.elements.activity.value='Private draft';cedFields()[0].value='A private proofreading draft';cedFields()[0].dispatchEvent(new window.Event('input'));await app.handleSession(null);window.Storage.prototype.setItem=realSetItem;assert.ok(cedFields().every(field=>!field.value));assert.equal(cedq('choice').value,'station-message');assert.equal(cedq('feedback').textContent,'');assert.equal(form.elements.activity.value,'');assert.equal($('app').hidden,true);assert.equal($('readingRetell'),null);assert.equal($('readPacket'),null);assert.ok(!$('sessionRecords').textContent.includes('Test grammar'));assert.ok(!$('allRecords').textContent.includes('Test weekly review'));assert.doesNotMatch($('journalExternalStudy').textContent,/Imported mock practice/);assert.equal($('vocabEngineSearch').value,'');assert.equal($('vocabDeck').disabled,true);await app.handleSession({user:state.user});assert.equal(cedFields()[0].value,'A private proofreading draft');assert.equal($('readingRetell').value,'Lea finds her umbrella at the café.');assert.equal($('readingResult').textContent,'');assert.equal($('dictationText').value,attempt);assert.equal($('speakingNotes').value,'A synthetic speaking practice note.');
  app.selectWorkspace('exams');
  const assessment=$('productionAssessment'),assessmentField=key=>assessment.querySelector('[data-pa-'+key+']');
  assert.equal(assessmentField('choice').options.length,6);
  assessmentField('text').value='Synthetic writing assessment response.';
  assessmentField('text').dispatchEvent(new window.Event('input'));
  assessmentField('save').click();
  await waitFor(()=>assessmentField('save').textContent.includes('Эта версия в журнале'));
  assert.equal(state.writes.filter(write=>write.row.metadata?.kind==='writing_assessment').length,1);
  const mock=$('mockAssessment');
  assert.match(mock.textContent,/1 из 5/);
  assert.match(mock.textContent,/Работа сохранена/);
  assessmentField('history').click();assert.equal($('view-writing').hidden,false);
  assert.match($('writingHistory').textContent,/Synthetic writing assessment response/);
  assert.equal($('statXp').textContent,'430');
  app.selectWorkspace('exams');
  const mockBand=mock.querySelector('[data-mock-band]');
  mockBand.value='B2';mockBand.dispatchEvent(new window.Event('change'));
  assert.match(mock.textContent,/0 из 5/);
  mock.querySelector('[data-mock-step="speaking"]').click();
  assert.equal(assessmentField('choice').value,'speaking-repair-policy');
  // The full journal remains browsable beyond the old 40/20-row caps.
  const historyWrites=state.writes.length,recordRows=state.tables.rpg_learning_records,sessionRows=state.tables.rpg_study_sessions;
  const stamp='2026-12-01T10:00:00Z';
  for(let i=0;i<65;i++)recordRows.push({id:99000+i,user_id:state.user.id,record_type:i===64?'mistake':'grammar',title:'Archived lesson '+i,content:i===64?'Unusual <archive> phrase':'Synthetic lesson',correction:i===64?'Specific correction':'',created_at:stamp});
  for(let i=0;i<45;i++)sessionRows.push({id:99000+i,user_id:state.user.id,skill:'grammar',activity:'Archived session '+i,minutes:0,created_at:stamp});
  recordRows.push({id:99990,user_id:'journal-other',record_type:'mistake',title:'Other private archive',content:'Unusual <archive> phrase',created_at:stamp});
  await app.loadLearningHub();app.selectWorkspace('journal');
  const recordsTotal=recordRows.filter(r=>r.user_id===state.user.id).length,sessionsTotal=sessionRows.filter(r=>r.user_id===state.user.id).length;
  assert.equal($('allRecords').querySelectorAll('article').length,40);assert.equal($('sessionRecords').querySelectorAll('article').length,20);
  assert.match($('journalHistoryCount').textContent,new RegExp('40 из '+recordsTotal));
  while(!$('journalHistoryMore').hidden)$('journalHistoryMore').click();
  assert.equal($('allRecords').querySelectorAll('article').length,recordsTotal);
  assert.match($('allRecords').textContent,/Archived lesson 64/);assert.doesNotMatch($('allRecords').textContent,/Other private archive/);
  while(!$('sessionHistoryMore').hidden)$('sessionHistoryMore').click();
  assert.equal($('sessionRecords').querySelectorAll('article').length,sessionsTotal);assert.match($('sessionRecords').textContent,/Archived session 44/);
  const search=$('journalHistorySearch'),filter=$('journalHistoryFilter');search.value='UNUSUAL correction';search.dispatchEvent(new window.Event('input'));
  assert.equal($('allRecords').querySelectorAll('article').length,1);assert.match($('allRecords').textContent,/Unusual <archive> phrase/);assert.equal($('allRecords').querySelector('archive'),null);
  filter.value='grammar';filter.dispatchEvent(new window.Event('change'));assert.match($('allRecords').textContent,/ничего не найдено/);
  filter.value='mistake';filter.dispatchEvent(new window.Event('change'));assert.equal($('allRecords').querySelectorAll('article').length,1);
  await app.loadLearningHub();assert.equal(search.value,'UNUSUAL correction');assert.equal(filter.value,'mistake');assert.equal($('allRecords').querySelectorAll('article').length,1);
  await app.handleSession({user:{id:'journal-other',email:'other@example.invalid'}});assert.equal(search.value,'');assert.equal(filter.value,'');assert.doesNotMatch($('allRecords').textContent,/Archived lesson/);assert.match($('allRecords').textContent,/Other private archive/);
  await app.handleSession({user:state.user});assert.equal(search.value,'');assert.equal(filter.value,'');assert.equal($('allRecords').querySelectorAll('article').length,40);assert.equal($('sessionRecords').querySelectorAll('article').length,20);
  search.value='archived lesson';search.dispatchEvent(new window.Event('input'));assert.equal($('journalHistoryReset').disabled,false);$('journalHistoryReset').click();assert.equal(search.value,'');assert.equal(document.activeElement,search);
  assert.equal(state.writes.length,historyWrites);assert.equal($('statXp').textContent,'430');
  // The actual Exams entry point preserves a completed draft when the history write fails.
  app.selectWorkspace('exams');const rFind=k=>receptive.querySelector('[data-rt-'+k+']');
  const rHistoryKey=receptiveDraftKey.slice(0,-6),rSetItem=window.Storage.prototype.setItem;
  try{
   receptive.querySelector('[data-rt-start="reading"]').click();
   const fill=()=>receptive.querySelectorAll('fieldset').forEach(field=>field.querySelector('input[value="0"]').click());
   fill();rFind('next').click();fill();
   window.Storage.prototype.setItem=function(key,value){if(key===rHistoryKey)throw Error('test history failure');return rSetItem.call(this,key,value);};
   rFind('next').click();assert.match(rFind('result').textContent,/8\/8/);
   assert.ok(rFind('retry-save'));assert.ok(JSON.parse(localStorage.getItem(receptiveDraftKey)).answers.flat().every(x=>x===0));
  }finally{window.Storage.prototype.setItem=rSetItem;}
  rFind('retry-save').click();assert.equal(rFind('retry-save'),null);
  assert.equal(JSON.parse(localStorage.getItem(receptiveDraftKey)),null);assert.equal(JSON.parse(localStorage.getItem(rHistoryKey)).length,1);
  assert.equal(state.writes.length,historyWrites);assert.equal($('statXp').textContent,'430');
  // Diagnostics also expose a recoverable failed result through the real Exams page.
  const pKey='english-rpg:diagnostic:grammar:v1:'+state.user.id,pDraft='english-rpg:placement:draft:v1:'+state.user.id;
  try{
   placement.querySelector('[data-placement-start="grammar"]').click();
   for(let i=0;i<11;i++){placement.querySelector('input[value="0"]').click();placementField('next').click();}
   placement.querySelector('input[value="0"]').click();
   window.Storage.prototype.setItem=function(key,value){if(key===pKey)throw Error('test placement failure');return rSetItem.call(this,key,value);};
   placementField('next').click();assert.ok(placementField('retry-save'));assert.equal(placementField('start'),null);
   assert.ok(JSON.parse(localStorage.getItem(pDraft)).answers.every(x=>x===0));
  }finally{window.Storage.prototype.setItem=rSetItem;}
  placementField('retry-save').click();assert.equal(placementField('retry-save'),null);
  assert.equal(JSON.parse(localStorage.getItem(pDraft)),null);assert.equal(JSON.parse(localStorage.getItem(pKey)).length,1);
  assert.equal(state.writes.length,historyWrites);assert.equal($('statXp').textContent,'430');
  // Simulate a reload after an exam RPC committed but its acknowledgement was lost.
  const sourceRows=state.tables.rpg_exam_attempts.filter(row=>row.exam_id===lessonId);
  const marker={lessonId,at:Date.now(),answers:state.examSubmissions[2].answers,baseline:sourceRows.map(row=>String(row.id))};
  localStorage.setItem(examPendingKey,JSON.stringify(marker));localStorage.setItem('rpg-last-lesson:'+state.user.id,lessonId);
  state.tables.rpg_exam_attempts.push({id:900001,user_id:state.user.id,exam_id:lessonId,created_at:new Date().toISOString(),score:0,total:marker.answers.length,passed:false,reward:0});
  await app.handleSession(null);await app.handleSession({user:state.user});
  app.selectWorkspace('academy');assert.equal($('academyExam').dataset.lesson,lessonId);assert.equal($('submitExam').disabled,true);
  $('examRecoveryRefresh').click();await waitFor(()=>$('examRecoveryResolve'));
  assert.match($('examRecoveryResolve').textContent,/Принять результат/);assert.match($('examFeedback').textContent,/новые попытки: 1/);
  $('examRecoveryResolve').click();assert.equal(localStorage.getItem(examPendingKey),null);assert.equal($('submitExam').disabled,true);
  assert.equal(state.examSubmissions.length,3);assert.equal($('statXp').textContent,'430');
  // A known successful RPC cannot be retried if local marker cleanup and the history read fail.
  $('newExamAttempt').click();fillExam();
  const oldRemove=window.Storage.prototype.removeItem,oldSet=window.Storage.prototype.setItem;
  try{
   window.Storage.prototype.removeItem=function(key){if(key===examPendingKey)throw Error('test marker clear failed');return oldRemove.call(this,key);};
   window.Storage.prototype.setItem=function(key,value){if(key===examPendingKey&&value==='null')throw Error('test fallback clear failed');return oldSet.call(this,key,value);};
   state.failNextRead='rpg_exam_attempts';submitExamForm();
   await waitFor(()=>$('examRecoveryRefresh')&&JSON.parse(localStorage.getItem(examPendingKey))?.confirmed===true);
   assert.match($('examFeedback').textContent,/Сервер подтвердил попытку/);assert.equal($('submitExam').disabled,true);
   const recorded=state.tables.rpg_exam_attempts.at(-1);state.tables.rpg_exam_attempts.pop();
   $('examRecoveryRefresh').click();await waitFor(()=>$('examFeedback').textContent.includes('ещё не видна в истории'));
   assert.equal($('examRecoveryResolve'),null);submitExamForm();assert.equal(state.examSubmissions.length,4);
   state.tables.rpg_exam_attempts.push(recorded);
  }finally{window.Storage.prototype.removeItem=oldRemove;window.Storage.prototype.setItem=oldSet;}
  $('examRecoveryRefresh').click();await waitFor(()=>$('examRecoveryResolve'));
  $('examRecoveryResolve').click();assert.equal(localStorage.getItem(examPendingKey),null);
  assert.equal(state.examSubmissions.length,4);assert.equal($('statXp').textContent,'430');
  // The actual Exam Center exposes the B1 route without reusing A2 or B2 evidence.
  app.selectWorkspace('exams');mockBand.value='B1';mockBand.dispatchEvent(new window.Event('change'));
  assert.match(mock.textContent,/0 из 5/);
  if(rFind('menu'))rFind('menu').click();
  mock.querySelector('[data-mock-step="reading"]').click();const b1Start=receptive.querySelector('[data-rt-start="reading-b1"]');assert.equal(document.activeElement,b1Start);
  b1Start.click();assert.match(rFind('title').textContent,/B1/);
  for(let phase=0;phase<2;phase++){receptive.querySelectorAll('fieldset').forEach(field=>field.querySelector('input[value="0"]').click());rFind('next').click();}
  assert.match(rFind('result').textContent,/8\/8/);assert.match(mock.textContent,/1 из 5/);
  mock.querySelector('[data-mock-step="writing"]').click();assert.equal(assessmentField('choice').value,'writing-shift-confirmation');
  mock.querySelector('[data-mock-step="speaking"]').click();assert.equal(assessmentField('choice').value,'speaking-weekend-route');
  assert.equal(state.writes.length,historyWrites);assert.equal($('statXp').textContent,'430');
  // Authentication controls guard double requests and retain a usable UI after network/provider failures.
  {
  state.logoutError={message:'mock failure'};$('logout').click();
  await waitFor(()=>$('logoutMsg').textContent.includes('Не удалось подтвердить'));
  assert.equal($('app').hidden,false);assert.equal($('logout').disabled,false);
  state.logoutError=null;state.logoutReject=true;$('logout').click();
  await waitFor(()=>$('logoutMsg').textContent.includes('Выход не подтверждён'));
  assert.equal($('app').hidden,false);
  state.logoutReject=false;let finishLogout;state.logoutGate=new Promise(resolve=>{finishLogout=resolve;});
  $('logout').click();assert.equal($('logout').disabled,true);
  $('logout').dispatchEvent(new window.Event('click'));assert.equal(state.logoutCalls,3);
  finishLogout();await waitFor(()=>$('auth').hidden===false&&$('app').hidden===true);
  assert.equal($('logoutMsg').hidden,true);assert.equal(state.writes.length,historyWrites);
  const form=$('loginForm'),submit=form.querySelector('[type="submit"]'),sendLink=()=>form.dispatchEvent(new window.Event('submit',{cancelable:true}));
  $('email').value='mock@example.invalid';state.linkReject=true;sendLink();
  await waitFor(()=>$('authMsg').textContent.includes('Отправка не подтверждена'));
  assert.equal(submit.disabled,false);assert.equal($('email').readOnly,false);
  state.linkReject=false;state.linkError={message:'test offline'};sendLink();
  await waitFor(()=>$('authMsg').textContent.includes('Не удалось отправить'));
  assert.equal(submit.disabled,false);
  state.linkError=null;let finishLink;state.linkGate=new Promise(resolve=>{finishLink=resolve;});
  sendLink();assert.equal(submit.disabled,true);assert.equal($('email').readOnly,true);
  sendLink();assert.equal(state.linkCalls.length,3);assert.equal(state.linkCalls.at(-1).email,'mock@example.invalid');
  finishLink();await waitFor(()=>$('authMsg').textContent.includes('Ссылка отправлена'));
  assert.equal(submit.disabled,false);assert.equal($('email').readOnly,false);assert.equal(state.writes.length,historyWrites);
  // A new sign-in event wins over a stale in-flight session lookup.
  state.sessionReject=true;state.linkGate=null;
  await app.handleSession(null);
  // Retry is normally shown only after a failed lookup; exercise the actual button again.
  $('retryAuth').click();await waitFor(()=>$('retryAuth').hidden===false);
  state.sessionReject=false;state.sessionResult={data:{session:null},error:null};let finishCheck;
  state.sessionGate=new Promise(resolve=>{finishCheck=resolve;});$('retryAuth').click();
  state.authCallback('SIGNED_IN',{user:state.user});await waitFor(()=>$('app').hidden===false);
  finishCheck();await waitFor(()=>submit.disabled===false);assert.equal($('auth').hidden,true);assert.equal($('app').hidden,false);
  assert.equal(state.writes.length,historyWrites);
  }

 }finally{dom.window.close();delete globalThis.__rpgTestClient;await rm(tmp,{recursive:true,force:true});}
});
