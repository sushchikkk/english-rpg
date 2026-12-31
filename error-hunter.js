// Original controlled error correction prompts. IDs are stable and the
// answer preserves the intended meaning; other rewrites need human review.
import {worldGameData} from './world-skills-games.js';
const originalAlternatives={
 4:['She gave me advice.','She gave me a piece of advice.'],
 6:['If I knew, I would tell you.'],
 7:['After finishing the report, she left.']
};
const extra=[
 ["She don't like the new jacket.","She does not like the new jacket.","Present Simple: после she используем does not, затем like."],
 ["Where you bought these shoes?","Where did you buy these shoes?","Вопрос в Past Simple: did + подлежащее + начальная форма."],
 ["The bus not arrived yet.","The bus has not arrived yet.","Отрицание Present Perfect: has not + V3."],
 ["He is work in a warehouse every day.","He works in a warehouse every day.","Регулярное действие: Present Simple, форма works."],
 ["I'm knowing the answer.","I know the answer.","Know обычно описывает состояние, а не действие в процессе."],
 ["We are living here since September.","We have been living here since September.","Действие началось в прошлом и продолжается; since + точка начала.",["We have lived here since September."]],
 ["I didn't saw the sign.","I did not see the sign.","Did уже выражает прошлое; после него see."],
 ["They was waiting outside.","They were waiting outside.","Подлежащее they требует were."],
 ["The tickets have already been sell.","The tickets have already been sold.","Если билеты продали, используем Perfect Passive: have been + V3."],
 ["The window must repaired today.","The window must be repaired today.","Модальный пассив: must be + V3."],
 ["Could you tell me what time does it close?","Could you tell me what time it closes?","Внутри косвенного вопроса порядок утверждения: it closes."],
 ["Do you know where is my bag?","Do you know where my bag is?","Внутренний вопрос без инверсии: my bag is."],
 ["He suggested to take a taxi.","He suggested taking a taxi.","Suggest + -ing; также допустимо придаточное с that.",["He suggested that we take a taxi.","He suggested that we should take a taxi."]],
 ["I look forward to see you.","I look forward to seeing you.","Здесь to — предлог, после него форма -ing."],
 ["She avoided to answer the question.","She avoided answering the question.","Avoid + -ing."],
 ["We decided going home early.","We decided to go home early.","Decide + to-infinitive."],
 ["There are too much people here.","There are too many people here.","People — исчисляемое множественное, поэтому many."],
 ["I need a information about the job.","I need some information about the job.","Information неисчисляемое; a перед ним нельзя.",["I need information about the job."]],
 ["We arrived to the station at noon.","We arrived at the station at noon.","Arrive at + конкретное место; arrive in + город или страна."],
 ["I'm interested on this offer.","I am interested in this offer.","Устойчивое сочетание interested in."],
 ["We met on last Friday.","We met last Friday.","Перед last Friday обычно не нужен предлог on."],
 ["This is the most cheapest option.","This is the cheapest option.","Превосходная степень cheapest уже выражает most."],
 ["The news are encouraging.","The news is encouraging.","News грамматически единственное число."],
 ["If it will rain tomorrow, we will stay home.","If it rains tomorrow, we will stay home.","В обычном условии о будущем после if используем Present Simple."],
 ["If I had known, I would call you yesterday.","If I had known, I would have called you yesterday.","Несостоявшаяся ситуация в прошлом: would have + V3."],
 ["Having missed the train, the taxi was our only option.","Having missed the train, we had to take a taxi.","Подлежащее причастного оборота должно быть тем, кто пропустил поезд.",["Having missed the train, we had no choice but to take a taxi."]],
 ["Having been told the news, she has cried yesterday.","Having been told the news, she cried yesterday.","Yesterday обозначает завершённое прошлое, поэтому Past Simple."],
 ["Not only he forgot the key, but he lost his phone.","Not only did he forget the key, but he lost his phone.","После not only в начале главной части нужна инверсия."],
 ["The manager recommended that she is trained first.","The manager recommended that she be trained first.","Формальное требование: recommend that + be + V3.",["The manager recommended that she should be trained first."]],
 ["The number of orders have increased.","The number of orders has increased.","Ядро подлежащего the number — единственное число."]
];
const topics=["Present tense", "Past tense", "Perfect vs past", "Countability", "Verb patterns", "Conditionals", "Participle clauses", "Indirect questions", "Passive voice", "Connectors", "Present tense", "Direct questions", "Present perfect", "Present tense", "Present tense", "Present perfect", "Past tense", "Past tense", "Passive voice", "Passive voice", "Indirect questions", "Indirect questions", "Verb patterns", "Verb patterns", "Verb patterns", "Verb patterns", "Countability", "Countability", "Prepositions", "Prepositions", "Prepositions", "Comparison", "Agreement", "Conditionals", "Conditionals", "Participle clauses", "Past tense", "Inversion", "Subjunctive", "Agreement"];
export const errorReviewLessons={
 "Present tense":"campaign-1-0","Past tense":"campaign-1-1","Perfect vs past":"campaign-1-3","Countability":"campaign-1-4","Verb patterns":"campaign-1-8","Conditionals":"campaign-2-1","Participle clauses":"campaign-2-4","Indirect questions":"campaign-2-3","Passive voice":"campaign-2-2","Connectors":"campaign-1-7","Direct questions":"campaign-0-4","Present perfect":"campaign-1-3","Prepositions":"campaign-3-2","Agreement":"campaign-0-3","Inversion":"campaign-3-0","Subjunctive":"campaign-3-1"
};
export const errorBank=[
 ...worldGameData.correct.map(([prompt,answer,explanation],i)=>[prompt,answer,explanation,originalAlternatives[i+1]||[]]),...extra
].map(([prompt,answer,explanation,alternatives=[]],i)=>({id:'error-hunter-'+(i+1),prompt,answer,explanation,alternatives,topic:topics[i]}));
export function makeErrorRound(history=[],rng=Math.random){
 const recency=new Map();
 for(const id of history)if(!recency.has(id))recency.set(id,recency.size);
 const fresh=errorBank.filter(q=>!recency.has(q.id));
 for(let i=fresh.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[fresh[i],fresh[j]]=[fresh[j],fresh[i]];}
 const old=errorBank.filter(q=>recency.has(q.id)).sort((a,b)=>recency.get(b.id)-recency.get(a.id));
 return [...fresh,...old].slice(0,8);
}
