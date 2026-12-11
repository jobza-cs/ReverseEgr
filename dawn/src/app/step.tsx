import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, C, haptic, Progress } from '@/components/ui';
import { habitById } from '@/lib/data';
import { journeyStatus } from '@/lib/journey';
import { useStore } from '@/lib/store';

export default function StepScreen() {
  const insets = useSafeAreaInsets();
  const { state, advanceJourney, toggleDone } = useStore();
  const js = journeyStatus(state);
  const { step } = js;
  const habit = step.kind === 'habit' ? habitById(step.habit) : undefined;
  const isLast = js.index === js.journey.steps.length - 1;

  const complete = () => {
    haptic('success');
    advanceJourney();
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.cream }}>
      <LinearGradient colors={js.journey.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.hero, { paddingTop: insets.top + 16 }]}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.close} accessibilityLabel="Close">
          <Text style={{ color: '#fff', fontSize: 22, fontWeight: '700' }}>✕</Text>
        </Pressable>
        <Text style={styles.kicker}>STEP {js.index + 1} OF {js.journey.steps.length} · {js.journey.name.toUpperCase()}</Text>
        <Text style={styles.title}>{js.finished ? 'You did it.' : step.title}</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={{ padding: 22, paddingBottom: insets.bottom + 120 }}>
        {js.finished ? (
          <Text style={styles.letter}>
            {state.name ? `${state.name}, you` : 'You'} finished {js.journey.name}. Every habit you built is still in your rituals. Pick a new journey from the Journey tab when you are ready for the next chapter.
          </Text>
        ) : (
          <>
            <View style={styles.paper}>
              <Text style={styles.dear}>Dear {state.name || 'friend'},</Text>
              <Text style={styles.letter}>{step.letter}</Text>
              <Text style={styles.sign}>— Dawn</Text>
            </View>

            {step.kind === 'action' ? (
              <View style={styles.task}>
                <Text style={styles.taskKicker}>YOUR TASK</Text>
                <Text style={styles.taskText}>{step.action}</Text>
              </View>
            ) : habit ? (
              <View style={styles.task}>
                <Text style={styles.taskKicker}>YOUR HABIT</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 }}>
                  <Text style={{ fontSize: 32 }}>{habit.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.taskText}>{habit.name}</Text>
                    <Text style={{ color: C.muted, marginTop: 2 }}>{habit.minutes} min · added to your {habit.slot} ritual</Text>
                  </View>
                </View>
                <View style={{ marginTop: 16 }}>
                  <Progress value={js.have / js.needed} color={C.green} track={C.line} />
                  <Text style={{ color: C.muted, marginTop: 8, fontWeight: '600' }}>
                    {js.have} of {js.needed} days done. {js.ready ? 'The next step is ready.' : 'Keep going, the next step unlocks soon.'}
                  </Text>
                </View>
              </View>
            ) : null}
          </>
        )}
      </ScrollView>

      {!js.finished && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
          {step.kind === 'action' ? (
            <Button title={isLast ? 'Done, finish my journey' : 'I did it'} onPress={complete} />
          ) : js.ready ? (
            <Button title={isLast ? 'Finish my journey' : 'Unlock the next step'} onPress={complete} />
          ) : (
            <Button
              title={js.doneToday ? 'Done for today ✓' : 'Mark today as done'}
              disabled={js.doneToday}
              onPress={() => { if (habit) { haptic('success'); toggleDone(habit.id); } }}
            />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 22, paddingBottom: 26 },
  close: { alignSelf: 'flex-end', width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' },
  kicker: { color: 'rgba(255,255,255,0.9)', fontWeight: '900', letterSpacing: 1.5, fontSize: 11, marginTop: 12 },
  title: { color: '#fff', fontSize: 30, fontWeight: '900', marginTop: 6, lineHeight: 36 },
  paper: { backgroundColor: '#fff', borderRadius: 20, padding: 22 },
  dear: { color: C.berry, fontWeight: '800', fontSize: 16, marginBottom: 10 },
  letter: { color: C.ink, fontSize: 17, lineHeight: 27 },
  sign: { color: C.berry, fontWeight: '800', fontSize: 16, marginTop: 14, textAlign: 'right' },
  task: { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginTop: 16, borderWidth: 2, borderColor: C.gold },
  taskKicker: { color: C.sunset, fontWeight: '900', letterSpacing: 2, fontSize: 12 },
  taskText: { color: C.ink, fontWeight: '800', fontSize: 18, marginTop: 6, lineHeight: 25 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 22, paddingTop: 12, backgroundColor: 'rgba(251,243,232,0.96)' },
});
