import {productionAssessmentTasks} from './production-assessment-tasks.js';
import {createStudioDraftStore} from './studio-draft-store.js?v=15.0.1';
import {countWritingWords} from './writing-workshop.js?v=15.5.39';

export function mountProductionAssessment(host,{escape,storage,saveRecord,goHistory}){
 const tasks=new Map(productionAssessmentTasks.map(task=>[task.id,task]));
 let owner=null,store,task=productionAssessmentTasks[0],draft={text:'',saved:''};
 // Save operations belong to the exact account/task, not the current screen.
 const pending=new Map();
 let refresh=null;
 const isBusy=()=>owner!==null&&pending.has(draftKey());
 host.innerHTML='<div class="card"><h2>Письмо и устная речь</h2><p class="muted">Выполни задание самостоятельно и сохрани работу для разбора. Критерии помогут обсудить результат с преподавателем.</p>'
  +'<label>Задание <select data-pa-choice>'+productionAssessmentTasks.map(task=>
   '<option value="'+task.id+'">'+(task.skill==='writing'?'Письмо':'Устная речь')+' · '+task.band+' · '+escape(task.title)+'</option>').join('')
  +'</select></label><div data-pa-work></div></div>';
 const find=key=>host.querySelector('[data-pa-'+key+']');
 const choice=find('choice'),work=find('work');
 const draftKey=()=> 'english-rpg:assessment:v1:'+owner+':'+task.id;
 function load(){
  const active=pending.get(draftKey());
  if(active)return {...active};
  try{
   const value=JSON.parse(store.getItem(draftKey())||'null');
   return {text:typeof value?.text==='string'?value.text.slice(0,12000):'',saved:typeof value?.saved==='string'?value.saved.slice(0,12000):''};
  }catch{return {text:'',saved:''};}
 }
 function render(){
  choice.disabled=!owner||isBusy();
  if(!owner){refresh=null;work.replaceChildren();return;}
  work.innerHTML='<h3>'+escape(task.title)+'</h3><p class="muted">'+escape(task.conditions)+'</p><p>'+escape(task.prompt)+'</p>'
   +'<details><summary>Критерии разбора</summary><ul>'+task.criteria.map(item=>'<li>'+escape(item)+'</li>').join('')+'</ul></details>'
   +(task.skill==='speaking'?'<p class="muted">Ответь вслух. Здесь сохраняются только твои письменные заметки. Произношение и беглость можно обсудить с человеком, который слышал ответ.</p>':'')
   +'<label class="studio-label">'+(task.skill==='writing'?'Твоя письменная работа':'Заметки после устного ответа')
   +'<textarea class="academy-note" data-pa-text maxlength="12000"></textarea></label><p class="muted" data-pa-draft></p>'
   +'<div class="row"><button type="button" data-pa-save>Сохранить для разбора</button><button type="button" data-pa-history>Открыть историю</button></div>'
   +'<p class="muted" data-pa-status role="status"></p>';
  const text=find('text'),save=find('save'),status=find('status'),notice=find('draft'),key=draftKey();
  text.value=draft.text;
  function update(){
   const saved=draft.saved&&draft.saved===draft.text.trim(),busy=isBusy();
   choice.disabled=busy;text.readOnly=busy;save.disabled=busy||!draft.text.trim()||saved;
   save.textContent=saved?'✓ Эта версия в журнале':'Сохранить для разбора';
   const length=task.skill==='writing'?countWritingWords(draft.text)+' слов · ':'';
   notice.textContent=length+(store.persisted(draftKey())?'Черновик хранится в этом браузере для этого аккаунта.':'Хранилище недоступно. Черновик виден до выхода из аккаунта или перезагрузки.');
  }
  text.oninput=()=>{
   if(isBusy()||!text.isConnected)return;
   draft.text=text.value;status.textContent='';store.setItem(draftKey(),JSON.stringify(draft));update();
  };
  refresh=update;
  if(isBusy())status.textContent='Сохраняю…';
  save.onclick=async()=>{
   if(save.disabled||!save.isConnected||pending.has(key))return;
   const item=task,value=draft.text.trim(),operationStore=store;
   const feedback={textContent:''};
   const isCurrent=()=>owner!==null&&draftKey()===key;
   pending.set(key,{text:draft.text,saved:draft.saved});update();status.textContent='Сохраняю…';
   let saved=false;
   try{
    saved=await saveRecord(item.skill==='writing'?'grammar':'speaking',item.title,value,{
     kind:item.skill+'_assessment',task_id:item.id,band:item.band,review:'pending',verified:false
    },feedback);
    if(saved){
     if(isCurrent()){
      // The same task may have been remounted after switching accounts.
      draft.saved=value;store.setItem(key,JSON.stringify(draft));
     }else{
      // The original journal insert succeeded even after navigation. Acknowledge
      // it on the original key, without touching or exposing the next account.
      let latest=null;
      try{latest=JSON.parse(operationStore.getItem(key)||'null');}catch{}
      operationStore.setItem(key,JSON.stringify({
       text:typeof latest?.text==='string'?latest.text.slice(0,12000):value,saved:value
      }));
     }
    }
   }catch{}
   finally{
    pending.delete(key);
    if(isCurrent()){
     find('status').textContent=saved?(feedback.textContent||'✓ Сохранено в учебном журнале. XP не начислены.')
      :(feedback.textContent||'Не удалось сохранить. Черновик остался в форме.');
     refresh?.();
    }
   }
  };
  find('history').onclick=()=>goHistory(task.skill);
  update();
 }
 function openTask(id){
  if(!owner||isBusy()||!tasks.has(id))return false;
  if(task.id!==id){choice.value=id;task=tasks.get(id);draft=load();render();}
  return true;
 }
 choice.onchange=()=>{if(!openTask(choice.value))choice.value=task.id;};
 return {
  openTask,
  setAccount(id){
   if(owner===id)return;
   owner=id;task=productionAssessmentTasks[0];choice.value=task.id;
   store=createStudioDraftStore(storage);draft=owner?load():{text:'',saved:''};render();
  }
 };
}
