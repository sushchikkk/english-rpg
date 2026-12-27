// Epoch names from the 20.0 roadmap. Existing chapters retain their lesson IDs and level bands.
const epochNames={
 0:'The Awakening',7:'The First Kingdom',1:'The Frontier',2:'The Great Journey',
 3:'The Empire',4:'The Ascension',5:'The Master Realm',6:'Beyond Mastery'
};

export function chapterGateId(chapter,lessons){
 if(chapter===7)return 'campaign-0-7';
 if(chapter===1)return 'campaign-7-12';
 if(chapter>=2&&chapter<=6)return lessons.find(lesson=>lesson.chapter===chapter-1&&lesson.boss)?.id??null;
 return null;
}

export function buildEpochRoute({order,lessons,passed,isChapterOpen,isLessonOpen,active,ready}){
 const byId=new Map(lessons.map(lesson=>[lesson.id,lesson]));
 return order.map(chapter=>{
  const items=lessons.filter(lesson=>lesson.chapter===chapter);
  const completed=items.filter(lesson=>passed.has(lesson.id)).length;
  const open=isChapterOpen(chapter);
  const status=!ready?'unknown':completed===items.length?'complete':
   !open?'locked':chapter===active?'current':'open';
  return {
   chapter,name:epochNames[chapter],completed,total:items.length,status,
   gate:status==='locked'?byId.get(chapterGateId(chapter,lessons))??null:null,
   next:ready&&open?items.find(lesson=>!passed.has(lesson.id)&&isLessonOpen(lesson)):null
  };
 });
}
