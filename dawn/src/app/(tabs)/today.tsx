import { Link, router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, Card, haptic, Progress } from '@/components/ui';
import { habitById, SLOT_META, SLOTS, type Slot } from '@/lib/data';
import { journeyStatus } from '@/lib/journey';
import { streak, todayKey, useStore } from '@/lib/store';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export default function Today() {
  const insets = useSafeAreaInsets();
  const { state, toggleDone } = useStore();
  const doneToday = state.done[todayKey()] ?? [];
  const js = journeyStatus(state);
  const s = streak(state.done);
  const all = SLOTS.flatMap((k) => state.routine[k]);
  const pct = all.length ? all.filter((h) => doneToday.includes(h)).length / all.length : 0;

  return (
    <ScrollView style={{ backgroundColor: C.cream }} contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 40, paddingHorizontal: 18, gap: 16 }}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.date}>{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</Text>
          <Text style={styles.hello}>{greeting()}{state.name ? `, ${state.name}` : ''}</Text>
        </View>
        <View style={styles.streak}>
          <Text style={{ fontSize: 18 }}>🔥</Text>
          <Text style={styles.streakNum}>{s}</Text>
        </View>
      </View>

      <View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
          <Text style={styles.dayLabel}>Today’s progress</Text>
          <Text style={styles.dayLabel}>{Math.round(pct * 100)}%</Text>
        </View>
        <Progress value={pct} color={C.green} track={C.line} />
      </View>

      <Link href="/step" asChild>
        <Pressable>
          <LinearGradient colors={js.journey.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.journey}>
            <Text style={styles.jKicker}>{js.journey.emoji} {js.journey.name.toUpperCase()} · STEP {js.index + 1} OF {js.journey.steps.length}</Text>
            <Text style={styles.jTitle}>{js.finished ? 'Journey complete! 🎉' : js.step.title}</Text>
            {!js.finished && (
              <>
                {js.step.kind === 'habit' ? (
                  <View style={{ marginTop: 14 }}>
                    <Progress value={js.have / js.needed} color="#fff" track="rgba(255,255,255,0.3)" />
                    <Text style={styles.jMeta}>
                      {js.ready ? 'Ready! Tap to unlock your next step' : `${js.have} of ${js.needed} days · ${habitById(js.step.habit)?.name}`}
                    </Text>
                  </View>
                ) : (
                  <Text style={styles.jMeta}>One-time task · tap to read and complete</Text>
                )}
                <View style={styles.letterBtn}><Text style={styles.letterText}>✉️  Read your letter</Text></View>
              </>
            )}
          </LinearGradient>
        </Pressable>
      </Link>

      {SLOTS.map((slot) => (
        <Ritual key={slot} slot={slot} ids={state.routine[slot]} time={state.ritualTimes[slot]} done={doneToday}
          onToggle={(id) => { haptic(); toggleDone(id); }} />
      ))}
    </ScrollView>
  );
}

function Ritual({ slot, ids, time, done, onToggle }: { slot: Slot; ids: string[]; time: string; done: string[]; onToggle: (id: string) => void }) {
    const meta = SLOT_META[slot];
    const count = ids.filter((id) => done.includes(id)).length;
    const minutes = ids.reduce((m, id) => m + (habitById(id)?.minutes ?? 0), 0);
    return (
      <Card>
        <View style={styles.ritualHead}>
          <View style={[styles.slotIcon, { backgroundColor: meta.color + '22' }]}><Text style={{ fontSize: 22 }}>{meta.emoji}</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.ritualName}>{meta.label}</Text>
            <Text style={styles.ritualMeta}>
              {time} · {ids.length} habit{ids.length === 1 ? '' : 's'} · {minutes} min
            </Text>
          </View>
          {ids.length > 0 && (
            <Pressable
              accessibilityLabel={`Play ${meta.label}`}
              onPress={() => router.push({ pathname: '/ritual', params: { slot } })}
              style={[styles.play, { backgroundColor: count === ids.length ? C.green : meta.color }]}>
              <Text style={styles.playText}>{count === ids.length ? '✓' : '▶'}</Text>
            </Pressable>
          )}
        </View>
        {ids.length === 0 ? (
          <Link href="/habits" asChild>
            <Pressable style={styles.empty}><Text style={styles.emptyText}>+ Add a habit to this ritual</Text></Pressable>
          </Link>
        ) : (
          <View style={{ marginTop: 10 }}>
            {ids.map((id) => {
              const h = habitById(id);
              if (!h) return null;
              const on = done.includes(id);
              return (
                <Pressable key={id} onPress={() => onToggle(id)} style={styles.habit} accessibilityRole="checkbox" accessibilityState={{ checked: on }}>
                  <Text style={{ fontSize: 22 }}>{h.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.habitName, on && styles.habitDone]}>{h.name}</Text>
                    <Text style={styles.habitMin}>{h.minutes} min</Text>
                  </View>
                  <View style={[styles.box, on && { backgroundColor: C.green, borderColor: C.green }]}>
                    {on && <Text style={{ color: '#fff', fontWeight: '900' }}>✓</Text>}
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </Card>
    );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center' },
  date: { color: C.muted, fontSize: 14, fontWeight: '600' },
  hello: { color: C.ink, fontSize: 28, fontWeight: '900', marginTop: 2 },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#fff', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18 },
  streakNum: { color: C.ink, fontWeight: '900', fontSize: 17 },
  dayLabel: { color: C.muted, fontWeight: '700', fontSize: 13 },
  journey: { borderRadius: 24, padding: 20 },
  jKicker: { color: 'rgba(255,255,255,0.9)', fontWeight: '900', fontSize: 11, letterSpacing: 1.5 },
  jTitle: { color: '#fff', fontWeight: '900', fontSize: 23, marginTop: 6 },
  jMeta: { color: 'rgba(255,255,255,0.92)', fontSize: 13, marginTop: 8, fontWeight: '600' },
  letterBtn: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 8, marginTop: 14 },
  letterText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  ritualHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  slotIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  ritualName: { color: C.ink, fontWeight: '800', fontSize: 17 },
  ritualMeta: { color: C.muted, fontSize: 13, marginTop: 2 },
  play: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  playText: { color: '#fff', fontSize: 17, fontWeight: '900' },
  empty: { marginTop: 12, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.line, borderRadius: 14, padding: 14, alignItems: 'center' },
  emptyText: { color: C.muted, fontWeight: '700' },
  habit: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#F3ECE2' },
  habitName: { color: C.ink, fontWeight: '700', fontSize: 16 },
  habitDone: { color: C.muted, textDecorationLine: 'line-through' },
  habitMin: { color: C.muted, fontSize: 12, marginTop: 1 },
  box: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
});
