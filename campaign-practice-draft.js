// Preserve the existing draft key, and remember the latest acknowledged journal version.
// No XP or mastery change occurs here.
export function createCampaignPracticeDrafts({storage,getUser,saveRecord,canRecover=()=>true}){
 const states=new Map();let binding=null;
 const key=(uid,lesson)=>'english-rpg-draft:'+uid+':'+lesson.id;
 const savedKey=id=>id+':last-saved';
 const pendingKey=id=>id+':pending';
 function strictPending(id){const raw=storage.getItem(pendingKey(id));if(raw===null||raw==='null')return '';const value=JSON.parse(raw);if(typeof value?.value!=='string'||value.value.length<15)throw Error('Invalid practice marker');return value.value;}
 function readPending(id){try{return strictPending(id);}catch{return '';}}
 function storePending(id,state,value){
  try{const previous=strictPending(id);if(value?!!previous:previous!==state.pending)throw Error('Conflicting practice marker');storage.setItem(pendingKey(id),value?JSON.stringify({value}):'null');if(strictPending(id)!==value)throw Error('Marker not persisted');state.pendingStorageOK=true;state.pending=value;return true;}
  catch{state.pendingStorageOK=false;return false;}
 }
 function read(id){
  if(states.has(id))return states.get(id);
  let draft=null,saved='',storageOK=true;
  try{draft=storage.getItem(id);saved=storage.getItem(savedKey(id))||'';}catch{storageOK=false;}
  const pending=readPending(id);
  if(draft===null)draft=pending||'';
  const state={draft,saved,pending,busy:false,draftStorageOK:storageOK,savedStorageOK:storageOK,pendingStorageOK:storageOK,message:''};states.set(id,state);return state;
 }
 function persist(id,state,field){
  try{storage.setItem(field==='saved'?savedKey(id):id,state[field]);state[field+'StorageOK']=true;}
  catch{state[field+'StorageOK']=false;}
  return state[field+'StorageOK'];
 }
 function refresh(state){
  const b=binding;if(!b||b.state!==state||!b.text.isConnected||getUser()?.id!==b.uid)return;
  const value=state.draft.trim(),same=!!value&&value===state.saved,uncertain=!state.busy&&!!state.pending;
  b.recovery.hidden=!uncertain;b.previous.textContent=uncertain?state.pending:'';
  b.count.textContent=(value.match(/\S+/g)||[]).length+' слов';
  b.button.disabled=state.busy||uncertain||value.length<15||same;
  b.button.textContent=state.busy?'Сохраняю…':uncertain?'Проверь журнал перед отправкой':same?'✓ Эта версия в журнале':'Сохранить работу';
  b.status.textContent=state.busy?'Сохранение в учебный журнал…':state.message||(same?'Эта версия уже сохранена. Можно продолжить редактирование.':'');
  b.storageStatus.textContent=state.draftStorageOK&&state.savedStorageOK&&state.pendingStorageOK?'Черновик хранится для этого аккаунта в этом браузере.':'Локальное сохранение недоступно. Скопируй текст перед уходом.';
 }
 function mount(lesson,{text,count,button,status,storageStatus}){
  const uid=getUser()?.id;if(!uid){binding=null;return;}
  const id=key(uid,lesson),state=read(id);
  const doc=text.ownerDocument,recovery=doc.createElement('div');recovery.className='writing-review';recovery.hidden=true;
  const hint=doc.createElement('p');hint.className='rpg-note';hint.textContent='Предыдущая отправка могла завершиться до перезагрузки. Дождись синхронизации и проверь именно эту версию в учебном журнале.';
  const details=doc.createElement('details'),label=doc.createElement('summary'),previous=doc.createElement('p');label.textContent='Показать отправленный ранее текст';previous.style.whiteSpace='pre-wrap';details.append(label,previous);
  const controls=doc.createElement('div');controls.className='academy-toolbar';
  const yes=doc.createElement('button'),no=doc.createElement('button');
  for(const [control,confirmed,label] of [[yes,true,'Запись есть в журнале'],[no,false,'Проверил: записи нет']]){
   control.type='button';control.textContent=label;control.dataset.practiceRecovery=String(confirmed);controls.append(control);
   control.onclick=()=>{
    if(!current()||state.busy||!state.pending)return;
    if(!canRecover()){state.message='Сначала обнови облачный журнал через «Повторить загрузку». Черновик остался.';refresh(state);return;}
    try{if(strictPending(id)!==state.pending)throw Error('Changed marker');}catch{state.message='Не удалось подтвердить отметку отправки. Проверь хранилище и журнал.';refresh(state);return;}
    // Save the confirmed earlier version, never overwrite a later draft.
    if(confirmed)state.saved=state.pending;
    if(!persist(id,state,'draft')||(confirmed&&!persist(id,state,'saved'))||!storePending(id,state,'')){
     state.message='Не удалось сохранить решение на устройстве. Проверь журнал снова после восстановления хранилища.';refresh(state);return;
    }
    state.message=confirmed?'✓ Предыдущая версия отмечена как сохранённая.':'Можно повторить отправку вручную.';refresh(state);
   };
  }
  recovery.append(hint,details,controls);status.before(recovery);
  const b={uid,state,text,count,button,status,storageStatus,recovery,previous};binding=b;
  text.value=state.draft;
  const current=()=>binding===b&&text.isConnected&&getUser()?.id===uid;
  text.oninput=()=>{if(!current())return;state.draft=text.value;state.message='';persist(id,state,'draft');refresh(state);};
  button.onclick=async()=>{
   if(!current()||state.busy)return;
   // A previous controller or a different tab may have left an unresolved marker.
   try{state.pending=state.pending||strictPending(id);}catch{state.pendingStorageOK=false;state.message='Не удалось проверить отметку отправки. Текст не отправлен. Восстанови хранилище.';refresh(state);return;}
   if(state.pending){refresh(state);return;}
   const value=state.draft.trim();
   if(value.length<15||value===state.saved)return;
   state.busy=true;state.message='';
   // Write marker before the request. A closed/reloaded page cannot know whether the insert landed.
   persist(id,state,'draft');if(!storePending(id,state,value)){state.busy=false;state.message='Не удалось сохранить отметку отправки. Текст не отправлен. Скопируй черновик и восстанови хранилище.';refresh(state);return;}refresh(state);
   const skill=lesson.skill.includes('Listening')?'listening':lesson.skill.includes('Speaking')?'speaking':lesson.skill.includes('Reading')?'reading':'grammar';
   // An account or lesson change does not erase the submitted version or a newer draft.
   // The detached status is owned by this request, not the next editor.
   const feedback={textContent:''};
   try{
    const ok=await saveRecord(skill,'Campaign practice · '+lesson.title,value,{kind:'campaign_practice',lesson_id:lesson.id,review:'pending',verified:false},feedback);
    if(ok){
     state.saved=value;
     if(persist(id,state,'saved')&&state.draftStorageOK)storePending(id,state,'');
     state.message=state.draft.trim()===value?'✓ Работа сохранена. Ожидает проверки преподавателем; XP не начислены.':'✓ Предыдущая версия сохранена. Новый черновик остался и ещё не отправлен.';
    }else if(feedback.uncertain===true){state.message=feedback.textContent||'Отправка не подтверждена. Проверь облачный журнал.';}else {storePending(id,state,'');state.message=(feedback.textContent||'Не удалось сохранить.')+' Черновик остался. Можно повторить.';}
   }catch{state.message='Ответ от журнала не получен. Черновик остался; проверь журнал перед повторной отправкой.';}
   finally{state.busy=false;refresh(state);}
  };
  refresh(state);
 }
 return {mount};
}
