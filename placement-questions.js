// Original prompts for choosing practice. Labels describe task difficulty, not learner level.
const rows=[
 ['A1','grammar','My cousins ___ at home today.','are',['is','am'],'Cousins — множественное число, поэтому нужна форма are.','campaign-0-3'],
 ['A1','grammar','___ your sister work on Saturdays?','Does',['Is','Do'],'Для общего вопроса с work и подлежащим your sister нужно does.','campaign-7-0'],
 ['A1','vocabulary','A shop sign says “closed”. What does it mean?','You cannot shop there now.',['The shop is upstairs.','Everything costs less.'],'Closed означает, что магазин сейчас закрыт.','campaign-0-5'],
 ['A1','vocabulary','In British English, a ticket for one trip there and back is a ___ ticket.','return',['single','monthly'],'Return — туда и обратно; single — в одну сторону.','campaign-0-5'],
 ['A2','grammar','First mention: I found ___ old photograph in a drawer.','an',['a','the'],'Фотография впервые упоминается. Old начинается с гласного звука, поэтому an.','campaign-7-5'],
 ['A2','grammar','Where did Ella ___ the keys?','find',['found','finds'],'В вопросе с did смысловой глагол остаётся в начальной форме.','campaign-7-2'],
 ['A2','vocabulary','Could I ___ your umbrella and give it back tomorrow?','borrow',['lend','owe'],'Borrow — взять взаймы; lend — дать взаймы.','campaign-1-6'],
 ['A2','vocabulary','We need to ___ the bus at the next stop to reach the library.','get off',['get on','get back'],'Get off — выйти из транспорта; get on — сесть в него.','campaign-7-8'],
 ['B1','grammar','I haven’t received your message ___.','yet',['still','ago'],'Yet естественно стоит в конце отрицания и означает «ещё».','campaign-1-3'],
 ['B1','grammar','Could you tell me where ___?','the train stops',['does the train stop','stops the train'],'В косвенном вопросе the train стоит перед stops.','campaign-2-3'],
 ['B1','vocabulary','We can’t meet today. Can we ___ it until Friday?','put off',['take up','look after'],'Put off — отложить на более поздний срок.','campaign-2-6'],
 ['B1','vocabulary','We have received no reply. Tomorrow we’ll ___ the supplier a reminder.','send',['make','take'],'Send someone a reminder — отправить кому-то напоминание.','campaign-1-6'],
 ['B2','grammar','If we had checked the address, we ___ the wrong bus.','wouldn’t have taken',['wouldn’t take','hadn’t taken'],'Нереальный результат в прошлом: would not have + V3.','campaign-2-1'],
 ['B2','grammar','The package ___ before the office closed.','had already been collected',['already collected','had already been collecting'],'Посылку забрали раньше закрытия. Нужен Past Perfect Passive.','campaign-2-2'],
 ['B2','vocabulary','We should ___ the costs before choosing a supplier.','weigh up',['run into','hand out'],'Weigh up — взвесить факторы перед принятием решения.','campaign-2-6'],
 ['B2','vocabulary','Her account was ___ with the evidence: it matched every recorded detail.','consistent',['reluctant','liable'],'Consistent with означает «согласуется с».','campaign-3-3'],
 ['C1','grammar','Only after reading the notes ___ the problem.','did I understand',['I understood','I did understood'],'После вынесенного Only after … в главной части нужна инверсия did I understand.','campaign-3-0'],
 ['C1','grammar','Choose the sentence where the person reviewing the file is clearly the researcher.','Having reviewed the file, the researcher signed the form.',['Having reviewed the file, the form was signed.','Having reviewed the file, the lights went out.'],'Действие оборота относится к подлежащему основной части — the researcher.','campaign-4-0'],
 ['C1','vocabulary','This result doesn’t ___ your argument; it shows that one assumption needs checking.','invalidate',['enact','allocate'],'Invalidate — сделать недействительным или опровергнуть обоснованность.','campaign-4-3'],
 ['C1','vocabulary','The figures ___ the need to examine a wider sample: they make that need clearer.','underscore',['overrule','subside'],'Underscore означает «подчеркнуть важность».','campaign-4-3'],
 ['C2','grammar','Choose the version that leaves open the possibility of a real effect.','The decline may not reflect a real effect.',['The decline cannot reflect a real effect.','The decline is bound not to reflect a real effect.'],'May not оставляет отрицательный вариант возможным. Cannot исключает положительный вариант.','campaign-5-0'],
 ['C2','grammar','Choose the sentence that stresses that timing caused the problem.','It was the timing that caused the problem.',['It was the problem that caused the delay.','The timing may have caused a problem.'],'В конструкции It was X that … ударение падает на X; здесь это the timing.','campaign-3-0'],
 ['C2','vocabulary','The change is ___: it matters only if funding is renewed.','contingent on renewal',['at odds with renewal','tantamount to renewal'],'Contingent on означает «зависит от». Фраза не гарантирует продление.','campaign-5-0'],
 ['C2','vocabulary','Their response was ___: it satisfied the immediate demand without addressing the underlying issue.','expedient',['disinterested','immutable'],'Expedient описывает удобное для текущей цели решение, иногда ценой долгосрочной пользы.','campaign-4-3']
];
export const placementQuestions=rows.map(([band,skill,prompt,answer,distractors,why,lesson],i)=>({
 id:'placement-'+(i+1),band,skill,prompt,options:[answer,...distractors],why,lesson
}));
