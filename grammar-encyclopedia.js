import {grammarArticles} from './grammar-articles.js?v=15.5.84';

const fields=[
 ['rule','Когда употреблять'],['formula','Формула'],['example','Пример'],['negative','Отрицание'],
 ['question','Вопрос'],['exception','Исключения и особые случаи'],['mistake','Частая ошибка'],
 ['comparison','Сравнение'],['dialect','Британский и американский английский']
];
const normalize=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/ё/g,'е');
export function searchGrammarArticles(query,level='',favorites=null){
 const terms=normalize(query).split(/\s+/).filter(Boolean);
 return grammarArticles.filter(article=>
  (!level||article.level===level)&&(!favorites||favorites.has(article.id))&&
  terms.every(term=>normalize([article.title,...fields.map(([key])=>article[key])].join(' ')).includes(term)));
}

export function mountGrammarEncyclopedia(host,{escape,storage,goLesson,getMastery,goWritingQuest}){
 const byId=new Map(grammarArticles.map(article=>[article.id,article]));
 const volatile=new Map();
 let account=null,selected=grammarArticles[0].id;
 host.innerHTML='<h2>Грамматическая энциклопедия</h2><div class="rpg-controls">'
  +'<label>Поиск по правилам<input type="search" data-ge-search placeholder="Например, present perfect"></label>'
  +'<label>Уровень <select data-ge-level><option value="">Все уровни</option>'
  +[...new Set(grammarArticles.map(article=>article.level))].map(level=>'<option>'+level+'</option>').join('')
  +'</select></label><label><input type="checkbox" data-ge-favorites> Только избранное</label></div>'
  +'<div class="grammar-tree-layout"><div><p data-ge-count role="status"></p><div class="grammar-tree-list" data-ge-list></div></div><div data-ge-detail></div></div>';
 const find=key=>host.querySelector('[data-ge-'+key+']');
 const search=find('search'),level=find('level'),favorites=find('favorites'),list=find('list'),detail=find('detail');
 const storageKey=id=>'english-rpg:grammar-reference:v1:'+account+':'+id;
 function state(id){
  if(volatile.has(id))return volatile.get(id);
  if(!account)return {favorite:false,note:''};
  try{
   const saved=JSON.parse(storage.getItem(storageKey(id))||'null');
   return {favorite:saved?.favorite===true,note:typeof saved?.note==='string'?saved.note.slice(0,2000):''};
  }catch{return {favorite:false,note:''};}
 }
 function save(id,value){
  if(!account)return false;
  try{
   storage.setItem(storageKey(id),JSON.stringify(value));
   volatile.delete(id);
   return true;
  }catch{
   volatile.set(id,value);
   return false;
  }
 }
 function refreshMastery(){
  const badge=find('mastery');
  if(badge){const article=byId.get(selected);badge.textContent=article.lessonId?'Связанный модуль: '+getMastery(article.lessonId):'Самостоятельная тема · без экзамена и XP';}
 }
 function render(){
  const wanted=favorites.checked?new Set(grammarArticles.filter(article=>state(article.id).favorite).map(article=>article.id)):null;
  const results=searchGrammarArticles(search.value,level.value,wanted);
  selected=results.some(article=>article.id===selected)?selected:results[0]?.id??null;
  find('count').textContent='Найдено статей: '+results.length;
  list.innerHTML=results.map(article=>'<button type="button" aria-controls="grammarArticle" aria-pressed="'+(article.id===selected)+'" data-ge-id="'+article.id+'">'+escape(article.title)+'</button>').join('');
  list.querySelectorAll('[data-ge-id]').forEach(button=>button.onclick=()=>{
   selected=button.dataset.geId;
   render();
   list.querySelector('[aria-pressed="true"]').focus();
  });
  if(selected===null){detail.innerHTML='<p class="muted">Подходящих статей нет.</p>';return;}
  const article=byId.get(selected),current=state(article.id);
  detail.innerHTML='<article id="grammarArticle" class="grammar-tree-detail" tabindex="-1" aria-labelledby="grammarArticleTitle">'
   +'<h3 id="grammarArticleTitle">'+escape(article.title)+' · '+article.level+'</h3><p class="muted" data-ge-mastery></p>'
   +'<button type="button" data-ge-star aria-pressed="'+current.favorite+'"'+(account?'':' disabled')+'>В избранном</button>'
   +'<dl class="grammar-article-fields">'+fields.map(([key,label])=>'<dt>'+label+'</dt><dd>'+escape(article[key])+'</dd>').join('')+'</dl>'
   +'<h4>Связанные темы</h4><div class="row">'+article.related.map(id=>'<button type="button" data-ge-related="'+id+'">'+escape(byId.get(id).title)+'</button>').join('')+'</div>'
   +'<h4>Практика</h4>'+(article.lessonId?'<button type="button" data-ge-practice>Открыть связанный урок</button>':'<p class="muted">Теория и самостоятельное письмо, без отдельной серверной проверки.</p>')+(article.writingQuest&&goWritingQuest?'<button type="button" data-ge-writing>Открыть письменный квест →</button>':'')
   +'<label class="studio-label">Моя заметка<textarea data-ge-note class="academy-note" maxlength="2000" rows="3"'+(account?'':' disabled')+'></textarea></label>'
   +'<p class="muted" data-ge-storage role="status"></p></article>';
  const note=find('note'),status=find('storage'),star=find('star');
  note.value=current.note;
  const notice=()=>{status.textContent=volatile.has(article.id)?'Хранилище недоступно. Изменения сохранены до выхода из аккаунта или перезагрузки.':'Заметка и избранное хранятся в этом браузере для этого аккаунта.';};
  notice();
  note.oninput=()=>{save(article.id,{...state(article.id),note:note.value});notice();};
  star.onclick=()=>{
   const prior=state(article.id),next={...prior,favorite:!prior.favorite};
   save(article.id,next);
   if(favorites.checked&&!next.favorite){render();favorites.focus();}
   else{star.setAttribute('aria-pressed',String(next.favorite));notice();}
  };
  detail.querySelectorAll('[data-ge-related]').forEach(button=>button.onclick=()=>openArticle(button.dataset.geRelated));
  if(find('practice'))find('practice').onclick=()=>goLesson(article.lessonId);
  if(find('writing'))find('writing').onclick=()=>goWritingQuest(article.writingQuest);
  refreshMastery();
 }
 function openArticle(id){
  if(!account||!byId.has(id))return false;
  search.value='';level.value='';favorites.checked=false;selected=id;
  render();detail.querySelector('#grammarArticle').focus();
  return true;
 }
 search.oninput=level.onchange=favorites.onchange=render;
 return {
  setAccount(owner){
   if(account===owner&&list.hasChildNodes())return;
   account=owner;volatile.clear();selected=grammarArticles[0].id;search.value='';level.value='';favorites.checked=false;
   if(owner)render();
   else{list.replaceChildren();detail.replaceChildren();find('count').textContent='';}
  },
  refreshMastery,openArticle
 };
}
