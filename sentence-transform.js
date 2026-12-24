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
 ['Verb patterns','I finished the report. → Замени the report на действие «писать отчёт» (write + the report).','I finished writing the report.','Finish + V-ing: writing (без конечной e).']
];
export const transformBank=rows.map(([topic,prompt,answer,explanation],i)=>({id:'transform-'+(i+1),topic,prompt,answer,explanation}));
export function normalizeTransform(value){
 return String(value??'').normalize('NFKC').toLowerCase().replace(/[‘’]/g,"'").replace(/[.!?;:,]/g,'').trim().replace(/\s+/g,' ')
 .replace(/\bwon't\b/g,'will not').replace(/\bcan't\b/g,'can not').replace(/\bcannot\b/g,'can not')
 .replace(/\b(did|do|does|has|have|is|are|was|were|should|could|would)n't\b/g,'$1 not')
 .replace(/\bi'm not\b/g,'i am not');
}
export function matchesTransform(q,value){return normalizeTransform(q.answer)===normalizeTransform(value);}
export function makeTransformRound(recent=[],random=Math.random){
 const seen=new Set(recent),groups=new Map();
 for(const q of transformBank){if(!groups.has(q.topic))groups.set(q.topic,[]);groups.get(q.topic).push(q);}
 return shuffled([...groups.values()].map(group=>shuffled(group.filter(q=>!seen.has(q.id)),random)[0]||shuffled(group,random)[0]),random);
}
export const transformReviewLessons={'Do / does':'campaign-1-0','Did / Past Simple':'campaign-1-1','Have / has + V3':'campaign-1-3','Be / Continuous':'campaign-1-0','Will / modal verbs':'campaign-1-2','Verb patterns':'campaign-1-8'};
