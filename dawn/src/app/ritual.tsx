import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { Button, C, haptic, Sky } from '@/components/ui';
import { habitById, SLOT_META, SLOTS, type Slot } from '@/lib/data';
import { todayKey, useStore } from '@/lib/store';

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const CHEERS = ['Beautiful.', 'One more win.', 'Look at you go.', 'That is how it is done.', 'Small step, real progress.'];

export default function RitualPlayer() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ slot?: string }>();
  const slot: Slot = SLOTS.includes(params.slot as Slot) ? (params.slot as Slot) : 'morning';
  const { state, toggleDone } = useStore();
  const habits = useMemo(() => state.routine[slot].map(habitById).filter((h) => !!h), [state.routine, slot]);
  const doneToday = state.done[todayKey()] ?? [];
  const firstUndone = habits.findIndex((h) => !doneToday.includes(h.id));

  const [i, setI] = useState(firstUndone === -1 ? 0 : firstUndone);
  const [finished, setFinished] = useState(false);
  const [left, setLeft] = useState((habits[i]?.minutes ?? 1) * 60);
  const [running, setRunning] = useState(false);
  const [cheer, setCheer] = useState('');
  const habit = habits[i];
  const total = (habit?.minutes ?? 1) * 60;

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((s) => {
      if (s <= 1) { setRunning(false); haptic('success'); return 0; }
      return s - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [running]);

  const go = (next: number) => {
    setRunning(false);
    if (next >= habits.length) { setFinished(true); return; }
    setI(next);
    setLeft(habits[next].minutes * 60);
  };
  const done = () => {
    if (!habit) return;
    haptic('success');
    if (!doneToday.includes(habit.id)) toggleDone(habit.id);
    setCheer(CHEERS[Math.floor(Math.random() * CHEERS.length)]);
    setTimeout(() => setCheer(''), 1400);
    go(i + 1);
  };

  const R = 96, L = 2 * Math.PI * R;
  const meta = SLOT_META[slot];

  if (finished || !habit) {
    return (
      <Sky>
        <View style={[styles.center, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24 }]}>
          <Text style={{ fontSize: 90 }}>🎉</Text>
          <Text style={styles.bigTitle}>{meta.label} complete</Text>
          <Text style={styles.body}>
            {state.name ? `${state.name}, you` : 'You'} kept your promise today. That is what a routine is: promises kept, one day at a time.
          </Text>
          <Button title="Back to today" onPress={() => router.back()} style={{ alignSelf: 'stretch', marginTop: 32 }} />
        </View>
      </Sky>
    );
  }

  return (
    <Sky>
      <View style={{ flex: 1, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 20, paddingHorizontal: 24 }}>
        <View style={styles.top}>
          <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Close"><Text style={styles.close}>✕</Text></Pressable>
          <Text style={styles.label}>{meta.emoji} {meta.label.toUpperCase()}</Text>
          <Text style={styles.count}>{i + 1}/{habits.length}</Text>
        </View>
        <View style={styles.dots}>
          {habits.map((h, k) => (
            <View key={h.id} style={[styles.dot, { backgroundColor: doneToday.includes(h.id) ? C.gold : k === i ? '#fff' : 'rgba(255,255,255,0.25)' }]} />
          ))}
        </View>

        <View style={styles.center}>
          <View style={{ width: 230, height: 230, alignItems: 'center', justifyContent: 'center' }}>
            <Svg width={230} height={230} style={StyleSheet.absoluteFill}>
              <Circle cx={115} cy={115} r={R} stroke="rgba(255,255,255,0.15)" strokeWidth={8} fill="rgba(255,255,255,0.06)" />
              <Circle cx={115} cy={115} r={R} stroke={C.gold} strokeWidth={8} fill="none" strokeLinecap="round"
                strokeDasharray={`${L} ${L}`} strokeDashoffset={L * (left / total)} transform="rotate(-90 115 115)" />
            </Svg>
            <Text style={{ fontSize: 76 }}>{habit.emoji}</Text>
            <Text style={styles.timer}>{fmt(left)}</Text>
          </View>
          <Text style={styles.bigTitle}>{habit.name}</Text>
          <Text style={styles.body}>{habit.tip}</Text>
          {cheer ? <Text style={styles.cheer}>{cheer}</Text> : null}
        </View>

        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Button title={running ? 'Pause' : left === 0 ? 'Restart timer' : 'Start timer'} variant="ghost" style={{ flex: 1 }}
              onPress={() => { if (left === 0) setLeft(total); setRunning((r) => !r || left === 0); }} />
            <Button title="Skip" variant="ghost" style={{ width: 100 }} onPress={() => go(i + 1)} />
          </View>
          <Button title="Done ✓" onPress={done} />
        </View>
      </View>
    </Sky>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  close: { color: '#fff', fontSize: 22, fontWeight: '700', width: 40 },
  label: { color: 'rgba(255,255,255,0.85)', fontWeight: '900', letterSpacing: 2, fontSize: 12 },
  count: { color: 'rgba(255,255,255,0.7)', width: 40, textAlign: 'right', fontWeight: '700' },
  dots: { flexDirection: 'row', gap: 6, justifyContent: 'center', marginTop: 16 },
  dot: { height: 6, flex: 1, maxWidth: 40, borderRadius: 3 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  timer: { color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 4, fontVariant: ['tabular-nums'] },
  bigTitle: { color: '#fff', fontSize: 30, fontWeight: '900', textAlign: 'center', marginTop: 24 },
  body: { color: 'rgba(255,255,255,0.82)', fontSize: 16, textAlign: 'center', marginTop: 10, lineHeight: 23 },
  cheer: { color: C.gold, fontSize: 18, fontWeight: '800', marginTop: 16 },
});
