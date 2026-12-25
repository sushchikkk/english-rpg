// Original prompts. Keys match the construction used by Architecture's error mapping.
export const recallExpansion = {
 'architecture-perfect-progressive':[
  ['The crew has been working since dawn. → Сделай общий вопрос.','Has the crew been working since dawn?','В вопрос выносится has. Форма been working сохраняется.'],
  ['They have been looking for the lost dog all morning. → Сделай общий вопрос.','Have they been looking for the lost dog all morning?','Перед подлежащим ставится have, затем остаётся been + V-ing.']
 ],
 'architecture-be-question':[
  ['Your hands are cold. → Сделай общий вопрос.','Are your hands cold?','Are ставится перед подлежащим your hands.'],
  ['The soup is hot. → Сделай общий вопрос.','Is the soup hot?','В вопросе с be переставь is перед the soup.']
 ],
 'architecture-polite-request':[
  ['Попроси передать соль. Начни с Could you и используй pass me the salt + please в конце.','Could you pass me the salt, please?','Could you + начальная форма pass образует вежливую просьбу.'],
  ['Вежливо попроси закрыть окно. Начни с Could you, используй close the window и please в конце.','Could you close the window, please?','После could не нужен to. Please в конце смягчает просьбу.']
 ],
 'architecture-reported-where':[
  ['“Where did you leave the spare key?” → Перескажи: He asked me where… Используй Past Perfect для leave.','He asked me where I had left the spare key.','После where нужен прямой порядок I had left, без did.'],
  ['“Where did you buy that lamp?” → Перескажи: She asked me where… Используй Past Perfect для buy.','She asked me where I had bought that lamp.','В косвенном вопросе I стоит перед had bought.']
 ],
 'architecture-reported-request':[
  ['“Put the bags by the door,” Mia said to us. → Начни с Mia told us.','Mia told us to put the bags by the door.','Переданная команда: told + us + to put.'],
  ['“Turn off the oven,” he said to me. → Начни с He told me.','He told me to turn off the oven.','Ставь to перед turn off после told me.']
 ],
 'architecture-participle-passive':[
  ['The parcel that was left at reception is mine. → Убери that was.','The parcel left at reception is mine.','Посылку оставили, поэтому оставь пассивное причастие left.'],
  ['The seats that were reserved for our group are near the stage. → Убери that were.','The seats reserved for our group are near the stage.','Reserved описывает места, которые кто-то забронировал.']
 ],
 'architecture-participle-perfect':[
  ['After he had packed his bag, he checked the weather. → Начни с Having.','Having packed his bag, he checked the weather.','Having + V3 показывает, что сумку собрали раньше.'],
  ['After she had fed the dog, she left for work. → Начни с Having.','Having fed the dog, she left for work.','Fed — третья форма feed. Оба действия выполняет she.']
 ],
 'architecture-relative-nondefining':[
  ['My aunt teaches chemistry. She lives upstairs. → Начни с My aunt, who lives upstairs.','My aunt, who lives upstairs, teaches chemistry.','Добавочное who lives upstairs выделяется с обеих сторон.'],
  ['Our guide grew up locally. He speaks three languages. → Начни с Our guide, who grew up locally.','Our guide, who grew up locally, speaks three languages.','Who добавляет сведения о человеке, которого уже назвали.']
 ],
 'architecture-participle-dangling':[
  ['Climbing the stairs, the lights startled Ben. → Исправь оборот: сохрани Climbing the stairs, начни главную часть с Ben и используй was startled by.','Climbing the stairs, Ben was startled by the lights.','По лестнице идёт Ben. Он должен быть подлежащим главной части.'],
  ['Searching the attic, the dust made Lina sneeze. → Исправь оборот: сохрани Searching the attic, начни главную часть с Lina и используй sneezed because of.','Searching the attic, Lina sneezed because of the dust.','Searching относится к Lina, поэтому именно она начинает главную часть.']
 ],
 'architecture-participle-perfect-passive':[
  ['After we had been told about the closure, we left. → Начни с Having been.','Having been told about the closure, we left.','Нам сообщили раньше, поэтому having been + told.'],
  ['After she had been offered a seat, she thanked the host. → Начни с Having been.','Having been offered a seat, she thanked the host.','She получила предложение. Having been + offered сохраняет пассив и порядок событий.']
 ],
 'architecture-condition-second':[
  ['I do not have a garden, so I cannot grow tomatoes. → Начни с If I had a garden, I could.','If I had a garden, I could grow tomatoes.','Had выражает воображаемую ситуацию сейчас, could — возможный результат.'],
  ['He does not have a camera, so he cannot take pictures. → Начни с If he had a camera, he could.','If he had a camera, he could take pictures.','Вторая часть строится с could + начальная форма take.']
 ],
 'architecture-condition-third':[
  ['They did not check the forecast, so they got wet. → Начни с If they had checked the forecast, they would not.','If they had checked the forecast, they would not have got wet.','Для прошлого результата используй would not have + V3.',
   ['If they had checked the forecast, they would not have gotten wet.']],
  ['I did not set an alarm, so I missed the bus. → Начни с If I had set an alarm, I would not.','If I had set an alarm, I would not have missed the bus.','Если условие относится к нереальному прошлому, результат строится с would have + missed.']
 ],
 'architecture-inversion-rarely':[
  ['We rarely see foxes here. → Начни с Rarely.','Rarely do we see foxes here.','После Rarely в начале предложения нужен порядок do + we + see.'],
  ['She rarely takes the tram. → Начни с Rarely.','Rarely does she take the tram.','При инверсии does переносит показатель третьего лица, поэтому далее take.']
 ],
 'architecture-cleft-subject':[
  ['Ravi fixed the printer. → Выдели Ravi и начни с It was Ravi.','It was Ravi who fixed the printer.','После выделенного человека подходят who или that.',
   ['It was Ravi that fixed the printer.']],
  ['Mina found the missing map. → Выдели Mina и начни с It was Mina.','It was Mina who found the missing map.','It was + Mina + who/that выделяет исполнителя.',
   ['It was Mina that found the missing map.']]
 ],
 'architecture-agreement':[
  ['The number of delayed flights has fallen. → Сделай общий вопрос.','Has the number of delayed flights fallen?','Сказуемое согласуется с the number, поэтому has.'],
  ['The number of evening classes has doubled. → Сделай общий вопрос.','Has the number of evening classes doubled?','Главное слово number в единственном числе. В вопросе has идёт первым.']
 ]
};
