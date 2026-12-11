import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert, Animated, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { QUESTIONS, LAB_FIELDS, estimate, bmi } from './src/model';

const C = {
  bg: '#0d0d0f', card: '#f7f1e1', ink: '#15130f', muted: '#6d675a', line: '#e2d9c2', chip: '#ece3cc',
  accent: '#3fa7e0', green: '#5cc46a', posText: '#2f8f3e', red: '#e0533f', dim: '#a9a39a',
};
const STORE = 'lifespan-lab:profile';
const EMPTY = { birth: { d: '', m: '', y: '' }, sex: '', heightCm: '', weightKg: '', answers: {}, labs: {}, done: false };

const birthdateOf = (b) => {
  const d = Number(b.d), m = Number(b.m), y = Number(b.y);
  if (!d || !m || !y || y < 1900 || m > 12 || d > 31) return null;
  const date = new Date(y, m - 1, d);
  return date.getMonth() === m - 1 && date < new Date() ? date : null;
};
const num = (v) => (v === '' || v == null ? undefined : Number(String(v).replace(',', '.')));

function confirmAsync(title, msg) {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${title}\n\n${msg}`));
  return new Promise((res) => Alert.alert(title, msg, [
    { text: 'Cancel', style: 'cancel', onPress: () => res(false) },
    { text: 'Erase', style: 'destructive', onPress: () => res(true) },
  ]));
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Root />
    </SafeAreaProvider>
  );
}

function Root() {
  const [profile, setProfile] = useState(null);
  const [screen, setScreen] = useState('welcome');

  useEffect(() => {
    AsyncStorage.getItem(STORE).then((raw) => {
      const p = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
      setProfile(p);
      if (p.done) setScreen('clock');
    }).catch(() => setProfile(EMPTY));
  }, []);
  useEffect(() => { if (profile) AsyncStorage.setItem(STORE, JSON.stringify(profile)); }, [profile]);

  const result = useMemo(() => {
    if (!profile?.done) return null;
    const birthdate = birthdateOf(profile.birth);
    if (!birthdate) return null;
    return estimate({
      ...profile, birthdate, heightCm: num(profile.heightCm), weightKg: num(profile.weightKg),
      labs: Object.fromEntries(Object.entries(profile.labs).map(([k, v]) => [k, num(v)]).filter(([, v]) => v !== undefined)),
    });
  }, [profile]);

  if (!profile) return <View style={s.screen} />;
  if (screen === 'welcome') return <Welcome onStart={() => setScreen('quiz')} />;
  if (screen === 'quiz' || !result) {
    return (
      <Quiz
        profile={profile}
        setProfile={setProfile}
        onCancel={() => setScreen(profile.done && result ? 'clock' : 'welcome')}
        onDone={() => { setProfile((p) => ({ ...p, done: true })); setScreen('clock'); }}
      />
    );
  }

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        {screen === 'clock' && <Clock result={result} />}
        {screen === 'factors' && <Factors result={result} />}
        {screen === 'labs' && <Labs profile={profile} setProfile={setProfile} result={result} />}
        {screen === 'me' && (
          <Me
            profile={profile}
            onEdit={() => setScreen('quiz')}
            onReset={async () => {
              if (await confirmAsync('Erase your answers?', 'This removes everything saved on this device.')) {
                setProfile(EMPTY); setScreen('welcome');
              }
            }}
          />
        )}
      </ScrollView>
      <TabBar screen={screen} setScreen={setScreen} />
    </SafeAreaView>
  );
}

/* ---------- shared bits ---------- */

function Logo({ size = 64 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect width="64" height="64" rx="16" fill={C.accent} />
      <Path d="M32 14a18 18 0 1 0 18 18" fill="none" stroke={C.ink} strokeWidth="6" strokeLinecap="round" />
      <Path d="M32 22v11l7 5" fill="none" stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
      <Circle cx="49" cy="17" r="4" fill={C.green} />
    </Svg>
  );
}

const Card = ({ style, children }) => <View style={[s.card, style]}>{children}</View>;

function Button({ title, onPress, disabled, kind = 'primary', style }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        kind === 'primary' ? s.primary : s.ghost,
        disabled && { opacity: 0.4 },
        pressed && { transform: [{ scale: 0.98 }] },
        style,
      ]}
    >
      <Text style={kind === 'primary' ? s.primaryText : [s.ghostText, kind === 'danger' && { color: C.red }]}>{title}</Text>
    </Pressable>
  );
}

function Field({ label, unit, value, onChangeText, placeholder, style, maxLength }) {
  return (
    <View style={[{ marginTop: 14 }, style]}>
      <Text style={s.label}>{label}{unit ? <Text style={s.muted}> ({unit})</Text> : null}</Text>
      <TextInput
        style={s.input}
        value={value === undefined ? '' : String(value)}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#b3aa92"
        keyboardType="decimal-pad"
        maxLength={maxLength}
      />
    </View>
  );
}

/* ---------- welcome ---------- */

function Welcome({ onStart }) {
  const { width } = useWindowDimensions();
  const cardW = Math.min(width, 480) * 0.82;
  const steps = [
    ['See your date', 'An instant life expectancy estimate built from population life tables and well-studied risk factors.'],
    ['Add your labs', 'Enter blood pressure, cholesterol and HbA1c to sharpen the estimate.'],
    ['Buy back time', 'See which habits add the most years, ranked for you.'],
  ];
  return (
    <SafeAreaView style={s.screen}>
      <ScrollView contentContainerStyle={s.welcome}>
        <Logo size={88} />
        <Text style={s.brand}>Lifespan Lab</Text>
        <Text style={[s.dimText, { textAlign: 'center', marginBottom: 8 }]}>
          How much time do you have, and how much more can you get?
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={cardW + 12}
          decelerationRate="fast"
          style={{ alignSelf: 'stretch' }}
          contentContainerStyle={{ gap: 12 }}
        >
          {steps.map(([t, d], i) => (
            <Card key={t} style={{ width: cardW, minHeight: 300 }}>
              <View style={s.stepline}>
                <View style={s.dot}><Text style={s.dotText}>{i + 1}</Text></View>
                <View style={s.dash} />
              </View>
              <Text style={[s.h1, { marginTop: 16 }]}>{t}</Text>
              <Text style={s.bodyLarge}>{d}</Text>
            </Card>
          ))}
        </ScrollView>
        <Button title="Find my date" onPress={onStart} style={{ alignSelf: 'stretch', marginTop: 20 }} />
        <Text style={s.fine}>For entertainment and education. Not medical advice.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ---------- quiz ---------- */

function Quiz({ profile, setProfile, onCancel, onDone }) {
  const [step, setStep] = useState(0);
  const total = QUESTIONS.length + 1;
  const fade = useRef(new Animated.Value(1)).current;
  const set = (k, v) => setProfile((p) => ({ ...p, [k]: v }));
  const setBirth = (date) => setProfile((p) => ({
    ...p, birth: { d: String(date.getDate()), m: String(date.getMonth() + 1), y: String(date.getFullYear()) },
  }));

  const go = (n) => {
    fade.setValue(0);
    setStep(n);
    Animated.timing(fade, { toValue: 1, duration: 220, useNativeDriver: true }).start();
  };
  const answer = (id, v) => {
    setProfile((p) => ({ ...p, answers: { ...p.answers, [id]: v } }));
    setTimeout(() => (step + 1 < total ? go(step + 1) : onDone()), 180);
  };
  const basicsOk = birthdateOf(profile.birth) && profile.sex;
  const q = QUESTIONS[step - 1];

  return (
    <SafeAreaView style={s.screen}>
      <ScrollView contentContainerStyle={s.quiz} keyboardShouldPersistTaps="handled">
        <View style={s.quizhead}>
          <Button kind="ghost" title="‹ Back" onPress={() => (step ? go(step - 1) : onCancel())} />
          <Text style={s.dimText}>{step + 1} / {total}</Text>
        </View>
        <View style={s.progress}><View style={[s.progressFill, { width: `${((step + 1) / total) * 100}%` }]} /></View>

        <Animated.View style={{ opacity: fade, transform: [{ translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
          {step === 0 ? (
            <Card>
              <Text style={s.h2}>The basics</Text>
              <Text style={[s.label, { marginTop: 14 }]}>Date of birth</Text>
              <BirthdayPicker value={birthdateOf(profile.birth)} onChange={setBirth} />
              <Text style={[s.label, { marginTop: 14 }]}>Sex at birth</Text>
              <View style={s.seg}>
                {[['female', 'Female'], ['male', 'Male'], ['other', 'Prefer not to say']].map(([v, l]) => (
                  <Pressable key={v} onPress={() => set('sex', v)} style={[s.segBtn, profile.sex === v && s.sel]}>
                    <Text style={[s.segText, profile.sex === v && s.selText]}>{l}</Text>
                  </Pressable>
                ))}
              </View>
              <View style={s.row}>
                <Field label="Height" unit="cm" value={profile.heightCm} onChangeText={(v) => set('heightCm', v)} placeholder="170" style={{ flex: 1 }} />
                <Field label="Weight" unit="kg" value={profile.weightKg} onChangeText={(v) => set('weightKg', v)} placeholder="70" style={{ flex: 1 }} />
              </View>
              <Button title="Continue" disabled={!basicsOk} onPress={() => go(1)} style={{ marginTop: 20 }} />
            </Card>
          ) : (
            <Card>
              <Text style={s.h2}>{q.title}</Text>
              <Text style={s.muted}>{q.subtitle}</Text>
              <View style={{ gap: 10, marginTop: 16 }}>
                {q.options.map((o) => {
                  const on = profile.answers[q.id] === o.value;
                  return (
                    <Pressable key={o.value} onPress={() => answer(q.id, o.value)}
                      style={({ pressed }) => [s.option, on && s.sel, pressed && { transform: [{ scale: 0.98 }] }]}>
                      <Text style={[s.optionText, on && s.selText]}>{o.label}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </Card>
          )}
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

/* ---------- birthday picker ---------- */

const MIN_BIRTH = new Date(1900, 0, 1);
const isoDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const longDate = (d) => d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

function BirthdayPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(null);
  const today = new Date();
  const fallback = new Date(today.getFullYear() - 30, today.getMonth(), today.getDate());

  if (Platform.OS === 'web') {
    // react-native-web renders through react-dom, so a native <input type="date"> works here.
    return (
      <input
        type="date"
        aria-label="Date of birth"
        value={value ? isoDay(value) : ''}
        min={isoDay(MIN_BIRTH)}
        max={isoDay(today)}
        onChange={(e) => {
          const [y, m, d] = e.target.value.split('-').map(Number);
          if (y && m && d) onChange(new Date(y, m - 1, d));
        }}
        style={{
          marginTop: 6, padding: '12px 14px', borderRadius: 14, border: `2px solid ${C.line}`,
          background: '#fffdf6', fontSize: 16, color: C.ink, fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', width: '100%', boxSizing: 'border-box',
        }}
      />
    );
  }

  const show = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: value || fallback, mode: 'date', maximumDate: today, minimumDate: MIN_BIRTH,
        onValueChange: (_e, d) => d && onChange(d),
      });
    } else {
      setDraft(value || fallback);
      setOpen(true);
    }
  };

  return (
    <>
      <Pressable onPress={show} style={[s.input, s.dateBtn]} accessibilityRole="button" accessibilityLabel="Date of birth">
        <Text style={{ fontSize: 16, color: value ? C.ink : '#b3aa92' }}>{value ? longDate(value) : 'Choose your birthday'}</Text>
        <Text style={{ fontSize: 18 }}>📅</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={s.sheetBackdrop} onPress={() => setOpen(false)} />
        <View style={s.sheet}>
          <View style={s.sheetHead}>
            <Pressable onPress={() => setOpen(false)} style={{ padding: 8 }}>
              <Text style={{ color: C.muted, fontSize: 16 }}>Cancel</Text>
            </Pressable>
            <Text style={s.b}>Date of birth</Text>
            <Pressable onPress={() => { onChange(draft); setOpen(false); }} style={{ padding: 8 }}>
              <Text style={{ color: C.accent, fontWeight: '700', fontSize: 16 }}>Done</Text>
            </Pressable>
          </View>
          {draft && (
            <DateTimePicker
              value={draft}
              mode="date"
              display="spinner"
              themeVariant="light"
              textColor={C.ink}
              maximumDate={today}
              minimumDate={MIN_BIRTH}
              onValueChange={(_e, d) => d && setDraft(d)}
            />
          )}
        </View>
      </Modal>
    </>
  );
}

/* ---------- clock ---------- */

const fmtDate = (d) => d.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
const pad = (n) => String(n).padStart(2, '0');

function Clock({ result }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const sec = Math.floor(Math.max(0, result.deathDate - now) / 1000);
  const years = Math.floor(sec / (365.2425 * 86400));
  const days = Math.floor((sec - years * 365.2425 * 86400) / 86400);
  const hh = Math.floor((sec % 86400) / 3600), mm = Math.floor((sec % 3600) / 60), ss = sec % 60;
  const lived = result.age / result.deathAge;

  return (
    <>
      <Card style={{ alignItems: 'center' }}>
        <Text style={s.eyebrow}>YOUR ESTIMATED DATE</Text>
        <Text style={s.date}>{fmtDate(result.deathDate)}</Text>
        <Text style={s.muted}>at age {result.deathAge.toFixed(1)}</Text>
        <View style={s.countdown}>
          <CountBox big={years} small="years" />
          <CountBox big={days} small="days" />
          <CountBox big={`${pad(hh)}:${pad(mm)}:${pad(ss)}`} small="h : m : s" wide />
        </View>
        <View style={s.lifebar}><View style={[s.lifebarFill, { width: `${lived * 100}%` }]} /></View>
        <Text style={s.fine}>{(lived * 100).toFixed(1)}% of your estimated life lived</Text>
      </Card>

      <Card>
        <Text style={s.h2}>Versus average</Text>
        <Text style={s.body}>
          Someone your age and sex is expected to live to <Text style={s.b}>{(result.age + result.baseline).toFixed(1)}</Text>.
          {' '}Your habits {result.adjust >= 0 ? 'add' : 'cost'} you{' '}
          <Text style={[s.b, { color: result.adjust >= 0 ? C.posText : C.red }]}>{Math.abs(result.adjust).toFixed(1)} years</Text>.
        </Text>
      </Card>

      {result.improvements.length > 0 && (
        <Card>
          <Text style={s.h2}>Buy back time</Text>
          {result.improvements.slice(0, 4).map((i) => (
            <View key={i.id} style={s.improve}>
              <View style={{ flex: 1, paddingRight: 8 }}>
                <Text style={s.b}>{i.label}</Text>
                <Text style={s.small}>{i.from} → {i.to}</Text>
              </View>
              <View style={s.pill}><Text style={s.pillText}>+{i.years.toFixed(1)} yrs</Text></View>
            </View>
          ))}
        </Card>
      )}

      <YearsGrid age={result.age} deathAge={result.deathAge} />
    </>
  );
}

function CountBox({ big, small, wide }) {
  return (
    <View style={[s.countBox, wide && { minWidth: 110 }]}>
      <Text style={s.countBig}>{big}</Text>
      <Text style={s.countSmall}>{small}</Text>
    </View>
  );
}

function YearsGrid({ age, deathAge }) {
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 0.35, duration: 800, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  const lived = Math.floor(age);
  return (
    <Card>
      <Text style={s.h2}>Your life in years</Text>
      <Text style={s.small}>Each dot is a year. Filled ones are behind you.</Text>
      <View style={s.years}>
        {Array.from({ length: Math.ceil(deathAge) }, (_, i) => {
          const style = [s.year, i < lived && s.yearLived, i === lived && s.yearNow];
          return i === lived
            ? <Animated.View key={i} style={[style, { opacity: pulse }]} />
            : <View key={i} style={style} />;
        })}
      </View>
    </Card>
  );
}

/* ---------- factors / labs / me ---------- */

function Factors({ result }) {
  const max = Math.max(1, ...result.factors.map((f) => Math.abs(f.years)));
  return (
    <Card>
      <Text style={s.h2}>What moves your date</Text>
      <Text style={s.small}>Years added or lost versus the average person your age.</Text>
      {result.factors.map((f) => (
        <View key={f.id} style={s.factor}>
          <View style={s.fhead}>
            <Text style={s.b}>{f.label}{f.lab ? <Text style={{ color: C.accent, fontSize: 13 }}> · lab</Text> : null}</Text>
            <Text style={[s.b, { color: f.years > 0 ? C.posText : f.years < 0 ? C.red : C.muted }]}>
              {f.years > 0 ? '+' : ''}{f.years.toFixed(1)}
            </Text>
          </View>
          <Text style={s.small}>{f.choice}</Text>
          <View style={s.fbar}>
            <View style={s.fbarMid} />
            <View style={[s.fbarFill, f.years >= 0
              ? { left: '50%', backgroundColor: C.green }
              : { right: '50%', backgroundColor: C.red },
            { width: `${(Math.abs(f.years) / max) * 50}%` }]} />
          </View>
        </View>
      ))}
    </Card>
  );
}

function Labs({ profile, setProfile, result }) {
  const setLab = (id, v) => setProfile((p) => ({ ...p, labs: { ...p.labs, [id]: v } }));
  return (
    <>
      <Card>
        <Text style={s.h2}>Add your labs</Text>
        <Text style={s.small}>Numbers from a recent check-up or blood panel. Leave blank if unknown.</Text>
        {LAB_FIELDS.map((l) => (
          <Field key={l.id} label={l.label} unit={l.unit} value={profile.labs[l.id]} onChangeText={(v) => setLab(l.id, v)} />
        ))}
      </Card>
      <Card>
        <Text style={s.eyebrow}>UPDATED ESTIMATE</Text>
        <Text style={[s.h2, { marginTop: 6 }]}>{fmtDate(result.deathDate)}</Text>
        <Text style={s.muted}>age {result.deathAge.toFixed(1)}</Text>
      </Card>
    </>
  );
}

function Me({ profile, onEdit, onReset }) {
  const b = bmi(num(profile.heightCm), num(profile.weightKg));
  const bd = birthdateOf(profile.birth);
  return (
    <Card>
      <Text style={s.h2}>Your profile</Text>
      <Text style={s.body}>Born {bd?.toLocaleDateString()} · {profile.sex}</Text>
      {b ? <Text style={s.body}>BMI {b.toFixed(1)}</Text> : null}
      <Button title="Retake the quiz" onPress={onEdit} style={{ marginTop: 16 }} />
      <Button kind="danger" title="Erase my data" onPress={onReset} style={{ alignSelf: 'center', marginTop: 8 }} />
      <Text style={s.fine}>
        Everything stays on this device. The estimate starts from an approximate US period life table and adjusts for
        common, well-studied risk factors. It is for entertainment and education, not medical advice.
      </Text>
    </Card>
  );
}

function TabBar({ screen, setScreen }) {
  const insets = useSafeAreaInsets();
  const tabs = [['clock', 'Clock', '◷'], ['factors', 'Factors', '≡'], ['labs', 'Labs', '⚗'], ['me', 'Me', '◉']];
  return (
    <View style={[s.tabbar, { bottom: Math.max(insets.bottom, 12) }]}>
      {tabs.map(([id, label, icon]) => {
        const on = screen === id;
        return (
          <Pressable key={id} onPress={() => setScreen(id)} style={[s.tab, on && s.tabOn]}>
            <Text style={[s.tabIcon, on && { color: C.accent }]}>{icon}</Text>
            <Text style={[s.tabLabel, on && { color: C.accent }]}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ---------- styles ---------- */

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  content: { padding: 16, paddingBottom: 130, gap: 14, width: '100%', maxWidth: 480, alignSelf: 'center' },
  card: { backgroundColor: C.card, borderRadius: 28, padding: 24 },

  welcome: { padding: 16, paddingTop: 40, alignItems: 'center', gap: 12, width: '100%', maxWidth: 480, alignSelf: 'center' },
  brand: { color: '#fff', fontSize: 40, fontWeight: '800', letterSpacing: -1.2, marginTop: 8 },
  stepline: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  dotText: { color: '#fff', fontSize: 18 },
  dash: { flex: 1, borderTopWidth: 2, borderStyle: 'dashed', borderColor: C.accent },

  h1: { fontSize: 32, fontWeight: '800', letterSpacing: -1, color: C.ink, marginBottom: 8 },
  h2: { fontSize: 24, fontWeight: '800', letterSpacing: -0.7, color: C.ink, marginBottom: 6 },
  body: { fontSize: 16, lineHeight: 23, color: C.ink, marginTop: 4 },
  bodyLarge: { fontSize: 18, lineHeight: 25, color: C.ink },
  b: { fontWeight: '700', color: C.ink, fontSize: 16 },
  muted: { color: C.muted, fontSize: 16 },
  small: { color: C.muted, fontSize: 14, marginTop: 2 },
  dimText: { color: C.dim, fontSize: 16 },
  fine: { fontSize: 12, color: '#8b8577', textAlign: 'center', marginTop: 12 },
  label: { fontWeight: '600', fontSize: 15, color: C.ink },

  primary: { backgroundColor: C.accent, borderRadius: 999, paddingVertical: 16, alignItems: 'center' },
  primaryText: { color: '#fff', fontWeight: '700', fontSize: 18 },
  ghost: { paddingVertical: 8 },
  ghostText: { color: '#fff', fontSize: 16 },

  quiz: { padding: 16, width: '100%', maxWidth: 480, alignSelf: 'center' },
  quizhead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progress: { height: 6, backgroundColor: '#2a2a2e', borderRadius: 3, marginTop: 8, marginBottom: 20, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: C.accent },
  input: {
    marginTop: 6, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 14, borderWidth: 2, borderColor: C.line,
    backgroundColor: '#fffdf6', fontSize: 16, color: C.ink,
  },
  row: { flexDirection: 'row', gap: 12 },
  dateBtn: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sheetBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: { backgroundColor: C.card, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: 34 },
  sheetHead: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: 8, borderBottomWidth: 1, borderColor: C.line,
  },
  seg: { flexDirection: 'row', gap: 8, marginTop: 6 },
  segBtn: { flex: 1, paddingVertical: 12, paddingHorizontal: 4, borderRadius: 14, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' },
  segText: { fontSize: 14, color: C.ink, textAlign: 'center' },
  option: { paddingVertical: 16, paddingHorizontal: 18, borderRadius: 18, backgroundColor: C.chip },
  optionText: { fontSize: 17, fontWeight: '600', color: C.ink },
  sel: { backgroundColor: C.accent },
  selText: { color: '#fff' },

  eyebrow: { letterSpacing: 1.5, fontSize: 12, fontWeight: '700', color: C.accent },
  date: { fontSize: 32, fontWeight: '800', letterSpacing: -1, textAlign: 'center', color: C.ink, marginTop: 8 },
  countdown: { flexDirection: 'row', gap: 10, marginVertical: 18 },
  countBox: { backgroundColor: C.ink, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 10, minWidth: 76, alignItems: 'center' },
  countBig: { color: '#fff', fontSize: 22, fontWeight: '700', fontVariant: ['tabular-nums'] },
  countSmall: { color: C.dim, fontSize: 11 },
  lifebar: { height: 10, alignSelf: 'stretch', backgroundColor: C.line, borderRadius: 5, overflow: 'hidden' },
  lifebarFill: { height: '100%', backgroundColor: C.green },
  improve: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1, borderColor: C.line },
  pill: { backgroundColor: '#dff2e1', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 999 },
  pillText: { color: C.posText, fontWeight: '700', fontSize: 14 },
  years: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 10, marginHorizontal: -3 },
  year: { width: '10%', aspectRatio: 1, borderRadius: 999, borderWidth: 2, borderColor: '#cfc5ab', margin: 0, transform: [{ scale: 0.8 }] },
  yearLived: { backgroundColor: C.ink, borderColor: C.ink },
  yearNow: { backgroundColor: C.accent, borderColor: C.accent },

  factor: { paddingVertical: 12, borderTopWidth: 1, borderColor: C.line },
  fhead: { flexDirection: 'row', justifyContent: 'space-between' },
  fbar: { height: 8, backgroundColor: C.chip, borderRadius: 4, marginTop: 6 },
  fbarMid: { position: 'absolute', left: '50%', top: -2, bottom: -2, width: 2, backgroundColor: '#b9af95' },
  fbarFill: { position: 'absolute', top: 0, bottom: 0, borderRadius: 4 },

  tabbar: {
    position: 'absolute', alignSelf: 'center', width: '92%', maxWidth: 448, flexDirection: 'row',
    backgroundColor: '#3c3a34', borderRadius: 999, padding: 6,
  },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: 999 },
  tabOn: { backgroundColor: '#55524a' },
  tabIcon: { color: '#fff', fontSize: 22 },
  tabLabel: { color: '#fff', fontSize: 12 },
});
