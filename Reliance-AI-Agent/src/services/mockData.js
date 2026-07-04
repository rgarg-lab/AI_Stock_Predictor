/**
 * Mock API Service Layer
 * Replace these functions with real API calls to your FastAPI backend.
 *
 * Future endpoints:
 *   GET  /predict  → getPrediction()
 *   GET  /history  → getHistory()
 *   POST /chat     → sendChatMessage()
 *   GET  /metrics  → getModelMetrics()
 *   GET  /agents   → getAgentStatus()
 */

// Simulated latency for realistic feel
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

// ─── PREDICTION DATA ────────────────────────────────────────────────────────

export const getPrediction = async () => {
  await delay(600);
  return {
    latestClose: 1263.0,
    predictedDirection: "UP",
    predictedMove: +0.42,
    predictedHigh: 1284.5,
    predictedLow: 1249.8,
    confidence: 67,
    recommendation: "HOLD / Weak Buy",
    recommendationStrength: "HOLD",
    timestamp: new Date().toISOString(),
    sessionDate: "2025-01-15",
    volume: "12.4M",
    marketCap: "₹17.1T",
    pe: 28.4,
    week52High: 1608.0,
    week52Low: 1116.0,
  };
};

// ─── LLM SUMMARY ────────────────────────────────────────────────────────────

export const getLLMSummary = async () => {
  await delay(800);
  return {
    summary: `Reliance Industries is expected to move slightly upward in the next trading session with a projected gain of +0.42%. The prediction is supported by improving momentum indicators and broadly neutral market sentiment.

RSI at 52 indicates the stock is neither overbought nor oversold, suggesting room for modest upside movement. The MACD crossover pattern shows early signs of bullish momentum, though the signal remains weak. EMA-20 is converging toward EMA-50, which could act as a near-term catalyst.

Sector-wide, the energy and telecom segments are showing resilience amid macro uncertainty. NIFTY50 is trading near support, which historically correlates with Reliance outperformance.

FinBERT sentiment analysis across 47 recent news articles returned a neutral-to-slightly-positive score of +0.18, with key themes around 5G expansion and Jio subscriber growth providing positive sentiment offsets against global oil price headwinds.`,
    sentiment: "Neutral-Bullish",
    keyFactors: [
      "RSI recovery above 50",
      "Weak MACD bullish crossover",
      "Positive Jio subscriber sentiment",
      "NIFTY near support zone",
      "Stable crude oil outlook",
    ],
    risks: [
      "Global macro headwinds",
      "Oil price volatility",
      "Weak MACD confirmation",
    ],
  };
};

// ─── HISTORY DATA ────────────────────────────────────────────────────────────

export const getHistory = async (days = 60) => {
  const res = await fetch(`http://localhost:8000/api/history?days=${days}`);

  if (!res.ok) {
    throw new Error("Failed to fetch history data");
  }

  return await res.json();
};

// ─── AGENT STATUS ─────────────────────────────────────────────────────────────

export const getAgentStatus = async () => {
  await delay(300);
  return [
    {
      id: "market-data",
      name: "Market Data Agent",
      shortName: "MarketData",
      status: "completed",
      duration: "0.8s",
      description: "Downloads latest OHLCV price data for Reliance Industries. Fetches from NSE feed, updates local datasets, and validates data integrity.",
      metrics: { records: "2,340", lastUpdate: "09:30:01", source: "NSE" },
      color: "#3b82f6",
    },
    {
      id: "technical",
      name: "Technical Indicator Agent",
      shortName: "TechnicalAI",
      status: "completed",
      duration: "1.2s",
      description: "Computes RSI, MACD, EMA-9/20/50, SMA-200, Bollinger Bands, ATR, and 12 lag features across multiple timeframes.",
      metrics: { indicators: "18", rsi: "52.3", macd: "+0.12" },
      color: "#8b5cf6",
    },
    {
      id: "news",
      name: "News Sentiment Agent",
      shortName: "FinBERT",
      status: "completed",
      duration: "2.1s",
      description: "Processes 47 recent financial news articles using FinBERT transformer. Generates sentiment embeddings and weighted sentiment scores.",
      metrics: { articles: "47", sentiment: "+0.18", model: "FinBERT" },
      color: "#06b6d4",
    },
    {
      id: "macro",
      name: "Macro Analysis Agent",
      shortName: "MacroAI",
      status: "completed",
      duration: "0.9s",
      description: "Analyzes NIFTY50 movement, sectoral indices (Energy, Telecom), FII/DII flows, and global macro factors including DXY and crude oil.",
      metrics: { nifty: "+0.31%", crude: "$78.4", fii: "-₹234Cr" },
      color: "#10b981",
    },
    {
      id: "prediction",
      name: "Prediction Agent",
      shortName: "XGBoost",
      status: "completed",
      duration: "1.5s",
      description: "Runs ensemble of 3 trained XGBoost models to predict direction, percentage move, intraday high, and intraday low.",
      metrics: { models: "3", accuracy: "71.2%", features: "47" },
      color: "#f59e0b",
    },
    {
      id: "confidence",
      name: "Confidence Agent",
      shortName: "ConfAI",
      status: "completed",
      duration: "0.4s",
      description: "Evaluates signal agreement across all sub-models, calculates prediction entropy, and generates a calibrated confidence score.",
      metrics: { score: "67%", agreement: "3/3", entropy: "0.41" },
      color: "#ec4899",
    },
    {
      id: "llm",
      name: "LLM Summary Agent",
      shortName: "GPT-4o",
      status: "completed",
      duration: "3.2s",
      description: "Synthesizes all agent outputs into a natural language market narrative using a fine-tuned language model with financial reasoning.",
      metrics: { tokens: "847", model: "GPT-4o", latency: "3.2s" },
      color: "#a855f7",
    },
    {
      id: "decision",
      name: "Decision Agent",
      shortName: "Decision",
      status: "completed",
      duration: "0.2s",
      description: "Applies rule-based logic over prediction, confidence, and sentiment to issue a final BUY / SELL / HOLD recommendation.",
      metrics: { decision: "HOLD", strength: "Weak Buy", risk: "Low" },
      color: "#10b981",
    },
  ];
};

// ─── LOGS ────────────────────────────────────────────────────────────────────

export const getPipelineLogs = async () => {
  await delay(200);
  return [
    { time: "09:30:01", level: "INFO", agent: "MarketData", message: "NSE connection established. Fetching OHLCV data for RELIANCE.NS" },
    { time: "09:30:08", level: "SUCCESS", agent: "MarketData", message: "2,340 records updated. Latest close: ₹1263.00. Volume: 12.4M" },
    { time: "09:30:09", level: "INFO", agent: "TechnicalAI", message: "Computing technical indicators across 4 timeframes..." },
    { time: "09:30:21", level: "SUCCESS", agent: "TechnicalAI", message: "18 features computed. RSI=52.3, MACD=+0.12, BB-Width=2.1%" },
    { time: "09:30:22", level: "INFO", agent: "FinBERT", message: "Fetching financial news from Reuters, Moneycontrol, Economic Times..." },
    { time: "09:30:43", level: "INFO", agent: "FinBERT", message: "Processing 47 articles through FinBERT model..." },
    { time: "09:31:03", level: "SUCCESS", agent: "FinBERT", message: "Sentiment score: +0.18 (Neutral-Bullish). Key topic: Jio 5G expansion" },
    { time: "09:31:04", level: "INFO", agent: "MacroAI", message: "Fetching NIFTY50, sectoral indices, FII/DII data..." },
    { time: "09:31:13", level: "SUCCESS", agent: "MacroAI", message: "NIFTY: +0.31%, Energy sector: +0.12%, FII: -₹234Cr" },
    { time: "09:31:14", level: "INFO", agent: "XGBoost", message: "Preparing 47 features for ensemble inference..." },
    { time: "09:31:14", level: "INFO", agent: "XGBoost", message: "Running Direction model (XGB-clf-v3)..." },
    { time: "09:31:15", level: "INFO", agent: "XGBoost", message: "Running Move% model (XGB-reg-v2)..." },
    { time: "09:31:16", level: "INFO", agent: "XGBoost", message: "Running High/Low models (XGB-range-v1)..." },
    { time: "09:31:29", level: "SUCCESS", agent: "XGBoost", message: "Prediction complete → UP +0.42% | High: ₹1284.50 | Low: ₹1249.80" },
    { time: "09:31:29", level: "INFO", agent: "ConfAI", message: "Calculating signal agreement and prediction confidence..." },
    { time: "09:31:33", level: "SUCCESS", agent: "ConfAI", message: "Confidence: 67% | Signal agreement: 3/3 | Entropy: 0.41" },
    { time: "09:31:34", level: "INFO", agent: "GPT-4o", message: "Synthesizing market narrative from all agent outputs..." },
    { time: "09:34:46", level: "SUCCESS", agent: "GPT-4o", message: "Market summary generated. 847 tokens used. Latency: 3.2s" },
    { time: "09:34:47", level: "INFO", agent: "Decision", message: "Evaluating recommendation rules against prediction & confidence..." },
    { time: "09:34:49", level: "SUCCESS", agent: "Decision", message: "Final recommendation: HOLD / Weak Buy. Risk level: Low" },
    { time: "09:34:49", level: "COMPLETE", agent: "Pipeline", message: "✓ Full pipeline executed in 4m 48s. Prediction ready." },
  ];
};

// ─── MODEL METRICS ─────────────────────────────────────────────────────────
export const getModelMetrics = async () => {
  await delay(500);
  return {
    direction: {
      accuracy: 58.15,
      precision: 56.78,
      recall: 62.43,
      f1: 59.47,
      auc: 0.58,
    },
    regression: {
      mae: 1.0029,
      rmse: 1.3502,
      r2: -0.0346,
      mape: 1.00,
    },
    confusionMatrix: {
      tn: 101,
      fp: 86,
      fn: 68,
      tp: 113,
    },
    featureImportance: [
      { feature: "Close_Lag_26", importance: 0.022403, category: "Lag" },
      { feature: "EMA_12", importance: 0.021527, category: "Technical" },
      { feature: "Close_Lag_30", importance: 0.021283, category: "Lag" },
      { feature: "Close_Lag_19", importance: 0.021225, category: "Lag" },
      { feature: "Close_Lag_22", importance: 0.020434, category: "Lag" },
      { feature: "SMA_10", importance: 0.020331, category: "Technical" },
      { feature: "Close_Lag_8", importance: 0.020212, category: "Lag" },
      { feature: "Close_Lag_13", importance: 0.019913, category: "Lag" },
      { feature: "Close_Lag_16", importance: 0.019855, category: "Lag" },
      { feature: "Close_Lag_9", importance: 0.01958, category: "Lag" },
    ],
    trainingHistory: Array.from({ length: 50 }, (_, i) => ({
      epoch: i + 1,
      trainLoss: parseFloat((0.72 * Math.exp(-i * 0.055) + 0.47).toFixed(4)),
      valLoss: parseFloat((0.70 * Math.exp(-i * 0.045) + 0.52).toFixed(4)),
    })),
  };
};

// ─── CHAT ─────────────────────────────────────────────────────────────────────

const chatResponses = {
  default: [
    `Based on the current analysis from our multi-agent pipeline, the prediction is driven primarily by RSI recovery above the 50 threshold, a weak MACD bullish crossover, and neutral-positive news sentiment from Jio's 5G expansion announcements. The ensemble of 3 XGBoost models reached unanimous agreement on the UP direction with 67% confidence.`,
    `Our FinBERT news agent processed 47 recent articles with an aggregate sentiment score of +0.18. Key positive themes include Jio subscriber growth milestones and Reliance Retail expansion. The macro environment shows NIFTY trading near support levels, which historically correlates with Reliance outperformance.`,
    `The confidence score of 67% reflects moderate certainty. It's computed by measuring signal agreement across all 3 prediction sub-models, calculating prediction entropy, and cross-validating with sentiment and macro signals. A score above 65% typically indicates a reliable but not high-conviction signal.`,
  ],
  buy: `Given the HOLD / Weak Buy recommendation and 67% confidence, a cautious approach would be appropriate. Our models suggest limited downside (predicted low: ₹1249.80) with modest upside potential (predicted high: ₹1284.50). If you already hold a position, holding makes sense. For new entry, consider a small position with a stop loss below ₹1245.`,
  confidence: `The 67% confidence score comes from three components: (1) Model agreement — all 3 XGBoost models predicted UP direction (100% agreement), (2) Prediction entropy — the probability distribution has low uncertainty (entropy: 0.41), and (3) Signal consistency — technical, sentiment, and macro signals are aligned. 67% is moderate — above our 60% threshold for actionable signals but below the 75% high-conviction threshold.`,
  rsi: `RSI currently stands at 52.3. This is in the neutral zone (30-70 range), but the fact that it crossed above 50 after a period below it is a mild bullish signal. Our technical agent flagged this as a recovery indicator. RSI had dropped to 44 three sessions ago before recovering, suggesting buyers are re-entering.`,
  macd: `The MACD line (+0.12) is showing a very early bullish crossover above the signal line. However, the histogram is thin and the crossover is recent, making this a weak confirmation signal. Our technical agent weighted MACD at a lower confidence than RSI for this session, which is part of why confidence sits at 67% rather than 75%+.`,
};

export const sendChatMessage = async (message) => {
  await delay(1200 + Math.random() * 800);

  const lower = message.toLowerCase();
  let response;

  if (lower.includes("buy") || lower.includes("tomorrow") || lower.includes("invest")) {
    response = chatResponses.buy;
  } else if (lower.includes("confidence") || lower.includes("67")) {
    response = chatResponses.confidence;
  } else if (lower.includes("rsi")) {
    response = chatResponses.rsi;
  } else if (lower.includes("macd")) {
    response = chatResponses.macd;
  } else {
    response = chatResponses.default[Math.floor(Math.random() * chatResponses.default.length)];
  }

  return {
    role: "assistant",
    content: response,
    timestamp: new Date().toISOString(),
    sources: ["XGBoost Ensemble", "FinBERT", "Technical Agent", "Macro Agent"],
  };
};
export async function getDashboardData() {
  const res = await fetch("http://localhost:8000/api/dashboard");

  if (!res.ok) {
    throw new Error("Failed to fetch dashboard data");
  }

  return await res.json();
}