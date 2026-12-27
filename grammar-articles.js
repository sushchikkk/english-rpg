// Original examples. Levels guide navigation and do not assess the learner.
export const grammarArticles=[
 {
  id:'be',title:'Be: am, is, are',level:'A1',lessonId:'campaign-0-3',related:['questions','articles'],
  rule:'Используй be, чтобы назвать или описать человека, предмет, состояние или место.',
  formula:'I am / he, she, it is / you, we, they are + описание или место.',
  example:'I am ready. The bags are upstairs.',
  negative:'I am not ready. The bags are not upstairs.',
  question:'Are the bags upstairs? Where are they?',
  exception:'В кратком утвердительном ответе форма не сокращается: Yes, I am.',
  mistake:'I ready → I am ready. В английском предложении здесь нужен глагол.',
  comparison:'She is tired описывает состояние. She works описывает действие или привычку.',
  dialect:'Основные формы am, is, are одинаковы в британском и американском английском.'
 },
 {
  id:'questions',title:'Questions and short answers',level:'A1',lessonId:'campaign-0-4',related:['be','perfect'],
  rule:'Используй вспомогательный глагол перед подлежащим. Для обычного глагола в Present Simple добавь do или does.',
  formula:'(Вопросительное слово) + do/does + подлежащее + начальная форма.',
  example:'Do they live here? Yes, they do.',
  negative:'They do not live here. Doesn’t Maya live nearby? — вопрос с оттенком ожидания.',
  question:'Where does Maya live?',
  exception:'Кто совершает действие: Who lives upstairs? Здесь who само является подлежащим.',
  mistake:'Where does she lives? → Where does she live? Окончание уже отражено в does.',
  comparison:'Are they at home? использует be. Do they work from home? использует do.',
  dialect:'Для обладания встречаются Have you got a key? и Do you have a key? Первый вариант особенно привычен в британской речи.'
 },
 {
  id:'articles',title:'Articles: a, an, the',level:'A2',lessonId:'campaign-7-5',related:['quantifiers','be'],
  rule:'A/an вводит один предмет как представителя класса. The указывает на конкретный предмет, который можно определить по ситуации.',
  formula:'a/an + исчисляемое в единственном числе; the + определимое существительное.',
  example:'I bought a lamp. The lamp has a blue shade.',
  negative:'I didn’t buy the lamp by the window.',
  question:'Is there a lamp on the desk?',
  exception:'Выбор a/an зависит от звука: a university, an hour.',
  mistake:'She is teacher → She is a teacher. Профессия здесь представлена одним исчисляемым существительным.',
  comparison:'Dogs need exercise — собаки вообще. The dogs need exercise — речь о конкретных собаках.',
  dialect:'О госпитализированном человеке британцы обычно говорят in hospital, американцы — in the hospital.'
 },
 {
  id:'quantifiers',title:'Quantifiers: much, many, some, any',level:'A2',lessonId:'campaign-7-4',related:['articles','questions'],
  rule:'Выражение количества зависит от того, можно ли считать предметы по отдельности.',
  formula:'many / a few + исчисляемое во множественном числе; much / a little + неисчисляемое.',
  example:'We have a few chairs and a little space.',
  negative:'We don’t have much time. There aren’t any spare chairs.',
  question:'How many chairs do we need? Would you like some water?',
  exception:'Some естественно в предложении или просьбе, когда ожидается согласие: Could I have some water?',
  mistake:'Many information → much information / a lot of information.',
  comparison:'A few seats подчёркивает, что несколько мест есть. Few seats подчёркивает, что мест мало.',
  dialect:'Основное различие между much и many действует в обоих вариантах английского.'
 },
 {
  id:'perfect',title:'Present Perfect and Past Simple',level:'B1',lessonId:'campaign-1-3',related:['questions','reported'],
  rule:'Present Perfect связывает прошлое с настоящим: ключ потерян и его сейчас нет. Past Simple помещает событие в законченную прошлую ситуацию.',
  formula:'Present Perfect: have/has + V3. Past Simple: V2 или -ed.',
  example:'I have lost my key. I left it at the café yesterday.',
  negative:'I haven’t found my key yet. I didn’t find it yesterday.',
  question:'Have you seen my key? When did you last see it?',
  exception:'Today может быть ещё открытым периодом: I’ve called twice today.',
  mistake:'I have seen her yesterday → I saw her yesterday. Yesterday задаёт завершённый период.',
  comparison:'I’ve lived here for ten years обычно предполагает, что я всё ещё здесь. I lived there for ten years описывает прошлый период.',
  dialect:'С already, just и yet британская речь часто предпочитает Present Perfect. В американской речи также обычен Past Simple: Did you eat yet?'
 },
 {
  id:'conditionals',title:'Second and Third Conditionals',level:'B2',lessonId:'campaign-2-1',related:['perfect','hedging'],
  rule:'Второй тип описывает гипотезу о настоящем или будущем. Третий представляет прошлое, которое уже не изменить.',
  formula:'If + Past Simple, would + V1. If + had + V3, would have + V3.',
  example:'If I had more time, I would stay. If I had left earlier, I would have caught the train.',
  negative:'If we hadn’t stopped, we wouldn’t have missed the train.',
  question:'What would you do if the shop closed early?',
  exception:'В смешанном условии прошлое условие может иметь результат сейчас: If we had booked, we would be inside now.',
  mistake:'If I would have known → If I had known. Для этой гипотезы would стоит в части с результатом.',
  comparison:'If we leave now, we’ll make it показывает реальную возможность. If we left now, we would make it подаёт уход как гипотезу.',
  dialect:'В формальной речи обоих вариантов If I were сохраняет гипотетический оттенок. If I was часто встречается в разговоре.'
 },
 {
  id:'passive',title:'Passive Voice',level:'B2',lessonId:'campaign-2-2',related:['perfect','inversion'],
  rule:'Поставь результат или объект действия на первое место, если исполнитель неизвестен, очевиден или менее важен.',
  formula:'Подлежащее + be в нужном времени + V3 (+ by + исполнитель).',
  example:'The door was repaired yesterday. Two copies have been printed.',
  negative:'The door hasn’t been repaired yet.',
  question:'When will the door be repaired?',
  exception:'У happen нет прямого дополнения. Поэтому What happened? остаётся в активе.',
  mistake:'The door was repair → The door was repaired. После be нужна форма V3.',
  comparison:'The technician fixed the door выделяет исполнителя. The door was fixed выделяет результат.',
  dialect:'В обоих вариантах get-passive вроде He got promoted обычно разговорнее be-passive.'
 },
 {
  id:'reported',title:'Reported Speech and Questions',level:'B2',lessonId:'campaign-2-3',related:['questions','perfect'],
  rule:'Передавая чужой вопрос или высказывание, согласуй местоимения, время и указатели места со своей точкой зрения.',
  formula:'said (that) + утверждение; asked + if/whether или вопросительное слово + подлежащее + глагол.',
  example:'“I’m waiting.” → She said she was waiting. “Are you ready?” → She asked if I was ready.',
  negative:'He said he hadn’t received the message.',
  question:'“Where do you live?” → She asked where I lived.',
  exception:'Если сказанное всё ещё актуально, сдвиг времени может быть необязателен: He said he lives nearby.',
  mistake:'She asked where did I live → She asked where I lived. Косвенный вопрос сохраняет прямой порядок слов.',
  comparison:'She told me the meeting was cancelled указывает адресата после told. She said the meeting was cancelled передаёт содержание без адресата.',
  dialect:'Порядок слов в косвенном вопросе одинаков в британском и американском английском.'
 },
 {
  id:'inversion',title:'Inversion after negative adverbials',level:'C1',lessonId:'campaign-3-0',related:['questions','passive'],
  rule:'В формальном или выразительном стиле вынеси отрицательное наречие в начало и поставь вспомогательный глагол перед подлежащим.',
  formula:'Never / rarely / not until … + вспомогательный глагол + подлежащее + смысловой глагол.',
  example:'Never have I seen such a clear explanation.',
  negative:'Not until Friday did they receive a reply.',
  question:'Have you ever seen such a clear explanation? Вопрос похож по порядку слов, но выполняет другую задачу.',
  exception:'После Not until инверсия относится к главной части: Not until the rain stopped did we leave.',
  mistake:'Never I have seen → Never have I seen.',
  comparison:'I have never seen it — нейтральное утверждение. Never have I seen it — выразительное выделение.',
  dialect:'Эта инверсия доступна в обоих вариантах английского и связана прежде всего с регистром.'
 },
 {
  id:'hedging',title:'Hedging and cautious claims',level:'C2',lessonId:'campaign-5-0',related:['conditionals','passive'],
  rule:'Соразмерь уверенность с доказательствами. Используй модальный глагол или языковую рамку, которая показывает источник и предел вывода.',
  formula:'may/might + V1; evidence suggests (that) + предложение; seems to + V1.',
  example:'The figures suggest that demand may be rising.',
  negative:'The figures do not necessarily imply that the policy worked.',
  question:'Might the change reflect seasonal demand?',
  exception:'Когда связь установлена, лишняя осторожность может скрыть результат. Уточни, какая именно часть вывода остаётся неопределённой.',
  mistake:'It might perhaps possibly indicate → It might indicate. Одного ясного маркера часто достаточно.',
  comparison:'It cannot be true отвергает возможность. It may not be true оставляет вопрос открытым.',
  dialect:'May, might и suggest употребляются в обоих вариантах. Выбор зависит от уверенности, жанра и контекста.'
 }
];
