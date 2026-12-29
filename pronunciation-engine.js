// CMUdict source phonemes are retained; displayed IPA is a broad, stress-free conversion.
// Lexical stress is shown separately because the source does not mark syllable boundaries.
export function createPronunciation(api){
 const {$,e,getWords,speak}=api;
 const E=v=>e(String(v??'')),norm=s=>String(s??'').trim().toLowerCase().replace(/[’‘]/g,"'");
 const phones={AA:'ɑ',AE:'æ',AH:'ʌ',AO:'ɔ',AW:'aʊ',AY:'aɪ',B:'b',CH:'tʃ',D:'d',DH:'ð',EH:'ɛ',ER:'ɝ',EY:'eɪ',F:'f',G:'ɡ',HH:'h',IH:'ɪ',IY:'i',JH:'dʒ',K:'k',L:'l',M:'m',N:'n',NG:'ŋ',OW:'oʊ',OY:'ɔɪ',P:'p',R:'ɹ',S:'s',SH:'ʃ',T:'t',TH:'θ',UH:'ʊ',UW:'u',V:'v',W:'w',Y:'j',Z:'z',ZH:'ʒ'};
 let index=null,loading=null,round=null,searchVersion=0,playVersion=0;
 function convert(s){
  const tokens=s.split(/\s+/),stress=[],segments=[];for(const p of tokens){const m=p.match(/^([A-Z]+)([012])?$/);if(!m||!phones[m[1]])return null;const [,k,st]=m;if(st!==undefined)stress.push(st);segments.push(k==='AH'&&st==='0'?'ə':k==='ER'&&st==='0'?'ɚ':phones[k]);}
  const primary=stress.flatMap((v,i)=>v==='1'?[i+1]:[]),secondary=stress.flatMap((v,i)=>v==='2'?[i+1]:[]);return{ipa:segments.join(''),primary,secondary,source:s};
 }
 async function load(){if(index)return index;if(!loading)loading=(async()=>{const r=await fetch('./cmu-pronunciations.json');if(!r.ok)throw Error('Словарь произношения недоступен: '+r.status);const data=await r.json();if(!Array.isArray(data.entries)||!data.source_blob)throw Error('Некорректный формат CMUdict');const map=new Map();for(const [w,variants] of data.entries){const xs=variants.map(convert).filter(Boolean);if(xs.length)map.set(w,xs);}index=map;return index;})().finally(()=>{loading=null;});return loading;}
 function detail(v){return '<div class="phonetic-variant"><b>/'+E(v.ipa)+'/</b><small>'+ (v.primary.length?'Основное ударение: слог '+v.primary.join(', '):'Основное ударение не отмечено')+(v.secondary.length?' · вторичное: '+v.secondary.join(', '):'')+'</small><small class="phonetic-source">'+E(v.source)+'</small></div>';}
 function attachCards(host){if(!host||!index)return;for(const card of host.querySelectorAll('[data-word-card]')){if(card.querySelector('.phonetic-card'))continue;const w=getWords().find(x=>String(x.id)===card.dataset.wordCard),v=w?index.get(norm(w.word)):null;if(!v?.length)continue;const el=document.createElement('details');el.className='phonetic-card';el.innerHTML='<summary>US · /'+E(v[0].ipa)+'/ '+(v.length>1?' · '+v.length+' варианта':'')+'</summary>'+v.map(detail).join('')+'<small>CMUdict · приближённая широкая IPA без знаков ударения; ударение указано отдельно. <a href="./CMUDICT-LICENSE.txt" target="_blank" rel="noopener">Лицензия</a></small>';card.appendChild(el);}}
 const pairs=[
 ['ship','sheep','/ɪ/ и /i/ — короткий расслабленный и более напряжённый гласный.'],
 ['fill','feel','/ɪ/ и /i/ — сравни положение языка.'],
 ['bed','bad','/ɛ/ и /æ/ — bad произносится с более открытым ртом.'],
 ['full','fool','/ʊ/ и /u/ — сравни качество гласного.'],
 ['thin','tin','/θ/ и /t/ — для /θ/ язык находится между зубами.'],
 ['then','den','/ð/ и /d/ — /ð/ звонкий межзубный звук.'],
 ['west','vest','/w/ и /v/ — для /w/ округляй губы, для /v/ нижняя губа касается верхних зубов.'],
 ['right','light','/ɹ/ и /l/ — для /l/ кончик языка касается альвеол.'],
 ['rice','rise','/s/ и /z/ — второй звук звонкий.'],
 ['cap','cab','/p/ и /b/ — сравни конечные согласные.'],
 ['fan','van','/f/ и /v/ — второй звук звонкий.'],
 ['coat','goat','/k/ и /ɡ/ — второй согласный звонкий.'],
 ['cheap','jeep','/tʃ/ и /dʒ/ — сравни начальные согласные.'],
 ['sip','zip','/s/ и /z/ — начальный звук zip звонкий.'],
 ['lock','rock','/l/ и /ɹ/ — в lock язык касается альвеол.'],
 ['bit','bet','/ɪ/ и /ɛ/ — в bet рот открывается чуть шире.'],
 ['pool','pull','/u/ и /ʊ/ — сравни качество гласного.'],
 ['pat','pet','/æ/ и /ɛ/ — для pat опускай челюсть ниже.'],
 ['bite','bike','/t/ и /k/ — различай положение языка в конце слова.'],
 ['sin','sing','/n/ и /ŋ/ — для /ŋ/ задняя часть языка поднимается.']
 ];
 function renderLab(){const h=$('pronunciationLab');if(!h)return;h.innerHTML='<div class="eyebrow">PRONUNCIATION LAB · US ENGLISH</div><h2>Произношение и фонетика</h2><p class="rpg-note">10 965 английских заголовков с американскими вариантами CMUdict. Отображается широкая конвертация в IPA без знаков ударения; слоги с ударением указаны отдельно. Британские варианты не выдумываются. Озвучка — голос браузера, не запись CMU.</p><div class="rpg-controls"><input id="pronunciationQuery" placeholder="Например: pronunciation, work, beautiful" maxlength="100"><button type="button" id="pronunciationFind">Найти</button></div><div id="pronunciationResult" role="status"></div><p class="muted">Источник: <a href="https://github.com/cmusphinx/cmudict" target="_blank" rel="noopener noreferrer">Carnegie Mellon Pronouncing Dictionary</a> · <a href="./CMUDICT-LICENSE.txt" target="_blank" rel="noopener">лицензия</a></p><section class="phonetic-pairs"><h3>Minimal pairs · тренажёр различения звуков</h3><p class="muted">Прослушай слово до конца, затем выбери услышанный вариант. В полном раунде 10 разных пар из 20; затем можно повторить только сложные пары. Это тренировка с синтезированным голосом, не оценка произношения.</p><div id="pronunciationPairs"></div></section>';
  const search=async()=>{const input=$('pronunciationQuery'),q=norm(input.value),r=$('pronunciationResult'),version=++searchVersion;
   const current=()=>version===searchVersion&&$('pronunciationQuery')===input&&norm(input.value)===q;
   if(!q){r.textContent='Введи слово.';return;}r.textContent='Загрузка…';
   try{await load();if(!current())return;const exact=index.has(q)?[q]:[...index.keys()].filter(w=>w.startsWith(q)).slice(0,20);r.innerHTML=exact.map((w,i)=>'<article class="phonetic-result"><div class="panel-head"><b>'+E(w)+'</b><button type="button" data-pronunciation="'+i+'">🔊 US</button></div>'+index.get(w).map(detail).join('')+'</article>').join('')||'<p class="muted">В CMUdict нет точного совпадения или подходящего начала слова.</p>';r.querySelectorAll('[data-pronunciation]').forEach(b=>b.onclick=()=>speak(exact[Number(b.dataset.pronunciation)],.85,'en-US'));}
   catch(err){if(current())r.textContent=err.message;}};
  $('pronunciationQuery').oninput=()=>{searchVersion++;$('pronunciationResult').textContent='Нажми «Найти» для поиска.';};
  $('pronunciationFind').onclick=search;$('pronunciationQuery').onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();search();}};renderPair();
 }
 function nextPair(r){r.index++;r.revealed=false;r.selected=null;r.answer=Math.random()<.5?0:1;r.heard=false;r.audioStatus='';playVersion++;renderPair();}
 function newRound(source=pairs,focused=false){
  const bank=[...source];for(let i=bank.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bank[i],bank[j]]=[bank[j],bank[i]];}
  return{pairs:bank.slice(0,10),index:0,correct:0,misses:[],focused,revealed:false,selected:null,answer:Math.random()<.5?0:1,heard:false,audioStatus:''};
 }
 function renderPair(){
  const h=$('pronunciationPairs');if(!h)return;
  if(!round){h.innerHTML='<button id="pronunciationStart" type="button">Начать раунд · 10 пар</button>';$('pronunciationStart').onclick=()=>{round=newRound();renderPair();};return;}
  const r=round;if(r.index>=r.pairs.length){
   h.innerHTML='<h3>'+r.correct+' / '+r.pairs.length+'</h3><p class="muted">'+(r.focused?'Повтор сложных пар. ':'')+'Результат различения слов с синтезированным голосом. XP не начисляются.</p>'+(r.misses.length?'<h3>Что повторить</h3><ul>'+r.misses.map(pair=>'<li><b>'+E(pair[0])+' / '+E(pair[1])+'</b> · '+E(pair[2])+'</li>').join('')+'</ul><button id="pronunciationRetryMisses" type="button">Повторить сложные пары · '+r.misses.length+'</button>':'')+'<button id="pronunciationAgain" type="button">Новый раунд</button>';
   if(r.misses.length)$('pronunciationRetryMisses').onclick=()=>{if(round!==r)return;playVersion++;round=newRound(r.misses,true);renderPair();};
   $('pronunciationAgain').onclick=()=>{if(round!==r)return;playVersion++;round=newRound();renderPair();};return;
  }
  const pair=r.pairs[r.index],step=r.index;
  h.innerHTML='<div class="phonetic-pair"><small>'+ (r.index+1)+' / '+r.pairs.length+'</small><button type="button" id="pronunciationPlay">🔊 Прослушать слово</button><div id="pronunciationAudioStatus" role="status" class="muted">'+E(r.audioStatus||'Сначала прослушай слово.')+'</div><div class="ow-match-grid">'+pair.slice(0,2).map((w,i)=>'<button type="button" data-pair-choice="'+i+'" '+(r.revealed||!r.heard?'disabled':'')+'>'+E(w)+'</button>').join('')+'</div>'+(r.revealed?'<p class="studio-result">'+(r.selected===r.answer?'✓ Верно. ':'Ответ: '+E(pair[r.answer])+'. ')+E(pair[2])+'</p><button type="button" id="pronunciationNext">Следующая пара →</button>':'')+'<button type="button" id="pronunciationRestart">Начать заново</button></div>';
  const updateAudio=()=>{const status=$('pronunciationAudioStatus');if(status)status.textContent=r.audioStatus||'Сначала прослушай слово.';h.querySelectorAll('[data-pair-choice]').forEach(b=>b.disabled=r.revealed||!r.heard);};
  $('pronunciationPlay').onclick=()=>{
   if(round!==r||r.index!==step)return;
   const version=++playVersion;
   r.audioStatus='Озвучка…';updateAudio();
   const finish=ok=>{
    if(round!==r||r.index!==step||version!==playVersion)return;
    if(ok)r.heard=true;
    r.audioStatus=ok?'Теперь выбери услышанное слово.':'Не удалось завершить озвучку. Попробуй ещё раз.';
    updateAudio();
   };
   try{if(speak(pair[r.answer],.8,'en-US',finish)===false)finish(false);}catch{finish(false);}
  };
  h.querySelectorAll('[data-pair-choice]').forEach(b=>b.onclick=()=>{if(round!==r||r.index!==step||!r.heard||r.revealed)return;r.selected=Number(b.dataset.pairChoice);if(r.selected===r.answer)r.correct++;else r.misses.push(pair);r.revealed=true;renderPair();});
  if(r.revealed)$('pronunciationNext').onclick=()=>{if(round===r&&r.index===step)nextPair(r);};
  $('pronunciationRestart').onclick=()=>{if(round===r){playVersion++;round=null;renderPair();}};
 }
 function reset(){searchVersion++;playVersion++;round=null;if($('pronunciationLab'))$('pronunciationLab').innerHTML='';}
 return {load,attachCards,renderLab,reset,convert};
}
