# Dawn

A habit and routine app built with React Native and Expo (SDK 58, Expo Router). It runs on iPhone, Android and the web.
The onboarding flow works like the quiz funnels used by habit apps. Dawn's name, artwork and copy are its own.

## What it does

1. **Onboarding quiz**: 15 screens. Goals, name, age, sleep, rested, wake time, morning time, energy,
   activity, future self, obstacles, three short "why this works" screens, and a signed commitment.
2. **Loading screen**: "Creating your plan", a progress ring and four steps.
3. **Your plan**: the journey chosen from your answers, your first habit and ritual time, three insights
   drawn from your answers, a 4-week outlook and what you get. There is no email capture or paywall.
4. **The app**
   - **Today**: morning, afternoon and evening rituals with check-off habits, a daily progress bar,
     a streak, and the current journey step.
   - **Journey**: five steps, each with a short letter. Habit steps unlock the next step after 3 days done.
     One-time tasks unlock it as soon as you mark them done. There are five journeys: Morning Spark, Wind Down,
     Clear Mind, Kind to Me and Move More.
   - **Ritual player**: press ▶ on a ritual to go through it habit by habit with a timer.
   - **Habits**: a library of 20 habits. Add one to a ritual, or move it between morning, afternoon and evening.
   - **Me**: current and best streak, totals, the last 7 days, and "Start over".

Everything is stored on the device with AsyncStorage.

## Run it

```bash
cd dawn
npm install
npx expo start          # scan the QR code with Expo Go
npx expo start --web    # or open it in a browser
```

## Code

- `src/app/`: routes. `onboarding.tsx`, `plan.tsx`, `(tabs)/today|journey|habits|me.tsx`, `ritual.tsx`, `step.tsx`.
- `src/lib/data.ts`: habits and journeys, including the letters.
- `src/lib/quiz.ts`: quiz steps and `buildPlan()`, which turns answers into a journey, first habit and insights.
- `src/lib/store.tsx`: app state, persistence, streaks.

## Screenshots

See `docs/`: `onboarding-1.png`, `onboarding-2.png`, `app-1.png`, `app-2.png`.
