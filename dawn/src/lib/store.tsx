import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { habitById, journeyById, SLOTS, type Slot } from './data';
import type { Answers, Plan } from './quiz';

export type State = {
  onboarded: boolean;
  answers: Answers;
  name: string;
  routine: Record<Slot, string[]>;
  ritualTimes: Record<Slot, string>;
  done: Record<string, string[]>; // date key -> habit ids completed
  journey: { id: string; step: number; stepStartedOn: string; finished: boolean };
};

const KEY = 'dawn:state:v1';
export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const EMPTY: State = {
  onboarded: false,
  answers: {},
  name: '',
  routine: { morning: [], afternoon: [], evening: [] },
  ritualTimes: { morning: '7:15', afternoon: '13:00', evening: '21:30' },
  done: {},
  journey: { id: 'spark', step: 0, stepStartedOn: todayKey(), finished: false },
};

type Ctx = {
  state: State;
  loaded: boolean;
  setAnswers: (answers: Answers) => void;
  finishOnboarding: (plan: Plan) => void;
  toggleDone: (habitId: string, date?: string) => void;
  addHabit: (habitId: string, slot: Slot) => void;
  removeHabit: (habitId: string) => void;
  advanceJourney: () => void;
  startJourney: (id: string) => void;
  reset: () => void;
};

const StoreContext = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(EMPTY);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setState({ ...EMPTY, ...JSON.parse(raw) }))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);
  useEffect(() => {
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state, loaded]);

  const setAnswers = useCallback((answers: Answers) => setState((s) => ({ ...s, answers })), []);

  const finishOnboarding = useCallback((plan: Plan) => {
    setState((s) => ({
      ...EMPTY,
      onboarded: true,
      answers: s.answers,
      name: String(s.answers.name ?? '').trim(),
      routine: plan.routine,
      ritualTimes: { ...EMPTY.ritualTimes, morning: plan.ritualTime },
      journey: { id: plan.journey.id, step: 0, stepStartedOn: todayKey(), finished: false },
    }));
  }, []);

  const toggleDone = useCallback((habitId: string, date = todayKey()) => {
    setState((s) => {
      const list = s.done[date] ?? [];
      const next = list.includes(habitId) ? list.filter((h) => h !== habitId) : [...list, habitId];
      return { ...s, done: { ...s.done, [date]: next } };
    });
  }, []);

  const addHabit = useCallback((habitId: string, slot: Slot) => {
    setState((s) => {
      const routine = { ...s.routine };
      for (const k of SLOTS) routine[k] = routine[k].filter((h) => h !== habitId);
      routine[slot] = [...routine[slot], habitId];
      return { ...s, routine };
    });
  }, []);

  const removeHabit = useCallback((habitId: string) => {
    setState((s) => {
      const routine = { ...s.routine };
      for (const k of SLOTS) routine[k] = routine[k].filter((h) => h !== habitId);
      return { ...s, routine };
    });
  }, []);

  const advanceJourney = useCallback(() => {
    setState((s) => {
      const j = journeyById(s.journey.id);
      const nextIndex = s.journey.step + 1;
      if (nextIndex >= j.steps.length) return { ...s, journey: { ...s.journey, finished: true } };
      const step = j.steps[nextIndex];
      let routine = s.routine;
      if (step.kind === 'habit' && !SLOTS.some((k) => s.routine[k].includes(step.habit))) {
        const h = habitById(step.habit)!;
        routine = { ...s.routine, [h.slot]: [...s.routine[h.slot], h.id] };
      }
      return { ...s, routine, journey: { ...s.journey, step: nextIndex, stepStartedOn: todayKey() } };
    });
  }, []);

  const startJourney = useCallback((id: string) => {
    setState((s) => {
      const j = journeyById(id);
      const first = j.steps[0];
      let routine = s.routine;
      if (first.kind === 'habit' && !SLOTS.some((k) => s.routine[k].includes(first.habit))) {
        const h = habitById(first.habit)!;
        routine = { ...s.routine, [h.slot]: [...s.routine[h.slot], h.id] };
      }
      return { ...s, routine, journey: { id, step: 0, stepStartedOn: todayKey(), finished: false } };
    });
  }, []);

  const reset = useCallback(() => setState(EMPTY), []);

  const value = useMemo(
    () => ({ state, loaded, setAnswers, finishOnboarding, toggleDone, addHabit, removeHabit, advanceJourney, startJourney, reset }),
    [state, loaded, setAnswers, finishOnboarding, toggleDone, addHabit, removeHabit, advanceJourney, startJourney, reset],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

/** Days (from the step's start, inclusive) on which a habit was completed. */
export function daysDoneSince(done: State['done'], habitId: string, since: string) {
  return Object.entries(done).filter(([d, ids]) => d >= since && ids.includes(habitId)).length;
}

/** Consecutive days with at least one completed habit, counting back from today (or yesterday). */
export function streak(done: State['done']) {
  const d = new Date();
  if (!(done[todayKey(d)]?.length)) d.setDate(d.getDate() - 1);
  let n = 0;
  while (done[todayKey(d)]?.length) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
