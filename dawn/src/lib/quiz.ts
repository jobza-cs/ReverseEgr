import { habitById, journeyById, type Habit, type Journey, type Slot } from './data';

export type Option = { id: string; label: string; emoji?: string };
export type Step =
  | { kind: 'single' | 'multi'; id: string; title: string; subtitle?: string; options: Option[] }
  | { kind: 'name'; id: 'name'; title: string; subtitle?: string }
  | { kind: 'fact'; id: string; emoji: string; title: string; body: string; stat?: string }
  | { kind: 'contract'; id: 'contract' }
  | { kind: 'loading'; id: 'loading' };

export type Answers = Record<string, string | string[]>;

export const STEPS: Step[] = [
  { kind: 'multi', id: 'goals', title: 'What would you like to change?', subtitle: 'Pick everything that matters to you.',
    options: [
      { id: 'energy', label: 'Feel more energized', emoji: '⚡' },
      { id: 'sleep', label: 'Sleep better', emoji: '🌙' },
      { id: 'focus', label: 'Focus and get things done', emoji: '🎯' },
      { id: 'move', label: 'Move more and feel fit', emoji: '🏃' },
      { id: 'calm', label: 'Feel calmer, less stressed', emoji: '🧘' },
      { id: 'selfcare', label: 'Take better care of myself', emoji: '💖' },
    ] },
  { kind: 'fact', id: 'fact-small', emoji: '🌱', title: 'Big changes start very small',
    body: 'Trying to change everything at once is the most common reason routines fail. Dawn adds one tiny habit at a time and only adds the next one when the last one sticks.' },
  { kind: 'name', id: 'name', title: 'What should we call you?', subtitle: 'Your plan will be made for you.' },
  { kind: 'single', id: 'age', title: 'How old are you?',
    options: [{ id: '18', label: '18–24' }, { id: '25', label: '25–34' }, { id: '35', label: '35–44' }, { id: '45', label: '45–54' }, { id: '55', label: '55+' }] },
  { kind: 'single', id: 'sleep', title: 'How much sleep do you usually get?',
    options: [{ id: 'lt5', label: 'Less than 5 hours', emoji: '😵' }, { id: '5-6', label: '5–6 hours', emoji: '🥱' }, { id: '7-8', label: '7–8 hours', emoji: '🙂' }, { id: 'gt8', label: 'More than 8 hours', emoji: '😴' }] },
  { kind: 'single', id: 'rested', title: 'Do you wake up feeling rested?',
    options: [{ id: 'yes', label: 'Yes, most days', emoji: '🌞' }, { id: 'some', label: 'Sometimes', emoji: '⛅' }, { id: 'no', label: 'Rarely', emoji: '🌧️' }] },
  { kind: 'single', id: 'wake', title: 'What time do you usually wake up?',
    options: [{ id: '5', label: 'Before 6:00' }, { id: '6', label: '6:00 – 7:00' }, { id: '7', label: '7:00 – 8:00' }, { id: '8', label: '8:00 – 9:00' }, { id: '9', label: 'After 9:00' }] },
  { kind: 'single', id: 'time', title: 'How much time do you have in the morning for yourself?',
    options: [{ id: '5', label: '5 minutes', emoji: '⏱️' }, { id: '15', label: '15 minutes', emoji: '☕' }, { id: '30', label: '30 minutes', emoji: '🧘' }, { id: '60', label: 'An hour or more', emoji: '🌅' }] },
  { kind: 'single', id: 'energy', title: 'How is your energy during the day?',
    options: [{ id: 'low', label: 'Low most of the day', emoji: '🪫' }, { id: 'crash', label: 'I crash in the afternoon', emoji: '📉' }, { id: 'wave', label: 'Up and down', emoji: '〰️' }, { id: 'high', label: 'Pretty high', emoji: '🔋' }] },
  { kind: 'fact', id: 'fact-time', emoji: '📈', title: 'Habits take time, and that is okay',
    stat: '66 days',
    body: 'In a University College London study, a new daily habit took 66 days on average to become automatic. Missing a single day did not undo the progress. Consistency matters more than perfection.' },
  { kind: 'single', id: 'active', title: 'How happy are you with how active you are?',
    options: [{ id: 'very', label: 'Very happy', emoji: '💪' }, { id: 'some', label: 'Somewhat', emoji: '🙂' }, { id: 'not', label: 'Not really', emoji: '😕' }, { id: 'none', label: 'Not at all', emoji: '🛋️' }] },
  { kind: 'single', id: 'future', title: 'How often do you think about your future self?',
    options: [{ id: 'rare', label: 'Rarely' }, { id: 'some', label: 'Sometimes' }, { id: 'often', label: 'Often' }, { id: 'always', label: 'All the time' }] },
  { kind: 'multi', id: 'obstacles', title: 'What usually gets in your way?', subtitle: 'Be honest. We will plan around it.',
    options: [
      { id: 'phone', label: 'Scrolling my phone', emoji: '📱' },
      { id: 'motivation', label: 'Losing motivation', emoji: '🫠' },
      { id: 'time', label: 'Not enough time', emoji: '⏳' },
      { id: 'stress', label: 'Stress', emoji: '😮‍💨' },
      { id: 'forget', label: 'I forget', emoji: '🤔' },
      { id: 'sleep', label: 'Bad sleep', emoji: '🛌' },
    ] },
  { kind: 'fact', id: 'fact-story', emoji: '✉️', title: 'You will not do this alone',
    body: 'Each step of your journey comes with a short letter that explains why it works. Rituals guide you habit by habit, with a timer, so you never have to think about what comes next.' },
  { kind: 'contract', id: 'contract' },
  { kind: 'loading', id: 'loading' },
];

export const isAnswered = (step: Step, a: Answers) => {
  if (step.kind === 'single') return typeof a[step.id] === 'string';
  if (step.kind === 'multi') return Array.isArray(a[step.id]) && (a[step.id] as string[]).length > 0;
  if (step.kind === 'name') return typeof a.name === 'string' && a.name.trim().length > 0;
  return true;
};

const arr = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []);

export type Plan = {
  journey: Journey;
  routine: Record<Slot, string[]>;
  ritualTime: string;
  morningMinutes: number;
  insights: { emoji: string; title: string; body: string }[];
  focusAreas: string[];
};

const JOURNEY_FOR_GOAL: Record<string, string> = {
  energy: 'spark', sleep: 'winddown', focus: 'clear', move: 'move', calm: 'kind', selfcare: 'kind',
};

export function buildPlan(a: Answers): Plan {
  const goals = arr(a.goals);
  let primary = goals[0] ?? 'energy';
  // Bad sleep outweighs a generic energy goal: fix the night first.
  if ((a.sleep === 'lt5' || a.rested === 'no') && goals.includes('sleep')) primary = 'sleep';
  const journey = journeyById(JOURNEY_FOR_GOAL[primary] ?? 'spark');

  // The routine starts with the journey's first habit only, plus "celebrate".
  const first = journey.steps.find((s) => s.kind === 'habit');
  const routine: Record<Slot, string[]> = { morning: [], afternoon: [], evening: [] };
  if (first && first.kind === 'habit') {
    const h = habitById(first.habit) as Habit;
    routine[h.slot].push(h.id);
  }

  const wake = Number(a.wake ?? 7);
  const ritualTime = `${Math.min(Math.max(wake, 5), 10)}:${wake <= 5 ? '45' : '15'}`;
  const morningMinutes = Number(a.time ?? 15);

  const insights: Plan['insights'] = [];
  if (a.sleep === 'lt5' || a.sleep === '5-6')
    insights.push({ emoji: '🌙', title: 'Your sleep is running short', body: 'Most adults need 7 to 9 hours. A fixed bedtime and a screen curfew are the quickest wins.' });
  if (a.energy === 'crash' || a.energy === 'low')
    insights.push({ emoji: '⚡', title: 'Your energy dips are fixable', body: 'Water, morning light and a real breakfast steady your energy more than another coffee does.' });
  if (arr(a.obstacles).includes('phone'))
    insights.push({ emoji: '📱', title: 'Your phone is the first thing you reach for', body: 'Your ritual starts before the phone does. Put it out of reach of the bed tonight.' });
  if (arr(a.obstacles).includes('forget'))
    insights.push({ emoji: '🔗', title: 'You will stack habits, not remember them', body: 'Each new habit is tied to one you already do, so the old habit reminds you of the new one.' });
  if (morningMinutes <= 5)
    insights.push({ emoji: '⏱️', title: 'Five minutes is enough to start', body: 'Your first habit takes one minute. We will grow it only as fast as your mornings allow.' });
  if (a.active === 'not' || a.active === 'none')
    insights.push({ emoji: '🏃', title: 'Movement will come gently', body: 'We start with five minutes of movement, not a workout plan. Showing up is the habit.' });
  if (insights.length < 2)
    insights.push({ emoji: '🌱', title: 'You already have a good base', body: 'We will build on what works and add one small habit at a time.' });

  const labels: Record<string, string> = { energy: 'Energy', sleep: 'Sleep', focus: 'Focus', move: 'Fitness', calm: 'Calm', selfcare: 'Self-care' };
  return { journey, routine, ritualTime, morningMinutes, insights: insights.slice(0, 3), focusAreas: goals.map((g) => labels[g] ?? g) };
}
