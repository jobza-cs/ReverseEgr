import { Link } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, Card } from '@/components/ui';
import { habitById, JOURNEYS } from '@/lib/data';
import { journeyStatus } from '@/lib/journey';
import { useStore } from '@/lib/store';

function confirm(title: string, msg: string, onYes: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${msg}`)) onYes();
    return;
  }
  Alert.alert(title, msg, [{ text: 'Cancel', style: 'cancel' }, { text: 'Start', onPress: onYes }]);
}

export default function JourneyTab() {
  const insets = useSafeAreaInsets();
  const { state, startJourney } = useStore();
  const js = journeyStatus(state);
  const others = JOURNEYS.filter((j) => j.id !== js.journey.id);

  return (
    <ScrollView style={{ backgroundColor: C.cream }} contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 40, paddingHorizontal: 18, gap: 16 }}>
      <Text style={styles.h1}>Your journey</Text>

      <LinearGradient colors={js.journey.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <Text style={styles.heroName}>{js.journey.emoji} {js.journey.name}</Text>
        <Text style={styles.heroTag}>{js.journey.tagline}</Text>
      </LinearGradient>

      <Card>
        {js.journey.steps.map((step, k) => {
          const done = k < js.index || js.finished;
          const current = k === js.index && !js.finished;
          const locked = k > js.index;
          const sub = step.kind === 'habit' ? `New habit: ${habitById(step.habit)?.name}` : 'One-time task';
          const row = (
            <View style={styles.row}>
              <View style={styles.rail}>
                <View style={[styles.dot, done && { backgroundColor: C.green, borderColor: C.green }, current && { borderColor: js.journey.colors[1], borderWidth: 3 }]}>
                  <Text style={[styles.dotText, done && { color: '#fff' }]}>{done ? '✓' : locked ? '🔒' : k + 1}</Text>
                </View>
                {k < js.journey.steps.length - 1 && <View style={[styles.line, done && { backgroundColor: C.green }]} />}
              </View>
              <View style={{ flex: 1, paddingBottom: 22, opacity: locked ? 0.5 : 1 }}>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Text style={styles.stepSub}>{sub}</Text>
                {current && <Text style={[styles.cta, { color: js.journey.colors[1] }]}>Open this step →</Text>}
              </View>
            </View>
          );
          return current ? (
            <Link key={step.title} href="/step" asChild><Pressable>{row}</Pressable></Link>
          ) : (
            <View key={step.title}>{row}</View>
          );
        })}
      </Card>

      <Text style={styles.h2}>More journeys</Text>
      {others.map((j) => (
        <Pressable
          key={j.id}
          onPress={() => confirm(`Start ${j.name}?`, 'You can only follow one journey at a time. Your habits stay in your rituals.', () => startJourney(j.id))}>
          <LinearGradient colors={j.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.other}>
            <Text style={{ fontSize: 34 }}>{j.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.otherName}>{j.name}</Text>
              <Text style={styles.otherTag}>{j.tagline} · {j.steps.length} steps</Text>
            </View>
            <Text style={styles.otherGo}>›</Text>
          </LinearGradient>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h1: { color: C.ink, fontSize: 30, fontWeight: '900' },
  h2: { color: C.ink, fontSize: 20, fontWeight: '900', marginTop: 8 },
  hero: { borderRadius: 24, padding: 22 },
  heroName: { color: '#fff', fontSize: 26, fontWeight: '900' },
  heroTag: { color: 'rgba(255,255,255,0.9)', fontSize: 15, marginTop: 4 },
  row: { flexDirection: 'row', gap: 14 },
  rail: { alignItems: 'center', width: 32 },
  dot: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: C.line, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  dotText: { color: C.ink, fontWeight: '900', fontSize: 13 },
  line: { width: 2, flex: 1, backgroundColor: C.line, marginVertical: 2 },
  stepTitle: { color: C.ink, fontWeight: '800', fontSize: 16, marginTop: 5 },
  stepSub: { color: C.muted, fontSize: 13, marginTop: 2 },
  cta: { fontWeight: '800', fontSize: 14, marginTop: 6 },
  other: { borderRadius: 20, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 },
  otherName: { color: '#fff', fontWeight: '900', fontSize: 18 },
  otherTag: { color: 'rgba(255,255,255,0.9)', fontSize: 13, marginTop: 2 },
  otherGo: { color: '#fff', fontSize: 30, fontWeight: '300' },
});
