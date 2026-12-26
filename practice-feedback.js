export function parsePracticeFeedback(input){
 const value=String(input??'').trim();
 if(!value)throw Error('Добавь комментарий.');
 if(value.length>4000)throw Error('Сократи комментарий до 4000 символов.');
 if(!value.startsWith('{'))return 'Добавленный комментарий\n'+value;
 let packet;
 try{packet=JSON.parse(value);}catch{throw Error('Не удалось прочитать JSON. Проверь скобки и кавычки.');}
 if(packet.format!=='english-rpg-feedback-v1'||typeof packet.comment!=='string'||!packet.comment.trim()
  ||(packet.next_step!==undefined&&typeof packet.next_step!=='string')){
  throw Error('Нужны format: english-rpg-feedback-v1 и текст в поле comment.');
 }
 return 'Добавленный комментарий\n'+packet.comment.trim()
  +(packet.next_step?.trim()?'\n\nСледующий шаг\n'+packet.next_step.trim():'');
}

export async function savePracticeFeedback(db,owner,row,correction,isCurrent){
 if(!isCurrent())return false;
 let query=db.from('rpg_learning_records').update({correction})
  .eq('user_id',owner).eq('id',row.id);
 query=row.correction===''?query.eq('correction',''):query.is('correction',null);
 const result=await query.select('id').maybeSingle();
 if(!isCurrent())return false;
 if(result.error)throw result.error;
 if(result.data)return true;
 const {data,error}=await db.from('rpg_learning_records').select('correction')
  .eq('user_id',owner).eq('id',row.id).maybeSingle();
 if(!isCurrent())return false;
 if(error)throw error;
 if(data?.correction===correction)return true;
 throw Error('У записи уже есть комментарий или она недоступна. Обнови журнал.');
}
