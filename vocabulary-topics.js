// Topics use stored labels and dictionary metadata. A missing label stays unknown.
export const vocabularyTopics=[
 ['passive','Passive Vocabulary','Прочитай “The train was delayed” и перескажи смысл своими словами.',[]],
 ['active','Active Vocabulary','Составь собственное предложение со словом delay и произнеси его без подсказки.',['passive']],
 ['families','Word Families','Сравни decide, decision и decisive. Назови часть речи и составь фразу с каждым словом.',['passive']],
 ['collocations','Collocations','Сравни make a decision и take a break. Закрой пример и восстанови глаголы.',['active']],
 ['phrasal','Phrasal Verbs','Сравни look up a word и look after a child. Объясни значение в каждом контексте.',['collocations']],
 ['idioms','Idioms','В реплике “Let’s call it a day” объясни, что предлагает говорящий и когда это уместно.',['collocations']],
 ['synonyms','Synonyms','Сравни thin и slim. Объясни, почему они могут по-разному звучать в описании человека.',['passive']],
 ['antonyms','Antonyms','Перепиши “The path is narrow and steep”, заменив оба прилагательных на противоположные.',['passive']],
 ['slang','Slang','Объясни, как “That gig was sick” может звучать как похвала. Перескажи мысль нейтрально.',['idioms','synonyms']],
 ['formal','Formal Vocabulary','Замени get в “We need to get permission” более формальным глаголом и скажи, кому адресована фраза.',['synonyms']],
 ['academic','Academic Vocabulary','Сравни indicate и demonstrate. Выбери глагол, если результаты только указывают на связь.',['formal','collocations']],
 ['professional','Professional Vocabulary','Перепиши “Do it soon” как вежливое письмо коллеге с точным сроком.',['formal','collocations']]
].map(([id,title,practice,requires])=>({id,title,practice,requires}));

const label=value=>String(value??'').trim().toLowerCase().replace(/[-_]+/g,' ').replace(/\s+/g,' ');
const hasEntries=value=>Array.isArray(value)&&value.some(item=>
 typeof item==='string'?Boolean(item.trim()):Boolean(String(item?.word??item?.form??'').trim()));
const hasLabel=(word,values)=>[
 word.category,word.part_of_speech,word.register,...(Array.isArray(word.topic_tags)?word.topic_tags:[])
].some(value=>values.includes(label(value)));

export const vocabularyKnowledge=row=>['active','passive'].includes(row?.knowledge_state)?row.knowledge_state:'unmarked';

const rules={
 active:(_word,row)=>vocabularyKnowledge(row)==='active',
 passive:(_word,row)=>vocabularyKnowledge(row)==='passive',
 families:word=>hasEntries(word.word_family),
 collocations:word=>hasEntries(word.collocations),
 phrasal:word=>hasLabel(word,['phrasal verb','phrasal verbs']),
 idioms:word=>hasLabel(word,['idiom','idioms']),
 synonyms:word=>hasEntries(word.synonyms),
 antonyms:word=>hasEntries(word.antonyms),
 slang:word=>hasLabel(word,['slang','slang words']),
 formal:word=>hasLabel(word,['formal','formal vocabulary']),
 academic:word=>hasLabel(word,['academic','academic vocabulary','academic english']),
 professional:word=>hasLabel(word,['professional','professional vocabulary','work','work and careers','business','business english','work and business'])
};
export const matchesVocabularyTopic=(word,row,topic)=>Object.hasOwn(rules,topic)&&rules[topic](word,row);

export function vocabularyTopicProgress(words,progress,topic,now=Date.now()){
 let total=0,saved=0,due=0,last=null,next=null;
 for(const word of words){
  const row=progress.get(word.id);
  if(!matchesVocabularyTopic(word,row,topic))continue;
  total++;
  if(!row)continue;
  saved++;
  const reviewed=Date.parse(row.last_reviewed_at),scheduled=Date.parse(row.due_at);
  if(Number.isFinite(reviewed)&&reviewed<=now)last=Math.max(last??reviewed,reviewed);
  if(Number.isFinite(scheduled)){
   if(scheduled<=now)due++;
   else next=Math.min(next??scheduled,scheduled);
  }
 }
 return {total,saved,due,last,next};
}

export function createVocabularySkillTree(host,{getState,escape,openDictionary}){
 const nodes=new Map(vocabularyTopics.map(topic=>[topic.id,topic]));
 let selected='passive';
 const date=value=>value===null?'—':new Date(value).toLocaleDateString('ru-RU');
 function render(focus){
  const {words,progress,ready}=getState();
  const topic=nodes.get(selected);
  const stats=ready?vocabularyTopicProgress(words,progress,selected):null;
  const button=(id,selectable=false)=>'<button type="button" data-vocabulary-topic="'+id+'"'+
   (selectable?' aria-controls="vocabularyTreeDetail" aria-pressed="'+(id===selected)+'"':'')+'>'+escape(nodes.get(id).title)+'</button>';
  const requirements=topic.requires.length?topic.requires.map(id=>button(id)).join(''):'<span>Начальная тема</span>';
  const summary=stats?'Карточек в подборке: '+stats.total+' · Есть личная отметка или расписание: '+stats.saved+' · Пора повторить: '+stats.due
   :'Данные словаря пока недоступны.';
  host.innerHTML='<h2>Лексика: связи между темами</h2><p class="muted">Active и Passive используют сохранённые отметки. Остальные подборки используют данные словарных карточек.</p>'
   +'<div class="grammar-tree-layout"><div class="grammar-tree-list" role="group" aria-label="Темы лексики">'+vocabularyTopics.map(item=>button(item.id,true)).join('')
   +'</div><article id="vocabularyTreeDetail" class="grammar-tree-detail" tabindex="-1" aria-labelledby="vocabularyTreeTitle"><h3 id="vocabularyTreeTitle">'+escape(topic.title)+'</h3>'
   +'<h4>Предыдущие темы</h4><div class="row">'+requirements+'</div><h4>Попробуй сейчас</h4><p>'+escape(topic.practice)+'</p>'
   +'<p data-vocabulary-topic-progress>'+summary+'</p>'
   +(stats?'<p>Последнее повторение: '+date(stats.last)+' · Ближайшая будущая дата: '+date(stats.next)+'</p>':'')
   +'<button type="button" data-vocabulary-topic-open>Открыть подборку в словаре</button></article></div>';
  host.querySelectorAll('[data-vocabulary-topic]').forEach(node=>node.onclick=()=>{
   selected=node.dataset.vocabularyTopic;
   render(node.closest('#vocabularyTreeDetail')?'#vocabularyTreeDetail':'[aria-pressed="true"]');
  });
  host.querySelector('[data-vocabulary-topic-open]').onclick=()=>openDictionary(selected);
  if(focus)host.querySelector(focus)?.focus();
 }
 return {render,reset(){selected='passive';host.replaceChildren();}};
}
