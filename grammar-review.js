import {localDay} from './universe-engine.js';

export const reviewIntervals = [1, 2, 4, 7, 14, 30, 60, 90];

export function addReviewDays(timestamp, days) {
 const date = new Date(timestamp);
 date.setDate(date.getDate() + days);
 return date.getTime();
}

// The server provides exam evidence. Same-day retries cannot advance the interval.
export function examReview(attempts, now = Date.now()) {
 const history = attempts.filter(a => {
  const date = Date.parse(a.created_at);
  return Number.isFinite(date) && date <= now && Number(a.total) > 0;
 }).sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
 let step = -1;
 let dueAt = null;
 let creditDay = '';
 for (const attempt of history) {
  const date = Date.parse(attempt.created_at);
  const day = localDay(date);
  if (!attempt.passed || Number(attempt.score) !== Number(attempt.total)) {
   step = -1;
   dueAt = addReviewDays(date, 1);
   // A correction on the same day is useful, but is not delayed recall.
   creditDay = day;
  } else if (day !== creditDay && (step < 0 || day >= localDay(dueAt))) {
   step = Math.min(step + 1, reviewIntervals.length - 1);
   dueAt = addReviewDays(date, reviewIntervals[step]);
   creditDay = day;
  }
 }
 const last = history.at(-1) ?? null;
 const weak = !!last && (!last.passed || Number(last.score) !== Number(last.total));
 return {
  last, dueAt, weak, interval: dueAt === null ? null : reviewIntervals[Math.max(0, step)],
  credits: step + 1,
  timing: dueAt === null ? 'new' : localDay(dueAt) < localDay(now) ? 'overdue'
   : localDay(dueAt) === localDay(now) ? 'today' : 'upcoming'
 };
}

// Older attempts without flags are ignored. They cannot prove an error or its repair.
export function questionHistory(lesson, attempts, now = Date.now()) {
 const byIndex = new Map();
 // Sort a copy: only chronological, non-future attempts with the matching question count are evidence.
 const history = attempts.filter(attempt => {
  const date=Date.parse(attempt?.created_at);
  return Number.isFinite(date) && date<=now && Array.isArray(attempt?.correct_flags)
   && attempt.correct_flags.length===lesson.questions.length;
 }).sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at));
 for (const attempt of history) {
  attempt.correct_flags.forEach((correct, index) => {
   const question = lesson.questions[index];
   if (!question || typeof correct !== 'boolean') return;
   const entry = byIndex.get(index) ?? {
    id: lesson.id + ':' + index, question, mistakes: 0, successes: 0,
    unresolved: correct === false, date: attempt.created_at
   };
   if (correct) entry.successes++;
   else {
    entry.mistakes++;
    if (entry.mistakes === 1) {
     const answer=attempt.selected_answers?.[index];
     entry.answer = Number.isInteger(answer)&&answer>=0&&answer<question.choices.length?question.choices[answer]:undefined;
     entry.lastErrorAt = attempt.created_at;
    }
   }
   byIndex.set(index, entry);
  });
 }
 return [...byIndex.values()].filter(entry => entry.mistakes);
}

export function reviewPriority(a, b) {
 return Number(b.m.weak) - Number(a.m.weak)
  || (a.m.dueAt ?? Infinity) - (b.m.dueAt ?? Infinity)
  || a.l.id.localeCompare(b.l.id);
}
