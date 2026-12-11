import { router } from 'expo-router';
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, C, Card } from '@/components/ui';
import { journeyById } from '@/lib/data';
import { streak, todayKey, useStore } from '@/lib/store';

export default function MeTab() {
  const insets = useSafeAreaInsets();
  const { state, reset } = useStore();
  const total = Object.values(state.done).reduce((n, ids) => n + ids.length, 0);
  const activeDays = Object.values(state.done).filter((ids) => ids.length).length;

  // Best streak across all recorded days.
  const days = Object.keys(state.done).filter((d) => state.done[d].length).sort();
  let best = 0, run = 0, prev: Date | null = null;
  for (const d of days) {
    const cur = new Date(`${d}T12:00:00`);
    run = prev && Math.round((cur.getTime() - prev.getTime()) / 86400000) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = cur;
  }

  const week = Array.from({ length: 7 }, (_, k) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - k));
    return { label: d.toLocaleDateString(undefined, { weekday: 'narrow' }), n: (state.done[todayKey(d)] ?? []).length, today: k === 6 };
  });
  const max = Math.max(1, ...week.map((w) => w.n));

  const startOver = () => {
    const go = () => { reset(); setTimeout(() => router.replace('/onboarding'), 0); };
    if (Platform.OS === 'web') { if (window.confirm('Start over? This erases your plan and progress.')) go(); return; }
    Alert.alert('Start over?', 'This erases your plan and progress.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Erase', style: 'destructive', onPress: go }]);
  };

  return (
    <ScrollView style={{ backgroundColor: C.cream }} contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 40, paddingHorizontal: 18, gap: 16 }}>
      <View style={{ alignItems: 'center', marginTop: 8 }}>
        <View style={styles.avatar}><Text style={styles.avatarText}>{(state.name[0] ?? '☀').toUpperCase()}</Text></View>
        <Text style={styles.name}>{state.name || 'You'}</Text>
        <Text style={styles.sub}>On the {journeyById(state.journey.id).name} journey</Text>
      </View>

      <View style={styles.stats}>
        {[['🔥', streak(state.done), 'Current streak'], ['🏆', best, 'Best streak'], ['✅', total, 'Habits done'], ['📅', activeDays, 'Active days']].map(([e, n, l]) => (
          <View key={String(l)} style={styles.stat}>
            <Text style={{ fontSize: 22 }}>{e}</Text>
            <Text style={styles.statNum}>{n}</Text>
            <Text style={styles.statLabel}>{l}</Text>
          </View>
        ))}
      </View>

      <Card>
        <Text style={styles.cardTitle}>Last 7 days</Text>
        <View style={styles.chart}>
          {week.map((w, k) => (
            <View key={k} style={{ alignItems: 'center', flex: 1, gap: 6 }}>
              <Text style={styles.barNum}>{w.n || ''}</Text>
              <View style={[styles.bar, { height: 8 + (w.n / max) * 90, backgroundColor: w.n ? (w.today ? C.pink : C.gold) : C.line }]} />
              <Text style={[styles.barLabel, w.today && { color: C.ink }]}>{w.label}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <Text style={styles.cardTitle}>Why this works</Text>
        {[
          ['🌱', 'Tiny first', 'Each habit starts so small it is hard to skip.'],
          ['🔗', 'Stacked', 'Every new habit follows one you already do, which becomes its cue.'],
          ['🔓', 'Earned', 'The next step only unlocks once the last habit sticks.'],
          ['💛', 'Forgiving', 'Missing a day does not reset your journey. Just come back tomorrow.'],
        ].map(([e, t, b]) => (
          <View key={t} style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
            <Text style={{ fontSize: 20 }}>{e}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ color: C.ink, fontWeight: '800' }}>{t}</Text>
              <Text style={{ color: C.muted, marginTop: 2, lineHeight: 19 }}>{b}</Text>
            </View>
          </View>
        ))}
      </Card>

      <Button title="Start over" variant="light" onPress={startOver} style={{ borderWidth: 1, borderColor: C.line }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 84, height: 84, borderRadius: 42, backgroundColor: C.berry, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontSize: 36, fontWeight: '900' },
  name: { color: C.ink, fontSize: 26, fontWeight: '900', marginTop: 10 },
  sub: { color: C.muted, marginTop: 2 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stat: { flexBasis: '47%', flexGrow: 1, backgroundColor: '#fff', borderRadius: 18, padding: 14, gap: 2 },
  statNum: { color: C.ink, fontSize: 26, fontWeight: '900', marginTop: 4 },
  statLabel: { color: C.muted, fontSize: 13, fontWeight: '600' },
  cardTitle: { color: C.ink, fontWeight: '900', fontSize: 18 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 16, height: 140 },
  bar: { width: 22, borderRadius: 8 },
  barNum: { color: C.muted, fontSize: 11, fontWeight: '700' },
  barLabel: { color: C.muted, fontWeight: '700', fontSize: 12 },
});
