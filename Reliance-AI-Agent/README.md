# Reliance AI Market Agent

AI-powered Multi-Agent Stock Intelligence Platform for Reliance Industries.

## Quick Start

```bash
npm install
npm run dev
```

Then open: http://localhost:5173

## Pages
- `/` — Landing page with hero animation
- `/dashboard` — Prediction cards, LLM summary, charts, logs
- `/pipeline` — Full AI agent pipeline visualization
- `/metrics` — Model performance (accuracy, F1, confusion matrix)
- `/about` — Architecture and project info

## To connect your FastAPI backend
Edit `src/services/mockData.js` and replace each function with a real fetch() call:

```js
// Example:
export const getPrediction = async () => {
  const res = await fetch('http://localhost:8000/predict');
  return res.json();
};
```

## Tech Stack
React 18 · Vite · Tailwind CSS · Framer Motion · Recharts · Lucide Icons
