# Reliance AI Agent — Multi-Agent Stock Prediction System

A multi-agent ML system that predicts next-session price movement for **Reliance Industries (RELIANCE.NS)** by fusing technical analysis, macroeconomic indicators, and news sentiment — with an LLM layer that explains the prediction in plain language.

> **Disclaimer:** This is an educational/portfolio project, not a financial tool. Daily stock direction prediction is inherently close to a coin flip; treat all outputs as a demonstration of the pipeline, not investment advice.

---

## Features

- **Technical agent** — XGBoost regressor + classifier trained on 60 engineered features (SMA/EMA/RSI/MACD/Bollinger Bands/lagged closes/volume)
- **Macro agent** — separate XGBoost model on Nifty, Brent Crude, USD/INR, Gold, India VIX
- **News sentiment agent** — FinBERT-scored headlines with a decay mechanism for no-news days, shifted to avoid same-day look-ahead leakage
- **Fusion agent** — combines technical + macro predicted moves into a price range, calibrated against a measured ~60% historical range-containment accuracy
- **LLM summary agent** — Gemini turns the numeric output into a plain-language explanation, sentiment label, key factors, and risks
- **React dashboard** — live prediction cards, LLM summary, and real backtested charts

## Tech Stack

| Layer | Tech |
|---|---|
| ML models | XGBoost, scikit-learn |
| NLP | FinBERT (sentiment), Gemini API (summarization) |
| Backend | FastAPI, pandas, yfinance |
| Frontend | React, Tailwind CSS, Framer Motion, Recharts |

## Setup

### Backend
```bash
cd Stock_Predictor
pip install -r requirements.txt
# add GEMINI_API_KEY to a .env file in this folder
uvicorn main:app --reload
```

### Frontend
```bash
cd Reliance-AI-Agent
npm install
npm run dev
```

## Known Limitations

- Directional accuracy is modest (~55-60%), consistent with the difficulty of daily stock prediction — this is expected, not a bug
- Predictions are cached per backend session, not recomputed live on every request
- Currently single-ticker (RELIANCE.NS); not generalized to other stocks

## Roadmap

- [ ] Vector DB (news + LLM summary retrieval) for a RAG-based chatbot
- [ ] Numeric similarity search (KNN) over historical technical/macro states for "similar past days"
- [ ] Persisted model metrics per training run
- [ ] Deployment (Vercel frontend + hosted backend)

---

Built by Riyan Garg