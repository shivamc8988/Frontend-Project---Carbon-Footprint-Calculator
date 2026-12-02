# CarbonLens - Carbon Footprint Calculator

An India-first carbon footprint calculator built with React + Vite. Enter everyday activities,
see your yearly CO₂e with interactive charts, and get a ranked plan to reduce it with the kg and
the rupees you save.

Frontend Development end-semester project - Shivam Chaubey (Roll No. 22515000124, Section NB), GLA University.

## Run

```
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests (Node's built-in test runner)
npm run build    # production files in dist/
```

## Features

- Quick Mode (9 questions) and Detailed Mode, Student / Professional / Household profiles, Accuracy Meter
- Step-by-step wizard with validation and a Live Counter
- Dashboard: total with range, Eco-grade, hotspot sentence, category doughnut, top-5 bar, benchmark bar, real-life equivalents
- "Show the maths" for every number (formula, factor, source, year)
- Ranked action plan, Impact × Effort view, 30-day challenge
- What-If Lab with the Rupee Meter
- History with a linear-regression forecast, PNG report card, challenge-a-friend link, dark mode

No login, no server: data stays in the browser's localStorage.

## Structure

- `public/data/factors.json` - every emission factor with value, unit, source, year and confidence
- `public/data/tips.json` - reduction tips
- `src/utils` - `calc.js` (calculation engine), `tips.js`, `questions.js`, `validate.js`, `storage.js`, `share.js`, `reportCard.js`
- `src/components` - screens, results tabs, `ChartBox` (Chart.js) and `MathsModal`
- `tests` - unit tests, including the worked examples from the PRD
- `report` - final project report (.docx / .pdf) and its figures
