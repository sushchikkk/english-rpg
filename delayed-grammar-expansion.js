// Original prompts. Keys match the construction used by Architecture's error mapping.
export const recallExpansion = {
 'architecture-foundation-be':[
  ['Скажи «Мой сосед — водитель автобуса». Используй My neighbour и a bus driver.',
   'My neighbour is a bus driver.','My neighbour — один человек, поэтому is.',['My neighbor is a bus driver.']],
  ['Скажи «Моя кузина — медсестра». Используй My cousin и a nurse.',
   'My cousin is a nurse.','В описании профессии нужен глагол is.']
 ],
 'architecture-foundation-does':[
  ['Her brother plays tennis. → Сделай общий вопрос.','Does her brother play tennis?','После does используй V1 play.'],
  ['The café serves lunch. → Сделай общий вопрос.','Does the café serve lunch?','Does перед подлежащим, serve без -s.',['Does the cafe serve lunch?']]
 ],
 'architecture-foundation-negative':[
  ['He drinks coffee in the evening. → Сделай отрицание.','He does not drink coffee in the evening.','Does not + начальная форма drink.'],
  ['Lina works on Saturdays. → Сделай отрицание.','Lina does not work on Saturdays.','После does not у work нет окончания -s.']
 ],
 'architecture-foundation-progressive':[
  ['Скажи «Смотри! Кошка забирается на дерево». Используй Look, the cat и climb the tree.',
   'Look! The cat is climbing the tree.','Для одного животного: is + climbing.'],
  ['Скажи «Прямо сейчас я режу хлеб». Начни с Right now, I и используй cut the bread.',
   'Right now, I am cutting the bread.','Am + cutting. В cutting буква t удваивается.',['Right now, I’m cutting the bread.']]
 ],
 'architecture-foundation-did':[
  ['You found the receipt. → Сделай отрицание.','You did not find the receipt.','Прошлое выражает did, поэтому found меняется на find.'],
  ['Omar sent the parcel. → Сделай общий вопрос.','Did Omar send the parcel?','Did перед подлежащим, затем начальная форма send.']
 ],
 'architecture-foundation-an':[
  ['Скажи «Мы ждали час», используя We waited и hour.','We waited an hour.','В hour звук h не произносится, поэтому нужен an.',['We waited for an hour.']],
  ['Скажи «Она купила подержанный автомобиль», используя She bought и used car.',
   'She bought a used car.','Used начинается со звука /j/, поэтому ставим a.']
 ],
 'architecture-foundation-the':[
  ['I saw a dog by the gate. Скажи «Собака была мокрой», используя dog и wet.',
   'The dog was wet.','Теперь понятно, о какой собаке речь, поэтому нужен the.'],
  ['We found a key in the kitchen. Скажи «Ключ был маленьким», используя key и small.',
   'The key was small.','The key отсылает к уже упомянутому ключу.']
 ],
 'architecture-foundation-must-not':[
  ['Запрети открывать это окно. Используй You и open this window, вырази запрет с must.',
   'You must not open this window.','Must not означает запрет, затем V1 open.'],
  ['Запрети парковаться здесь. Используй You и park here, вырази запрет с must.',
   'You must not park here.','Must not или mustn’t перед park.']
 ],
 'architecture-foundation-no-need':[
  ['Скажи «Тебе необязательно брать полотенце». Используй You, have to и bring a towel.',
   'You do not have to bring a towel.','Do not have to — можно взять, но это необязательно.'],
  ['Скажи «Тебе необязательно подписывать форму». Используй You, have to и sign the form.',
   'You do not have to sign the form.','Don’t have to означает, что обязанности нет.']
 ],
 'architecture-foundation-time':[
  ['Скажи «Фильм начинается в шесть в субботу». Используй The film starts, six и Saturday.',
   'The film starts at six on Saturday.','At с точным временем; on с днём.'],
  ['Скажи «Урок заканчивается в пять в среду». Используй The lesson ends, five и Wednesday.',
   'The lesson ends at five on Wednesday.','At five указывает на час, on Wednesday на день.']
 ],
 'architecture-foundation-gerund':[
  ['Скажи «Ей нравится готовить суп», используя She enjoys и cook soup.',
   'She enjoys cooking soup.','После enjoys ставим cooking.'],
  ['Скажи «Им нравится смотреть старые фильмы», используя They enjoy и watch old films.',
   'They enjoy watching old films.','Enjoy требует форму watching.',['They enjoy watching old movies.']]
 ],
 'architecture-foundation-infinitive':[
  ['Скажи «Он решил отправить письмо». Используй He decided и send the letter.',
   'He decided to send the letter.','Decided + to + начальная форма send.'],
  ['Скажи «Они решили взять такси». Используй They decided и take a taxi.',
   'They decided to take a taxi.','После decided используй to take.']
 ],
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
