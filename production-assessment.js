import {productionAssessmentTasks} from './production-assessment-tasks.js?v=15.5.117';
import {createStudioDraftStore,createStudioSubmissionTracker} from './studio-draft-store.js?v=15.5.128';
import {countWritingWords} from './writing-workshop.js?v=15.5.39';

export function mountProductionAssessment(host,{escape,storage,saveRecord,goHistory}){
 const tasks=new Map(productionAssessmentTasks.map(task=>[task.id,task]));
 let owner=null,store,task=productionAssessmentTasks[0],draft={text:'',lastSaved:''};
 // Save operations belong to the exact account/task, not the current screen.
 const submissions=createStudioSubmissionTracker(storage);
 let refresh=null;
 const isBusy=()=>owner!==null&&submissions.pending(draftKey());
 host.innerHTML='<div class="card"><h2>Письмо и устная речь</h2><p class="muted">Выполни задание самостоятельно и сохрани работу для разбора. Критерии помогут обсудить результат с преподавателем.</p>'
  +'<label>Задание <select data-pa-choice>'+productionAssessmentTasks.map(task=>
   '<option value="'+task.id+'">'+(task.skill==='writing'?'Письмо':'Устная речь')+' · '+task.band+' · '+escape(task.title)+'</option>').join('')
  +'</select></label><div data-pa-work></div></div>';
 const find=key=>host.querySelector('[data-pa-'+key+']');
 const choice=find('choice'),work=find('work');
 const draftKey=()=> 'english-rpg:assessment:v1:'+owner+':'+task.id;
 // Accept existing drafts written by earlier releases without changing their keys.
 function normalize(value){
  const saved=typeof value?.lastSaved==='string'?value.lastSaved:value?.saved;
  return {text:typeof value?.text==='string'?value.text.slice(0,12000):'',lastSaved:typeof saved==='string'?saved.slice(0,12000):''};
 }
 function load(){
  try{return normalize(submissions.restore(draftKey())??JSON.parse(store.getItem(draftKey())||'null'));}
  catch{return normalize(null);}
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
   +'<div class="writing-review" data-pa-recovery hidden><p class="rpg-note" role="status">Предыдущая отправка могла завершиться до перезагрузки. Открой историю и дождись синхронизации, затем проверь предыдущую версию.</p><div class="row"><button type="button" data-pa-present>Запись есть в журнале</button><button type="button" data-pa-absent>Проверил: записи нет</button></div></div>'
   +'<p class="muted" data-pa-status role="status"></p>';
  const text=find('text'),save=find('save'),status=find('status'),notice=find('draft'),key=draftKey();
  text.value=draft.text;
  function update(){
   const saved=draft.lastSaved&&draft.lastSaved===draft.text.trim(),busy=isBusy(),uncertain=submissions.uncertain(key);
   choice.disabled=busy;text.readOnly=busy;save.disabled=busy||uncertain||!draft.text.trim()||saved;find('recovery').hidden=!uncertain;
   save.textContent=saved?'✓ Эта версия в журнале':'Сохранить для разбора';
   const length=task.skill==='writing'?countWritingWords(draft.text)+' слов · ':'';
   notice.textContent=length+(uncertain?'Отправка ожидает проверки истории. Черновик можно редактировать.':store.persisted(draftKey())?'Черновик хранится в этом браузере для этого аккаунта.':'Хранилище недоступно. Черновик виден до выхода из аккаунта или перезагрузки.');
  }
  text.oninput=()=>{
   if(isBusy()||!text.isConnected)return;
   draft.text=text.value;status.textContent='';submissions.clearSettled(key);store.setItem(draftKey(),JSON.stringify(draft));update();
  };
  refresh=update;
  if(isBusy())status.textContent='Сохраняю…';
  const isCurrent=()=>owner!==null&&draftKey()===key;
  function showRecovery(confirmed){
   if(!isCurrent()||!text.isConnected||!submissions.uncertain(key))return;
   const result=submissions.resolve(key,draft,confirmed);
   if(!result){status.textContent='Не удалось сохранить решение на устройстве. Проверь историю после восстановления хранилища.';return;}
   draft=normalize(result.state);store.setItem(key,JSON.stringify(draft));text.value=draft.text;update();
   status.textContent=confirmed?'✓ Предыдущая версия отмечена как сохранённая.':'Можно повторить отправку вручную.';
  }
  find('present').onclick=()=>showRecovery(true);find('absent').onclick=()=>showRecovery(false);
  save.onclick=async()=>{
   if(save.disabled||!save.isConnected||!isCurrent()||submissions.pending(key))return;
   const item=task,value=draft.text.trim(),op=submissions.start(key,draft,value);
   if(!op){update();status.textContent='Работа не отправлена: не удалось проверить или сохранить защиту от повторной отправки. Черновик остался в форме. Восстанови доступ к хранилищу и повтори.';return;}
   update();status.textContent='Сохраняю…';const feedback={textContent:''};
   let saved=false;
   try{
    saved=await saveRecord(item.skill==='writing'?'grammar':'speaking',item.title,value,{
     kind:item.skill+'_assessment',task_id:item.id,band:item.band,review:'pending',verified:false
    },feedback);
   }catch{}
   finally{
    const outcome=submissions.finish(op,saved,feedback.uncertain===true);
    if(outcome&&isCurrent()){
     draft=normalize(outcome.state);store.setItem(key,JSON.stringify(draft));find('text').value=draft.text;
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
   store=createStudioDraftStore(storage);draft=owner?load():{text:'',lastSaved:''};render();
  }
 };
}
