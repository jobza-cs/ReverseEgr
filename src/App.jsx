import { useEffect, useMemo, useState } from 'react';
import { QUESTIONS, LAB_FIELDS, estimate, bmi } from './model.js';

const STORE = 'lifespan-lab:profile';
const empty = { birthdate: '', sex: '', heightCm: '', weightKg: '', answers: {}, labs: {} };

function load() {
  try { return { ...empty, ...JSON.parse(localStorage.getItem(STORE)) }; } catch { return empty; }
}

export default function App() {
  const [profile, setProfile] = useState(load);
  const [screen, setScreen] = useState(() => (load().done ? 'clock' : 'welcome'));
  useEffect(() => localStorage.setItem(STORE, JSON.stringify(profile)), [profile]);

  const result = useMemo(() => (profile.done ? estimate(profile) : null), [profile]);

  if (screen === 'welcome') return <Welcome onStart={() => setScreen('quiz')} />;
  if (screen === 'quiz' || !result) {
    return (
      <Quiz
        profile={profile}
        setProfile={setProfile}
        onCancel={profile.done ? () => setScreen('clock') : () => setScreen('welcome')}
        onDone={() => { setProfile((p) => ({ ...p, done: true })); setScreen('clock'); }}
      />
    );
  }

  return (
    <div className="app">
      <main className="content">
        {screen === 'clock' && <Clock result={result} />}
        {screen === 'factors' && <Factors result={result} />}
        {screen === 'labs' && <Labs profile={profile} setProfile={setProfile} result={result} />}
        {screen === 'me' && (
          <Me
            profile={profile}
            onEdit={() => setScreen('quiz')}
            onReset={() => { if (confirm('Erase your answers?')) { setProfile(empty); setScreen('welcome'); } }}
          />
        )}
      </main>
      <nav className="tabbar">
        {[['clock', 'Clock', '◷'], ['factors', 'Factors', '≡'], ['labs', 'Labs', '⚗'], ['me', 'Me', '◉']].map(([id, label, icon]) => (
          <button key={id} className={screen === id ? 'active' : ''} onClick={() => setScreen(id)}>
            <span className="icon">{icon}</span>{label}
          </button>
        ))}
      </nav>
    </div>
  );
}

function Logo({ size = 64 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="16" fill="var(--accent)" />
      <path d="M32 14a18 18 0 1 0 18 18" fill="none" stroke="var(--ink)" strokeWidth="6" strokeLinecap="round" />
      <path d="M32 22v11l7 5" fill="none" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" />
      <circle cx="49" cy="17" r="4" fill="var(--green)" />
    </svg>
  );
}

function Welcome({ onStart }) {
  const steps = [
    ['See your date', 'An instant life expectancy estimate built from population life tables and well-studied risk factors.'],
    ['Add your labs', 'Enter blood pressure, cholesterol and HbA1c to sharpen the estimate.'],
    ['Buy back time', 'See which habits add the most years, ranked for you.'],
  ];
  return (
    <div className="welcome">
      <Logo size={88} />
      <h1 className="brand">Lifespan Lab</h1>
      <p className="muted">How much time do you have — and how much more can you get?</p>
      <div className="steps">
        {steps.map(([t, d], i) => (
          <div className="card step" key={t}>
            <div className="stepline"><span className="dot">{i + 1}</span><span className="dash" /></div>
            <h2>{t}</h2>
            <p>{d}</p>
          </div>
        ))}
      </div>
      <button className="primary big" onClick={onStart}>Find my date</button>
      <p className="fine">For entertainment and education. Not medical advice.</p>
    </div>
  );
}

function Quiz({ profile, setProfile, onCancel, onDone }) {
  const [step, setStep] = useState(0);
  const total = QUESTIONS.length + 1;
  const set = (k, v) => setProfile((p) => ({ ...p, [k]: v }));
  const answer = (id, v) => {
    setProfile((p) => ({ ...p, answers: { ...p.answers, [id]: v } }));
    setTimeout(() => (step + 1 < total ? setStep(step + 1) : onDone()), 180);
  };
  const basicsOk = profile.birthdate && profile.sex && new Date(profile.birthdate) < new Date();

  return (
    <div className="quiz">
      <header className="quizhead">
        <button className="ghost" onClick={() => (step ? setStep(step - 1) : onCancel())}>‹ Back</button>
        <span className="muted">{step + 1} / {total}</span>
      </header>
      <div className="progress"><div style={{ width: `${((step + 1) / total) * 100}%` }} /></div>

      {step === 0 ? (
        <section className="card">
          <h2>The basics</h2>
          <label>Date of birth
            <input type="date" value={profile.birthdate} max={new Date().toISOString().slice(0, 10)}
              onChange={(e) => set('birthdate', e.target.value)} />
          </label>
          <div className="label">Sex at birth</div>
          <div className="seg">
            {[['female', 'Female'], ['male', 'Male'], ['other', 'Prefer not to say']].map(([v, l]) => (
              <button key={v} className={profile.sex === v ? 'sel' : ''} onClick={() => set('sex', v)}>{l}</button>
            ))}
          </div>
          <div className="row">
            <label>Height (cm)
              <input type="number" inputMode="decimal" value={profile.heightCm} placeholder="170"
                onChange={(e) => set('heightCm', e.target.value && Number(e.target.value))} />
            </label>
            <label>Weight (kg)
              <input type="number" inputMode="decimal" value={profile.weightKg} placeholder="70"
                onChange={(e) => set('weightKg', e.target.value && Number(e.target.value))} />
            </label>
          </div>
          <button className="primary big" disabled={!basicsOk} onClick={() => setStep(1)}>Continue</button>
        </section>
      ) : (
        (() => {
          const q = QUESTIONS[step - 1];
          return (
            <section className="card" key={q.id}>
              <h2>{q.title}</h2>
              <p className="muted">{q.subtitle}</p>
              <div className="options">
                {q.options.map((o) => (
                  <button key={o.value} className={profile.answers[q.id] === o.value ? 'option sel' : 'option'}
                    onClick={() => answer(q.id, o.value)}>{o.label}</button>
                ))}
              </div>
            </section>
          );
        })()
      )}
    </div>
  );
}

const fmtDate = (d) => d.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

function Clock({ result }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const ms = Math.max(0, result.deathDate - now);
  const s = Math.floor(ms / 1000);
  const years = Math.floor(s / (365.2425 * 86400));
  const days = Math.floor((s - years * 365.2425 * 86400) / 86400);
  const hh = Math.floor((s % 86400) / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
  const pad = (n) => String(n).padStart(2, '0');
  const lived = result.age / result.deathAge;

  return (
    <>
      <section className="card hero">
        <div className="eyebrow">Your estimated date</div>
        <h1 className="date">{fmtDate(result.deathDate)}</h1>
        <p className="muted">at age {result.deathAge.toFixed(1)}</p>
        <div className="countdown">
          <div><b>{years}</b><span>years</span></div>
          <div><b>{days}</b><span>days</span></div>
          <div><b>{pad(hh)}:{pad(mm)}:{pad(ss)}</b><span>h : m : s</span></div>
        </div>
        <div className="lifebar"><div style={{ width: `${lived * 100}%` }} /></div>
        <p className="fine">{(lived * 100).toFixed(1)}% of your estimated life lived</p>
      </section>

      <section className="card">
        <h2>Versus average</h2>
        <p>
          Someone your age and sex is expected to live to <b>{(result.age + result.baseline).toFixed(1)}</b>.
          Your habits {result.adjust >= 0 ? 'add' : 'cost'} you{' '}
          <b className={result.adjust >= 0 ? 'pos' : 'neg'}>{Math.abs(result.adjust).toFixed(1)} years</b>.
        </p>
      </section>

      {result.improvements.length > 0 && (
        <section className="card">
          <h2>Buy back time</h2>
          {result.improvements.slice(0, 4).map((i) => (
            <div className="improve" key={i.id}>
              <div><b>{i.label}</b><div className="muted small">{i.from} → {i.to}</div></div>
              <span className="pill pos">+{i.years.toFixed(1)} yrs</span>
            </div>
          ))}
        </section>
      )}

      <WeeksGrid age={result.age} deathAge={result.deathAge} />
    </>
  );
}

function WeeksGrid({ age, deathAge }) {
  const years = Math.ceil(deathAge);
  const livedYears = Math.floor(age);
  return (
    <section className="card">
      <h2>Your life in years</h2>
      <p className="muted small">Each dot is a year. Filled ones are behind you.</p>
      <div className="years">
        {Array.from({ length: years }, (_, i) => (
          <span key={i} className={i < livedYears ? 'y lived' : i === livedYears ? 'y now' : 'y'} />
        ))}
      </div>
    </section>
  );
}

function Factors({ result }) {
  const max = Math.max(1, ...result.factors.map((f) => Math.abs(f.years)));
  return (
    <section className="card">
      <h2>What moves your date</h2>
      <p className="muted small">Years added or lost versus the average person your age.</p>
      {result.factors.map((f) => (
        <div className="factor" key={f.id}>
          <div className="fhead"><span>{f.label}{f.lab && <em> · lab</em>}</span>
            <span className={f.years > 0 ? 'pos' : f.years < 0 ? 'neg' : 'muted'}>{f.years > 0 ? '+' : ''}{f.years.toFixed(1)}</span>
          </div>
          <div className="muted small">{f.choice}</div>
          <div className="fbar">
            <div className={f.years >= 0 ? 'p' : 'n'} style={{ width: `${(Math.abs(f.years) / max) * 50}%` }} />
          </div>
        </div>
      ))}
    </section>
  );
}

function Labs({ profile, setProfile, result }) {
  const setLab = (id, v) => setProfile((p) => ({ ...p, labs: { ...p.labs, [id]: v } }));
  return (
    <>
      <section className="card">
        <h2>Add your labs</h2>
        <p className="muted small">Numbers from a recent check-up or blood panel. Leave blank if unknown.</p>
        {LAB_FIELDS.map((l) => (
          <label key={l.id}>{l.label} <span className="muted">({l.unit})</span>
            <input type="number" inputMode="decimal" value={profile.labs[l.id] ?? ''}
              onChange={(e) => setLab(l.id, e.target.value)} />
          </label>
        ))}
      </section>
      <section className="card">
        <div className="eyebrow">Updated estimate</div>
        <h2>{fmtDate(result.deathDate)}</h2>
        <p className="muted">age {result.deathAge.toFixed(1)}</p>
      </section>
    </>
  );
}

function Me({ profile, onEdit, onReset }) {
  const b = bmi(profile.heightCm, profile.weightKg);
  return (
    <section className="card">
      <h2>Your profile</h2>
      <p>Born {new Date(profile.birthdate).toLocaleDateString()} · {profile.sex}</p>
      {b && <p>BMI {b.toFixed(1)}</p>}
      <button className="primary big" onClick={onEdit}>Retake the quiz</button>
      <button className="ghost danger" onClick={onReset}>Erase my data</button>
      <p className="fine">
        Everything stays on this device. The estimate starts from an approximate US period life table and
        adjusts for common, well-studied risk factors. It is for entertainment and education, not medical advice.
      </p>
    </section>
  );
}
