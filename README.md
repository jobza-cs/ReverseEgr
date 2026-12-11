# Lifespan Lab

A React (Vite) life-expectancy app. Answer a short quiz and get an estimated date, a live countdown,
a breakdown of which habits add or cost you years, and a ranked list of the changes worth the most time.
You can add lab values (blood pressure, LDL, HbA1c, resting heart rate) to refine the estimate.

```bash
npm install
npm run dev      # open the printed URL (use your phone on the same Wi-Fi with `npm run dev -- --host`)
npm test         # model tests
npm run build    # static build in dist/
```

How it works: `src/model.js` starts from an approximate US period life table (remaining years by age and sex),
then adds or subtracts years for each risk factor, scaled down as you get older. Data stays in the browser's
localStorage. It is for entertainment and education, not medical advice.
