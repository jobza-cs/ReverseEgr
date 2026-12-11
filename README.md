# Lifespan Lab

A life-expectancy app built with React Native and Expo. It runs on iPhone, Android and the web.
Answer a short quiz to get an estimated date, a live countdown, a breakdown of which habits add or cost
you years, and a ranked list of the changes worth the most time. Add lab values (blood pressure, LDL,
HbA1c, resting heart rate) to refine the estimate.

## Run it on your phone

1. Install **Expo Go** from the App Store or Google Play.
2. On a computer with Node.js:
   ```bash
   npm install
   npx expo start
   ```
3. Scan the QR code with your iPhone camera (or from inside Expo Go on Android).

Use `npx expo start --tunnel` if your phone and computer aren't on the same Wi-Fi.
`npx expo start --web` opens it in a browser.

## Install it as a real app

Build it in the cloud with EAS (no Xcode needed): `npx eas-cli@latest build --platform ios`.
An Apple Developer account is required to put it on an iPhone outside Expo Go.
Change `bundleIdentifier` / `package` in `app.json` to your own first.

## Code

- `App.js`: all screens (welcome, quiz, clock, factors, labs, profile) and styles.
- `src/model.js`: the estimate. It starts from an approximate US period life table (remaining years by
  age and sex), then adds or subtracts years for each risk factor, scaled down as you get older.
- `npm test`: tests for the model.

Answers are stored on the device with AsyncStorage. It is for entertainment and education, not medical advice.

## Also in this repo

- [`dawn/`](dawn/): Dawn, a habit-routine app with an onboarding quiz, a personalized plan, guided journeys and rituals.
