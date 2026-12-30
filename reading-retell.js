// A length guide only: neither English quality nor comprehension is graded here.
const ranges={'A0':[15,25],'A0–A1':[15,30],A1:[20,40],A2:[40,70],B1:[60,100],B2:[80,130],C1:[100,160],C2:[120,180],'C2+':[120,180]};
export function retellWordCount(value){
 return (String(value??'').match(/[\p{L}\p{N}]+(?:['’\-\u2011][\p{L}\p{N}]+)*/gu)||[]).length;
}
export function retellGuide(item){
 const level=item?.level||'B1';
 const [low,high]=ranges[level]||ranges.B1;
 const sourceLength=retellWordCount(item?.text);
 // In a short passage, the recommended range should not demand padding.
 const max=Math.min(high,Math.max(8,Math.floor(sourceLength*.75)));
 const min=Math.min(low,Math.max(5,Math.round(max*.6)));
 const advanced=['B2','C1','C2','C2+'].includes(level);
 return {min,max,steps:advanced?[
  'Сформулируй главную мысль своими словами.',
  'Назови ключевые детали и свяжи их с выводом.',
  'Отдели факты текста от предположений или собственной оценки.'
 ]:[
  'Кто или о чём этот текст?',
  'Что произошло или в чём главная мысль?',
  'Чем всё закончилось или какой вывод следует из текста?'
 ]};
}
export function retellLengthLabel(value,guide){
 return 'Слов: '+retellWordCount(value)+' · ориентир '+guide.min+'–'+guide.max+' (не оценка качества)';
}
