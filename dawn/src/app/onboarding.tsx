import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Animated, KeyboardAvoidingView, PanResponder, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { Sunrise } from '@/components/sunrise';
import { Button, C, haptic, Progress, Sky } from '@/components/ui';
import { STEPS, isAnswered, type Answers, type Step } from '@/lib/quiz';
import { useStore } from '@/lib/store';

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { setAnswers } = useStore();
  const [started, setStarted] = useState(false);
  const [i, setI] = useState(0);
  const [answers, setLocal] = useState<Answers>({});
  const [fade] = useState(() => new Animated.Value(1));
  const step = STEPS[i];

  useEffect(() => {
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 320, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [i, started, fade]);

  const next = () => setI((n) => Math.min(n + 1, STEPS.length - 1));
  const back = () => (i === 0 ? setStarted(false) : setI((n) => n - 1));
  const set = (id: string, v: string | string[]) => setLocal((a) => ({ ...a, [id]: v }));

  if (!started) {
    return (
      <Sky>
        <View style={[styles.welcome, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24 }]}>
          <Animated.View style={{ opacity: fade, alignItems: 'center' }}>
            <Text style={styles.brand}>dawn</Text>
            <Sunrise size={260} />
            <Text style={styles.welcomeTitle}>Build a life you love,{'\n'}one tiny habit at a time.</Text>
            <Text style={styles.welcomeBody}>
              Answer a few questions and we will design a personal routine and a guided journey for you.
            </Text>
          </Animated.View>
          <View style={{ gap: 12, alignSelf: 'stretch' }}>
            <Button title="Get started" onPress={() => setStarted(true)} />
            <Text style={styles.small}>Takes about 2 minutes</Text>
          </View>
        </View>
      </Sky>
    );
  }

  const questionSteps = STEPS.filter((s) => s.kind !== 'loading');
  const progress = Math.min(1, (i + 1) / questionSteps.length);
  const showChrome = step.kind !== 'loading';

  return (
    <Sky>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={{ flex: 1, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }}>
          {showChrome && (
            <View style={styles.topBar}>
              <Pressable onPress={back} hitSlop={12} accessibilityLabel="Back" style={styles.backBtn}>
                <Text style={styles.backText}>‹</Text>
              </Pressable>
              <View style={{ flex: 1 }}><Progress value={progress} /></View>
              <Text style={styles.counter}>{i + 1}/{questionSteps.length}</Text>
            </View>
          )}
          <Animated.View style={{ flex: 1, opacity: fade, transform: [{ translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }}>
            <StepView
              key={step.id}
              step={step}
              answers={answers}
              set={set}
              next={next}
              onLoaded={() => {
                setAnswers(answers);
                router.replace('/plan');
              }}
            />
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </Sky>
  );
}

function StepView({ step, answers, set, next, onLoaded }: {
  step: Step; answers: Answers; set: (id: string, v: string | string[]) => void; next: () => void; onLoaded: () => void;
}) {
  if (step.kind === 'single' || step.kind === 'multi') {
    const value = answers[step.id];
    const selected = (id: string) => (Array.isArray(value) ? value.includes(id) : value === id);
    const tap = (id: string) => {
      haptic();
      if (step.kind === 'single') {
        set(step.id, id);
        setTimeout(next, 260);
      } else {
        const cur = Array.isArray(value) ? value : [];
        set(step.id, cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
      }
    };
    return (
      <View style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.body}>
          <Text style={styles.title}>{step.title}</Text>
          {step.subtitle ? <Text style={styles.subtitle}>{step.subtitle}</Text> : null}
          <View style={{ gap: 12, marginTop: 24 }}>
            {step.options.map((o) => {
              const on = selected(o.id);
              return (
                <Pressable key={o.id} onPress={() => tap(o.id)} accessibilityRole={step.kind === 'multi' ? 'checkbox' : 'radio'}
                  accessibilityState={{ checked: on }}
                  style={({ pressed }) => [styles.option, on && styles.optionOn, pressed && { transform: [{ scale: 0.98 }] }]}>
                  {o.emoji ? <Text style={styles.optionEmoji}>{o.emoji}</Text> : null}
                  <Text style={[styles.optionText, on && { color: C.ink }]}>{o.label}</Text>
                  {step.kind === 'multi' && (
                    <View style={[styles.check, on && { backgroundColor: C.pink, borderColor: C.pink }]}>
                      {on && <Text style={styles.checkMark}>✓</Text>}
                    </View>
                  )}
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
        {step.kind === 'multi' && (
          <View style={styles.footer}><Button title="Continue" disabled={!isAnswered(step, answers)} onPress={next} /></View>
        )}
      </View>
    );
  }

  if (step.kind === 'name') {
    return (
      <View style={{ flex: 1 }}>
        <View style={styles.body}>
          <Text style={styles.title}>{step.title}</Text>
          {step.subtitle ? <Text style={styles.subtitle}>{step.subtitle}</Text> : null}
          <TextInput
            autoFocus
            value={String(answers.name ?? '')}
            onChangeText={(t) => set('name', t)}
            placeholder="Your first name"
            placeholderTextColor="rgba(255,255,255,0.45)"
            style={styles.input}
            returnKeyType="next"
            autoCapitalize="words"
            maxLength={30}
            onSubmitEditing={() => isAnswered(step, answers) && next()}
          />
        </View>
        <View style={styles.footer}><Button title="Continue" disabled={!isAnswered(step, answers)} onPress={next} /></View>
      </View>
    );
  }

  if (step.kind === 'fact') {
    const name = String(answers.name ?? '').trim();
    return (
      <View style={{ flex: 1 }}>
        <View style={[styles.body, { alignItems: 'center', justifyContent: 'center', flex: 1 }]}>
          <View style={styles.factBadge}><Text style={{ fontSize: 54 }}>{step.emoji}</Text></View>
          {step.stat ? <Text style={styles.stat}>{step.stat}</Text> : null}
          <Text style={[styles.title, { textAlign: 'center' }]}>
            {step.id === 'fact-story' && name ? `${name}, you will not do this alone` : step.title}
          </Text>
          <Text style={[styles.subtitle, { textAlign: 'center' }]}>{step.body}</Text>
        </View>
        <View style={styles.footer}><Button title="Continue" onPress={next} /></View>
      </View>
    );
  }

  if (step.kind === 'contract') return <Contract name={String(answers.name ?? '').trim()} onDone={next} />;
  return <Loading onDone={onLoaded} name={String(answers.name ?? '').trim()} />;
}

function Contract({ name, onDone }: { name: string; onDone: () => void }) {
  const [paths, setPaths] = useState<string[]>([]);
  const [pan] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => {
        const { locationX: x, locationY: y } = e.nativeEvent;
        setPaths((p) => [...p, `M${x.toFixed(1)} ${y.toFixed(1)}`]);
      },
      onPanResponderMove: (e) => {
        const { locationX: x, locationY: y } = e.nativeEvent;
        setPaths((p) => [...p.slice(0, -1), `${p[p.length - 1] ?? ''} L${x.toFixed(1)} ${y.toFixed(1)}`]);
      },
    }),
  );
  const signed = paths.join('').length > 60;
  const date = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.body} scrollEnabled={false}>
        <Text style={styles.title}>Make a promise to yourself</Text>
        <View style={styles.contract}>
          <Text style={styles.contractHead}>MY COMMITMENT</Text>
          <Text style={styles.contractText}>
            I, <Text style={{ fontWeight: '800' }}>{name || 'me'}</Text>, will make the most of tomorrow.{'\n\n'}
            I will start small, one habit at a time. I will be kind to myself when I miss a day, and I will come back the next.
            {'\n\n'}My future self is counting on me.
          </Text>
          <View style={styles.sigBox} {...pan.panHandlers}>
            <Svg style={StyleSheet.absoluteFill} pointerEvents="none">
              {paths.map((d, k) => (
                <Path key={k} d={d} stroke={C.ink} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              ))}
            </Svg>
            {!paths.length && <Text style={styles.sigHint} pointerEvents="none">Sign here with your finger</Text>}
          </View>
          <View style={styles.sigRow}>
            <Text style={styles.sigDate}>{date}</Text>
            {paths.length > 0 && <Pressable onPress={() => setPaths([])}><Text style={styles.clear}>Clear</Text></Pressable>}
          </View>
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Button title="I commit" disabled={!signed} onPress={() => { haptic('success'); onDone(); }} />
      </View>
    </View>
  );
}

const LOAD_STEPS = ['Reading your answers', 'Choosing your journey', 'Building your first ritual', 'Writing your first letter'];

function Loading({ onDone, name }: { onDone: () => void; name: string }) {
  const [pct, setPct] = useState(0);
  const done = useRef(false);
  useEffect(() => {
    const t = setInterval(() => setPct((p) => Math.min(100, p + 1)), 55);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (pct >= 100 && !done.current) {
      done.current = true;
      haptic('success');
      setTimeout(onDone, 500);
    }
  }, [pct, onDone]);

  const R = 70, L = 2 * Math.PI * R;
  return (
    <View style={[styles.body, { flex: 1, alignItems: 'center', justifyContent: 'center' }]}>
      <View style={{ width: 180, height: 180, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={180} height={180} style={StyleSheet.absoluteFill}>
          <Circle cx={90} cy={90} r={R} stroke="rgba(255,255,255,0.15)" strokeWidth={10} fill="none" />
          <Circle cx={90} cy={90} r={R} stroke={C.gold} strokeWidth={10} fill="none" strokeLinecap="round"
            strokeDasharray={`${L} ${L}`} strokeDashoffset={L * (1 - pct / 100)} transform="rotate(-90 90 90)" />
        </Svg>
        <Text style={styles.pct}>{pct}%</Text>
      </View>
      <Text style={[styles.title, { textAlign: 'center', marginTop: 28 }]}>
        {name ? `Creating your plan, ${name}` : 'Creating your plan'}
      </Text>
      <View style={{ gap: 14, marginTop: 24, alignSelf: 'stretch', paddingHorizontal: 12 }}>
        {LOAD_STEPS.map((s, k) => {
          const threshold = (k + 1) * 25;
          const isDone = pct >= threshold;
          const active = !isDone && pct >= threshold - 25;
          return (
            <View key={s} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, opacity: isDone || active ? 1 : 0.4 }}>
              <View style={[styles.check, isDone && { backgroundColor: C.green, borderColor: C.green }]}>
                {isDone && <Text style={styles.checkMark}>✓</Text>}
              </View>
              <Text style={styles.loadText}>{s}{active ? '…' : ''}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  welcome: { flex: 1, paddingHorizontal: 28, alignItems: 'center', justifyContent: 'space-between' },
  brand: { color: '#fff', fontSize: 34, fontWeight: '800', letterSpacing: 6, marginBottom: 24 },
  welcomeTitle: { color: '#fff', fontSize: 28, fontWeight: '800', textAlign: 'center', marginTop: 28, lineHeight: 36 },
  welcomeBody: { color: 'rgba(255,255,255,0.8)', fontSize: 16, textAlign: 'center', marginTop: 14, lineHeight: 23 },
  small: { color: 'rgba(255,255,255,0.7)', textAlign: 'center', fontSize: 13 },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, height: 44 },
  backBtn: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  backText: { color: '#fff', fontSize: 34, lineHeight: 36, marginTop: -4 },
  counter: { color: 'rgba(255,255,255,0.7)', fontSize: 13, fontVariant: ['tabular-nums'], width: 40, textAlign: 'right' },
  body: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 24 },
  title: { color: '#fff', fontSize: 27, fontWeight: '800', lineHeight: 34 },
  subtitle: { color: 'rgba(255,255,255,0.78)', fontSize: 16, marginTop: 10, lineHeight: 23 },
  option: {
    flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 60, paddingHorizontal: 18, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.1)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.18)',
  },
  optionOn: { backgroundColor: '#fff', borderColor: '#fff' },
  optionEmoji: { fontSize: 24 },
  optionText: { color: '#fff', fontSize: 17, fontWeight: '600', flex: 1 },
  check: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: 'rgba(255,255,255,0.6)', alignItems: 'center', justifyContent: 'center' },
  checkMark: { color: '#fff', fontWeight: '900', fontSize: 13 },
  footer: { paddingHorizontal: 24, paddingTop: 8 },
  input: {
    marginTop: 32, color: '#fff', fontSize: 26, fontWeight: '700', borderBottomWidth: 2, borderBottomColor: 'rgba(255,255,255,0.5)',
    paddingVertical: 10,
  },
  factBadge: { width: 112, height: 112, borderRadius: 56, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  stat: { color: C.gold, fontSize: 52, fontWeight: '900', marginBottom: 8 },
  contract: { backgroundColor: C.cream, borderRadius: 22, padding: 22, marginTop: 22 },
  contractHead: { color: C.berry, fontWeight: '900', letterSpacing: 3, fontSize: 13, marginBottom: 12 },
  contractText: { color: C.ink, fontSize: 16, lineHeight: 24 },
  sigBox: { height: 130, marginTop: 20, borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#CBBBA6', backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  sigHint: { color: '#B5A894', fontSize: 15 },
  sigRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  sigDate: { color: C.muted, fontSize: 13 },
  clear: { color: C.pink, fontWeight: '700', fontSize: 13 },
  pct: { color: '#fff', fontSize: 40, fontWeight: '900', fontVariant: ['tabular-nums'] },
  loadText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
