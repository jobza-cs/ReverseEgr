import { journeyById } from './data';
import { daysDoneSince, todayKey, type State } from './store';

export function journeyStatus(s: State) {
  const journey = journeyById(s.journey.id);
  const index = Math.min(s.journey.step, journey.steps.length - 1);
  const step = journey.steps[index];
  const needed = step.kind === 'habit' ? step.days : 1;
  const have = step.kind === 'habit' ? Math.min(needed, daysDoneSince(s.done, step.habit, s.journey.stepStartedOn)) : 0;
  return {
    journey,
    index,
    step,
    needed,
    have,
    ready: step.kind === 'habit' ? have >= needed : true,
    finished: s.journey.finished,
    doneToday: step.kind === 'habit' && (s.done[todayKey()] ?? []).includes(step.habit),
  };
}
