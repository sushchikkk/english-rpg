import {shuffled} from './mixed-grammar.js';
// Original controlled transformations: preserve wording, not a free translation.
// Full and contracted negatives are accepted; other wording can be correct.
const rows=[
 ['Do / does','She checks the schedule every morning. → Сделай общий вопрос.','Does she check the schedule every morning?','Does переносит окончание -s: после does используется check, а не checks.'],
 ['Do / does','The shop closes at six. → Сделай отрицание.','The shop does not close at six.','Does + not + V1. Окончание -s уже выражено в does.'],
 ['Do / does','They collect old postcards. → Сделай общий вопрос.','Do they collect old postcards?','Do + they + V1. В вопросе не нужен am/are, если основной глагол collect.'],
 ['Do / does','Oliver knows the answer. → Спроси, что он знает (начни с What).','What does Oliver know?','Вопрос о дополнении: What + does + подлежащее + V1.'],
 ['Did / Past Simple','Nina found a silver coin yesterday. → Сделай отрицание.','Nina did not find a silver coin yesterday.','Did уже обозначает прошлое; после него начальная форма find, не found.'],
 ['Did / Past Simple','They left the concert early. → Сделай общий вопрос.','Did they leave the concert early?','Did + подлежащее + leave. Вопрос не требует формы left.'],
 ['Did / Past Simple','Leo bought a blue jacket. → Спроси, что он купил (начни с What).','What did Leo buy?','What + did + Leo + buy. После did — V1.'],
 ['Did / Past Simple','We met our neighbours on Sunday. → Сделай отрицание.','We did not meet our neighbours on Sunday.','Метку прошлого несёт did; meet возвращается к V1.'],
 ['Have / has + V3','They have repaired the bicycle. → Сделай общий вопрос.','Have they repaired the bicycle?','В Present Perfect have уже вспомогательный: переставь его перед they, оставь V3.'],
 ['Have / has + V3','Maya has read the letter. → Сделай отрицание.','Maya has not read the letter.','Has + not + V3. Read здесь третья форма, а не начальная, хотя написание одинаково.'],
 ['Have / has + V3','The guests have arrived. → Сделай отрицание.','The guests have not arrived.','Have + not + arrived. Не подменяй have вспомогательным do.'],
 ['Have / has + V3','Ben has lost his ticket. → Сделай общий вопрос.','Has Ben lost his ticket?','Has + подлежащее + lost. В отличие от did, после has остаётся V3.'],
 ['Be / Continuous','The children are drawing a map. → Сделай общий вопрос.','Are the children drawing a map?','Are уже вспомогательный глагол Continuous; перемести его перед подлежащим.'],
 ['Be / Continuous','I am waiting outside. → Сделай отрицание.','I am not waiting outside.','Am + not + V-ing. Не используй do перед am.'],
 ['Be / Continuous','The lights were shining brightly. → Сделай отрицание.','The lights were not shining brightly.','Were + not + V-ing — продолжающееся действие в прошлом.'],
 ['Be / Continuous','The café is empty. → Сделай общий вопрос.','Is the café empty?','Be — основной глагол со значением состояния. Инверсия is + подлежащее; do не нужен.'],
 ['Will / modal verbs','They will open the gallery tomorrow. → Сделай общий вопрос.','Will they open the gallery tomorrow?','Will + подлежащее + V1. Ни did, ни to после will не нужны.'],
 ['Will / modal verbs','I will send the parcel today. → Сделай отрицание.','I will not send the parcel today.','Will not (won’t) + V1. Не меняй send на sent.'],
 ['Will / modal verbs','Lena can carry the box. → Сделай общий вопрос.','Can Lena carry the box?','Can ставится перед подлежащим, carry остаётся V1.'],
 ['Will / modal verbs','We should follow the signs. → Сделай отрицание.','We should not follow the signs.','Should + not + V1. Дополнительный do не нужен.'],
 ['Verb patterns','He enjoyed the film. → Замени the film на действие «смотреть фильм» (watch + the film).','He enjoyed watching the film.','Enjoy + V-ing: watching. Не enjoy to watch.'],
 ['Verb patterns','They decided on a visit to the museum. → Перестрой оборот после decided, используя visit как глагол.','They decided to visit the museum.','Decide + to-infinitive: to visit. Не decided visiting.'],
 ['Verb patterns','Sara avoided the discussion. → Замени the discussion на действие «обсуждать проблему» (discuss + the problem).','Sara avoided discussing the problem.','Avoid + V-ing. Discuss употребляется без дополнительного about.'],
 ['Verb patterns','I finished the report. → Замени the report на действие «писать отчёт» (write + the report).','I finished writing the report.','Finish + V-ing: writing (без конечной e).'],
 ['Do / does','Mira usually carries a notebook. → Спроси, что она обычно носит (начни с What, сохрани usually).','What does Mira usually carry?','После does форма carries возвращается к carry; usually стоит перед основным глаголом.'],
 ['Do / does','The neighbours use this entrance. → Сделай отрицание.','The neighbours do not use this entrance.','С множественным подлежащим используется do not + V1.'],
 ['Did / Past Simple','Omar wrote the address on a card. → Сделай общий вопрос.','Did Omar write the address on a card?','Did выражает прошлое; write остаётся начальной формой.'],
 ['Did / Past Simple','The visitors understood the instructions. → Сделай отрицание.','The visitors did not understand the instructions.','После did not нужно understand, не understood.'],
 ['Have / has + V3','Nora has chosen a green coat. → Сделай общий вопрос.','Has Nora chosen a green coat?','Has переставляется перед подлежащим, chosen остаётся третьей формой.'],
 ['Have / has + V3','We have received the tickets. → Сделай отрицание.','We have not received the tickets.','Have not + V3; не добавляй do или did.'],
 ['Be / Continuous','The workers were painting the window frames. → Сделай общий вопрос.','Were the workers painting the window frames?','В Past Continuous were ставится перед подлежащим; painting сохраняется.'],
 ['Be / Continuous','The station is crowded. → Сделай отрицание.','The station is not crowded.','Be уже сказуемое, поэтому is + not; does не нужен.'],
 ['Will / modal verbs','You must leave the keys at reception. → Сделай отрицание с запретом (сохрани must).','You must not leave the keys at reception.','Must not выражает запрет, а не отсутствие необходимости.'],
 ['Will / modal verbs','We could change the reservation. → Сделай общий вопрос.','Could we change the reservation?','Could переносится перед подлежащим, change остаётся V1.'],
 ['Verb patterns','Nina hopes for a visit to the gallery. → Перестрой оборот после hopes, используя visit как глагол.','Nina hopes to visit the gallery.','Hope + to-infinitive: hopes to visit.'],
 ['Verb patterns','They suggested a walk along the river. → Перестрой оборот после suggested, используя walk как глагол.','They suggested walking along the river.','Suggest + V-ing, без to перед глаголом.'],
 ['Embedded questions','Where is the nearest pharmacy? → Начни с Could you tell me; сохрани остальную информацию.','Could you tell me where the nearest pharmacy is?','В косвенном вопросе подлежащее стоит перед is, а не после него.'],
 ['Embedded questions','What time did the concert end? → Начни с Do you know; сохрани прошлое время.','Do you know what time the concert ended?','После what time во встроенном вопросе обычный порядок слов. Did исчезает, end превращается в ended.'],
 ['Embedded questions','Has the parcel arrived? → Начни с I wonder; используй if или whether.','I wonder if the parcel has arrived.','В общем косвенном вопросе if/whether + подлежащее + has + V3.',['I wonder whether the parcel has arrived.']],
 ['Embedded questions','Why are the lights flashing? → Начни с Do you know; сохрани время и слова вопроса.','Do you know why the lights are flashing?','Внутри косвенного вопроса the lights are flashing, без инверсии are the lights.'],
 ['Embedded questions','Does the library open on Sunday? → Начни с Could you tell me; используй if или whether.','Could you tell me if the library opens on Sunday?','Does исчезает во встроенном вопросе; основному глаголу возвращается -s.',['Could you tell me whether the library opens on Sunday?']],
 ['Embedded questions','Who invited the artist? → Начни с Do you know.','Do you know who invited the artist?','Who является подлежащим; invited остаётся в Past Simple без did.'],
 ['Participle clauses','After Mira had checked the figures, she sent the file. → Начни с Having; сохрани Mira в главной части вместо she.','Having checked the figures, Mira sent the file.','Mira сама проверила цифры до отправки файла: having + V3.'],
 ['Participle clauses','The coat was damaged by rain, so it needed repair. → Начни с Damaged; в главной части используй the coat вместо it.','Damaged by rain, the coat needed repair.','Damaged — V3, потому что пальто подверглось действию дождя.'],
 ['Participle clauses','While Leo was crossing the bridge, he noticed a boat. → Начни с Crossing; в главной части используй Leo вместо he.','Crossing the bridge, Leo noticed a boat.','Leo одновременно пересекал мост и заметил лодку: V-ing.'],
 ['Participle clauses','After the parcel had been weighed, it was sent to Berlin. → Начни с Having been; в главной части используй the parcel вместо it.','Having been weighed, the parcel was sent to Berlin.','Having been + V3 обозначает действие, которое уже совершили над посылкой.'],
 ['Participle clauses','The children were excited by the news, so they ran outside. → Начни с Excited; в главной части используй the children вместо they.','Excited by the news, the children ran outside.','Excited описывает состояние детей под воздействием новости.'],
 ['Participle clauses','After I had finished my shift, I called my friend. → Начни с Having; сохрани главную часть.','Having finished my shift, I called my friend.','Один субъект выполняет оба действия; смена закончилась раньше звонка.']
];
export const transformBank=rows.map(([topic,prompt,answer,explanation,alternatives=[]],i)=>({id:'transform-'+(i+1),topic,prompt,answer,explanation,alternatives}));
export function normalizeTransform(value){
 return String(value??'').normalize('NFKC').toLowerCase().replace(/[‘’]/g,"'").replace(/[.!?;:,]/g,'').trim().replace(/\s+/g,' ')
 .replace(/\bwon't\b/g,'will not').replace(/\bcan't\b/g,'can not').replace(/\bcannot\b/g,'can not')
 .replace(/\b(did|do|does|has|have|is|are|was|were|should|could|would|must)n't\b/g,'$1 not')
 .replace(/\bi'm not\b/g,'i am not');
}
// Compare contractions against the intended model rather than blindly
// expanding ambiguous 's (is/has) and 'd (had/would) everywhere.
const contractedAux={m:['am'],s:['is','has'],re:['are'],ve:['have'],d:['had','would'],ll:['will']};
function matchesModel(value,model){
 const actual=normalizeTransform(value),expected=normalizeTransform(model);
 if(actual===expected)return true;
 const words=actual.split(' '),target=expected.split(' ');
 let j=0;
 for(let i=0;i<words.length;i++){
  const word=words[i];
  if(word===target[j]){j++;continue;}
  const suffix=word.match(/^([a-z]+)'(m|s|re|ve|d|ll)$/);
  if(!suffix||i===words.length-1||suffix[1]!==target[j]||
     !contractedAux[suffix[2]].includes(target[j+1]))return false;
  const [,stem,aux]=suffix;
  if(aux==='m'&&stem!=='i')return false;
  if(aux==='s'&&['i','you','we','they'].includes(stem))return false;
  j+=2;
 }
 return j===target.length;
}
export function matchesTransform(q,value){return [q.answer,...(q.alternatives||[])].some(answer=>matchesModel(value,answer));}
// For exercises that explicitly assess punctuation, preserve the position of internal marks.
// A terminal full stop or question mark remains optional in controlled practice.
function punctuationSignature(value){
 return String(value??'').normalize('NFKC').trim().replace(/[.!?]$/,'').split(/([,;:.!?])/).map((part,index)=>index%2?part:normalizeTransform(part));
}
export function checkControlledAnswer(item,value,requireInternalPunctuation=false){
 if(!matchesTransform(item,value))return {correct:false,punctuation:false};
 if(!requireInternalPunctuation)return {correct:true,punctuation:false};
 const signature=punctuationSignature(value);
 const correct=[item.answer,...(item.alternatives??[])].some(answer=>{
  const model=punctuationSignature(answer);
  return model.length===signature.length&&signature.every((part,i)=>i%2?part===model[i]:matchesModel(part,model[i]));
 });
 return {correct,punctuation:!correct};
}
// History is newest first; prefer unseen exercises, then the least recently
// encountered exercise in each topic to keep rounds balanced without early repeats.
export function makeTransformRound(recent=[],random=Math.random){
 const recency=new Map(),groups=new Map();
 for(const id of recent){if(!recency.has(id))recency.set(id,recency.size);}
 for(const q of transformBank){if(!groups.has(q.topic))groups.set(q.topic,[]);groups.get(q.topic).push(q);}
 const pick=group=>{
  const unseen=group.filter(q=>!recency.has(q.id));
  if(unseen.length)return shuffled(unseen,random)[0];
  const oldest=Math.max(...group.map(q=>recency.get(q.id)));
  return shuffled(group.filter(q=>recency.get(q.id)===oldest),random)[0];
 };
 return shuffled([...groups.values()].map(pick),random);
}
export const transformReviewLessons={'Do / does':'campaign-1-0','Did / Past Simple':'campaign-1-1','Have / has + V3':'campaign-1-3','Be / Continuous':'campaign-1-0','Will / modal verbs':'campaign-1-2','Verb patterns':'campaign-1-8','Embedded questions':'campaign-2-3','Participle clauses':'campaign-2-4'};
