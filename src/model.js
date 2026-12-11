// Life expectancy model.
//
// Baseline: approximate US period life table (remaining years of life at a
// given age, by sex), linearly interpolated. Lifestyle and lab adjustments are
// expressed as "years at age 40" and scaled by how much life remains at the
// user's age, so a 75-year-old quitting smoking does not gain the same raw
// years as a 30-year-old. This is an educational estimate, not medical advice.

const TABLE_AGES = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110];
const REMAINING = {
  male: [74.1, 64.7, 55.0, 45.9, 37.0, 28.5, 20.8, 13.9, 8.1, 4.0, 2.1, 1.0],
  female: [79.8, 70.3, 60.5, 50.9, 41.5, 32.5, 24.0, 16.2, 9.6, 4.8, 2.4, 1.1],
};

export function baselineRemaining(age, sex) {
  const row = sex === 'female' ? REMAINING.female
    : sex === 'male' ? REMAINING.male
    : REMAINING.male.map((m, i) => (m + REMAINING.female[i]) / 2);
  const a = Math.max(0, Math.min(110, age));
  let i = TABLE_AGES.findIndex((t) => t > a) - 1;
  if (i < 0) i = TABLE_AGES.length - 2;
  const t = (a - TABLE_AGES[i]) / (TABLE_AGES[i + 1] - TABLE_AGES[i]);
  return row[i] + (row[i + 1] - row[i]) * t;
}

export function bmi(heightCm, weightKg) {
  if (!heightCm || !weightKg) return null;
  const m = heightCm / 100;
  return weightKg / (m * m);
}

// Each question: id, label, options with a year effect (at age 40).
export const QUESTIONS = [
  {
    id: 'smoking', short: 'Smoking', title: 'Do you smoke?', subtitle: 'Cigarettes, cigars or vaping nicotine.',
    options: [
      { value: 'never', label: 'Never', years: 0 },
      { value: 'former', label: 'I quit', years: -2 },
      { value: 'light', label: 'Occasionally', years: -5 },
      { value: 'heavy', label: 'Daily', years: -10 },
    ],
  },
  {
    id: 'exercise', short: 'Exercise', title: 'How much do you move?', subtitle: 'Brisk walking, sport, gym, cycling…',
    options: [
      { value: 'none', label: 'Rarely', years: -3 },
      { value: 'some', label: '1–2 times a week', years: 0 },
      { value: 'regular', label: '3–4 times a week', years: 2.5 },
      { value: 'daily', label: 'Almost every day', years: 3.5 },
    ],
  },
  {
    id: 'diet', short: 'Diet', title: 'How would you rate your diet?', subtitle: 'Vegetables, whole foods, fibre vs. processed food.',
    options: [
      { value: 'poor', label: 'Mostly processed', years: -2.5 },
      { value: 'average', label: 'Mixed', years: 0 },
      { value: 'good', label: 'Mostly whole foods', years: 2 },
    ],
  },
  {
    id: 'alcohol', short: 'Alcohol', title: 'How much do you drink?', subtitle: 'One drink = a beer, a glass of wine or a shot.',
    options: [
      { value: 'none', label: 'Never', years: 0 },
      { value: 'light', label: 'A few a week', years: 0 },
      { value: 'moderate', label: '1–2 a day', years: -1.5 },
      { value: 'heavy', label: '3+ a day', years: -6 },
    ],
  },
  {
    id: 'sleep', short: 'Sleep', title: 'How long do you sleep?', subtitle: 'On a typical night.',
    options: [
      { value: 'short', label: 'Under 6 hours', years: -2 },
      { value: 'ok', label: '6–7 hours', years: -0.5 },
      { value: 'good', label: '7–9 hours', years: 1 },
      { value: 'long', label: 'Over 9 hours', years: -1 },
    ],
  },
  {
    id: 'stress', short: 'Stress', title: 'How stressed do you feel?', subtitle: 'Most weeks.',
    options: [
      { value: 'low', label: 'Rarely', years: 1 },
      { value: 'medium', label: 'Sometimes', years: 0 },
      { value: 'high', label: 'Constantly', years: -2 },
    ],
  },
  {
    id: 'social', short: 'Social connection', title: 'How connected do you feel?', subtitle: 'Friends, family, community.',
    options: [
      { value: 'isolated', label: 'Often lonely', years: -2.5 },
      { value: 'some', label: 'A few close people', years: 0 },
      { value: 'strong', label: 'Very connected', years: 1.5 },
    ],
  },
  {
    id: 'family', short: 'Family history', title: 'Family history', subtitle: 'Your parents and grandparents.',
    options: [
      { value: 'long', label: 'Someone lived past 90', years: 2 },
      { value: 'average', label: 'Nothing notable', years: 0 },
      { value: 'early', label: 'Heart disease or cancer before 60', years: -2.5 },
    ],
  },
  {
    id: 'conditions', short: 'Health conditions', title: 'Any long-term conditions?', subtitle: 'Diagnosed by a doctor.',
    options: [
      { value: 'none', label: 'None', years: 0 },
      { value: 'bp', label: 'High blood pressure', years: -2 },
      { value: 'diabetes', label: 'Diabetes', years: -5 },
      { value: 'heart', label: 'Heart disease', years: -6 },
    ],
  },
];

const LABS = [
  {
    id: 'systolic', label: 'Systolic blood pressure', unit: 'mmHg',
    effect: (v) => (v >= 160 ? -4 : v >= 140 ? -2.5 : v >= 130 ? -1 : v < 120 ? 0.5 : 0),
  },
  {
    id: 'ldl', label: 'LDL cholesterol', unit: 'mg/dL',
    effect: (v) => (v >= 190 ? -3 : v >= 160 ? -1.5 : v < 100 ? 0.5 : 0),
  },
  {
    id: 'hba1c', label: 'HbA1c', unit: '%',
    effect: (v, a) => (a.conditions === 'diabetes' ? 0 : v >= 6.5 ? -4 : v >= 5.7 ? -1.5 : 0),
  },
  {
    id: 'restingHr', label: 'Resting heart rate', unit: 'bpm',
    effect: (v) => (v >= 90 ? -2 : v >= 80 ? -1 : v < 60 ? 1 : 0),
  },
];
export const LAB_FIELDS = LABS;

function bmiEffect(b) {
  if (b == null) return 0;
  if (b < 18.5) return -2;
  if (b < 25) return 0.5;
  if (b < 30) return -1;
  if (b < 35) return -3;
  if (b < 40) return -5;
  return -7;
}

export function ageFromBirthdate(birthdate, now = new Date()) {
  const b = new Date(birthdate);
  return (now - b) / (365.2425 * 24 * 3600 * 1000);
}

// profile: { birthdate, sex, heightCm, weightKg, answers: {id: value}, labs: {id: number} }
export function estimate(profile, now = new Date()) {
  const age = ageFromBirthdate(profile.birthdate, now);
  const base = baselineRemaining(age, profile.sex);
  // Scale adjustments relative to remaining life at 40.
  const scale = Math.max(0.12, Math.min(1.25, base / baselineRemaining(40, profile.sex)));

  const factors = [];
  for (const q of QUESTIONS) {
    const v = profile.answers?.[q.id];
    const opt = q.options.find((o) => o.value === v);
    if (opt) factors.push({ id: q.id, label: q.short, choice: opt.label, years: opt.years * scale });
  }
  const b = bmi(profile.heightCm, profile.weightKg);
  if (b != null) {
    factors.push({ id: 'bmi', label: 'Body mass index', choice: b.toFixed(1), years: bmiEffect(b) * scale });
  }
  for (const lab of LABS) {
    const v = Number(profile.labs?.[lab.id]);
    if (profile.labs?.[lab.id] !== undefined && profile.labs?.[lab.id] !== '' && Number.isFinite(v)) {
      factors.push({ id: lab.id, label: lab.label, choice: `${v} ${lab.unit}`, years: lab.effect(v, profile.answers || {}) * scale, lab: true });
    }
  }

  const adjust = factors.reduce((s, f) => s + f.years, 0);
  const remaining = Math.max(0.5, base + adjust);
  const deathDate = new Date(now.getTime() + remaining * 365.2425 * 24 * 3600 * 1000);
  return {
    age,
    baseline: base,
    adjust,
    remaining,
    deathAge: age + remaining,
    deathDate,
    factors: factors.sort((x, y) => x.years - y.years),
    improvements: improvements(profile, scale),
  };
}

// Best achievable gain for each answer the user could change.
function improvements(profile, scale) {
  const out = [];
  for (const q of QUESTIONS) {
    if (q.id === 'family' || q.id === 'conditions') continue;
    const cur = q.options.find((o) => o.value === profile.answers?.[q.id]);
    if (!cur) continue;
    const best = q.options.reduce((a, o) => (o.years > a.years ? o : a), cur);
    const gain = (best.years - cur.years) * scale;
    if (gain > 0.05) out.push({ id: q.id, from: cur.label, to: best.label, label: q.short, years: gain });
  }
  const b = bmi(profile.heightCm, profile.weightKg);
  if (b != null && bmiEffect(b) < 0.5) {
    out.push({ id: 'bmi', label: 'Body mass index', from: b.toFixed(1), to: '18.5–25', years: (0.5 - bmiEffect(b)) * scale });
  }
  return out.sort((x, y) => y.years - x.years);
}
