import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Sunrise } from '@/components/sunrise';
import { Button, C, Card, Sky } from '@/components/ui';
import { habitById, SLOT_META, SLOTS } from '@/lib/data';
import { buildPlan } from '@/lib/quiz';
import { useStore } from '@/lib/store';

const PERKS = [
  { emoji: '🗺️', title: 'A guided journey', body: 'Five steps, each unlocked once the last habit sticks.' },
  { emoji: '✉️', title: 'A letter for every step', body: 'Short reads that explain why each habit works.' },
  { emoji: '▶️', title: 'Rituals with a timer', body: 'Press play and be guided habit by habit.' },
  { emoji: '📚', title: '20 habit library', body: 'Add anything you like to your morning, afternoon or evening.' },
  { emoji: '🔥', title: 'Streaks and progress', body: 'See your week at a glance and keep the chain going.' },
];

export default function PlanScreen() {
  const insets = useSafeAreaInsets();
  const { state, finishOnboarding } = useStore();
  const plan = useMemo(() => buildPlan(state.answers), [state.answers]);
  const name = String(state.answers.name ?? '').trim();
  const firstHabits = SLOTS.flatMap((s) => plan.routine[s].map((id) => ({ slot: s, habit: habitById(id)! })));

  const start = () => {
    finishOnboarding(plan);
    setTimeout(() => router.replace('/today'), 0);
  };

  return (
    <Sky>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 120 }}>
        <View style={{ alignItems: 'center', paddingHorizontal: 24 }}>
          <Sunrise size={180} />
          <Text style={styles.kicker}>YOUR PLAN IS READY</Text>
          <Text style={styles.h1}>{name ? `${name}, here is your path to a better day` : 'Here is your path to a better day'}</Text>
          <View style={styles.chips}>
            {plan.focusAreas.map((f) => <View key={f} style={styles.chip}><Text style={styles.chipText}>{f}</Text></View>)}
          </View>
        </View>

        <View style={{ paddingHorizontal: 18, gap: 16, marginTop: 24 }}>
          <LinearGradient colors={plan.journey.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.journey}>
            <Text style={styles.journeyKicker}>YOUR JOURNEY</Text>
            <Text style={styles.journeyName}>{plan.journey.emoji} {plan.journey.name}</Text>
            <Text style={styles.journeyTag}>{plan.journey.tagline}</Text>
            <View style={{ gap: 10, marginTop: 16 }}>
              {plan.journey.steps.map((s, k) => (
                <View key={s.title} style={styles.stepRow}>
                  <View style={[styles.stepDot, k === 0 && { backgroundColor: '#fff' }]}>
                    <Text style={[styles.stepNum, k === 0 && { color: plan.journey.colors[1] }]}>{k + 1}</Text>
                  </View>
                  <Text style={[styles.stepTitle, k > 0 && { opacity: 0.75 }]}>{s.title}</Text>
                  {k > 0 && <Text style={{ fontSize: 13 }}>🔒</Text>}
                </View>
              ))}
            </View>
          </LinearGradient>

          <Card>
            <Text style={styles.cardKicker}>STARTING TOMORROW</Text>
            <Text style={styles.cardTitle}>Your first habit</Text>
            {firstHabits.map(({ slot, habit }) => (
              <View key={habit.id} style={styles.habitRow}>
                <Text style={{ fontSize: 30 }}>{habit.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.habitName}>{habit.name}</Text>
                  <Text style={styles.habitMeta}>
                    {SLOT_META[slot].label} · {slot === 'morning' ? plan.ritualTime : SLOT_META[slot].time} · {habit.minutes} min
                  </Text>
                </View>
              </View>
            ))}
            <Text style={styles.note}>
              Just one. It is small on purpose. When it sticks for 3 days, the next habit joins your ritual.
            </Text>
          </Card>

          <Card>
            <Text style={styles.cardKicker}>WHAT WE LEARNED ABOUT YOU</Text>
            {plan.insights.map((ins) => (
              <View key={ins.title} style={styles.insight}>
                <Text style={{ fontSize: 24 }}>{ins.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.insightTitle}>{ins.title}</Text>
                  <Text style={styles.insightBody}>{ins.body}</Text>
                </View>
              </View>
            ))}
          </Card>

          <Card>
            <Text style={styles.cardKicker}>HOW YOUR NEXT 4 WEEKS LOOK</Text>
            {[
              ['Week 1', 'One habit, every day. Build the trust that you keep promises to yourself.'],
              ['Weeks 2–3', 'New habits join one at a time, each attached to the one before it.'],
              ['Week 4+', `A full ${plan.journey.steps.length}-step ritual that runs almost on autopilot.`],
            ].map(([w, b]) => (
              <View key={w} style={styles.week}>
                <Text style={styles.weekLabel}>{w}</Text>
                <Text style={styles.weekBody}>{b}</Text>
              </View>
            ))}
          </Card>

          <Card>
            <Text style={styles.cardKicker}>WHAT YOU GET</Text>
            {PERKS.map((p) => (
              <View key={p.title} style={styles.insight}>
                <Text style={{ fontSize: 22 }}>{p.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.insightTitle}>{p.title}</Text>
                  <Text style={styles.insightBody}>{p.body}</Text>
                </View>
              </View>
            ))}
          </Card>
        </View>
      </ScrollView>
      <View style={[styles.cta, { paddingBottom: insets.bottom + 16 }]}>
        <Button title="Start my journey" onPress={start} />
      </View>
    </Sky>
  );
}

const styles = StyleSheet.create({
  kicker: { color: C.gold, fontWeight: '900', letterSpacing: 3, fontSize: 13, marginTop: 18 },
  h1: { color: '#fff', fontSize: 28, fontWeight: '800', textAlign: 'center', marginTop: 10, lineHeight: 35 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 16 },
  chip: { backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 16 },
  chipText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  journey: { borderRadius: 24, padding: 22 },
  journeyKicker: { color: 'rgba(255,255,255,0.85)', fontWeight: '900', letterSpacing: 3, fontSize: 12 },
  journeyName: { color: '#fff', fontWeight: '900', fontSize: 28, marginTop: 6 },
  journeyTag: { color: 'rgba(255,255,255,0.9)', fontSize: 15, marginTop: 4 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepDot: { width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' },
  stepNum: { color: '#fff', fontWeight: '900', fontSize: 13 },
  stepTitle: { color: '#fff', fontSize: 15, fontWeight: '700', flex: 1 },
  cardKicker: { color: C.berry, fontWeight: '900', letterSpacing: 2, fontSize: 12 },
  cardTitle: { color: C.ink, fontWeight: '800', fontSize: 20, marginTop: 6 },
  habitRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 14, backgroundColor: C.cream, padding: 14, borderRadius: 16 },
  habitName: { color: C.ink, fontWeight: '800', fontSize: 17 },
  habitMeta: { color: C.muted, fontSize: 13, marginTop: 2 },
  note: { color: C.muted, fontSize: 14, marginTop: 12, lineHeight: 20 },
  insight: { flexDirection: 'row', gap: 14, marginTop: 14 },
  insightTitle: { color: C.ink, fontWeight: '800', fontSize: 16 },
  insightBody: { color: C.muted, fontSize: 14, marginTop: 3, lineHeight: 20 },
  week: { marginTop: 14, borderLeftWidth: 3, borderLeftColor: C.gold, paddingLeft: 12 },
  weekLabel: { color: C.ink, fontWeight: '800', fontSize: 15 },
  weekBody: { color: C.muted, fontSize: 14, marginTop: 2, lineHeight: 20 },
  cta: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 24, paddingTop: 14, backgroundColor: 'rgba(30,22,56,0.92)' },
});
