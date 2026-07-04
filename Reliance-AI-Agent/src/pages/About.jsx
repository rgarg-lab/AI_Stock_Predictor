import { motion } from 'framer-motion';
import { Code2, Database, Brain, Zap, Target, Globe, ArrowRight } from 'lucide-react';

const techStack = [
  { cat: 'ML / AI', items: ['XGBoost', 'FinBERT', 'GPT-4o', 'scikit-learn', 'SHAP'] },
  { cat: 'Data', items: ['yfinance', 'pandas', 'numpy', 'NSE API', 'NewsAPI'] },
  { cat: 'Backend', items: ['Python 3.11', 'FastAPI', 'Celery', 'Redis', 'PostgreSQL'] },
  { cat: 'Frontend', items: ['React 18', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Recharts'] },
];

const pipeline = [
  { step: '01', title: 'Market Data Collection', desc: 'Real-time OHLCV data is fetched from NSE via yfinance for RELIANCE.NS. The agent validates data integrity and handles missing values before persisting to the database.', icon: Database, color: '#3b82f6' },
  { step: '02', title: 'Technical Feature Engineering', desc: 'A dedicated technical agent computes 18 indicators across 4 timeframes: RSI-14, MACD(12,26,9), EMA-9/20/50, SMA-200, Bollinger Bands, ATR-14, and 12 lag features.', icon: Zap, color: '#8b5cf6' },
  { step: '03', title: 'Sentiment Analysis', desc: 'Financial news is collected from multiple sources and processed through FinBERT, a domain-specific BERT model fine-tuned on financial text. Output is a weighted sentiment score per session.', icon: Globe, color: '#06b6d4' },
  { step: '04', title: 'Macro Context', desc: 'NIFTY50, sectoral indices, FII/DII flow data, crude oil prices, and DXY index are integrated as macro context features to capture broader market environment.', icon: Target, color: '#10b981' },
  { step: '05', title: 'ML Prediction', desc: 'An ensemble of 3 XGBoost models independently predicts: (1) direction (UP/DOWN), (2) percentage move, (3) intraday high, and (4) intraday low. All 47 features are used.', icon: Brain, color: '#f59e0b' },
  { step: '06', title: 'Decision Synthesis', desc: 'A rule-based decision agent evaluates confidence score, signal agreement, and risk parameters to issue the final BUY/SELL/HOLD recommendation with strength classification.', icon: Code2, color: '#ec4899' },
];

const future = [
  'Real-time streaming with WebSocket market feed',
  'Portfolio-level multi-stock predictions (NIFTY50)',
  'Options chain analysis agent',
  'Reinforcement learning for position sizing',
  'Backtesting engine with 5-year historical data',
  'Mobile app with push notifications',
  'Fine-tuned FinLLM for India-specific analysis',
];

function Section({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function About() {
  return (
    <div style={{ minHeight: '100vh', paddingTop: '96px', paddingLeft: '300px', paddingRight: '64px' }}>
      <div className="max-w-4xl w-full mx-auto">
        {/* Header */}
        <Section className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-blue-500/20 bg-blue-500/8 text-blue-300 text-xs font-medium mb-6 uppercase tracking-widest">
            About The Project
          </div>
          <h1 className="text-4xl lg:text-5xl font-black text-white mb-5">
            Built for <span className="gradient-text">Precision</span>
          </h1>
          <p className="text-white/45 max-w-2xl mx-auto leading-relaxed">
            Reliance AI Market Agent is a final-year engineering project exploring how multiple AI agents, each with distinct specializations, can be orchestrated to produce accurate stock market predictions.
          </p>
        </Section>

        {/* Problem statement */}
        <Section className="glass-card p-8 mb-6 border-blue-500/15">
          <div className="flex items-center gap-3 mb-5">
            <Target size={20} className="text-blue-400" />
            <h2 className="text-lg font-bold text-white">Problem Statement</h2>
          </div>
          <p className="text-white/55 leading-relaxed text-sm mb-4">
            Stock market prediction is a fundamentally multi-dimensional problem. A single model analyzing price data alone misses critical signals from news sentiment, macroeconomic context, and inter-market correlations. Most retail-grade prediction tools oversimplify this complexity.
          </p>
          <p className="text-white/55 leading-relaxed text-sm">
            This project addresses the gap by building a <strong className="text-white/80">modular multi-agent AI system</strong> where each agent owns a specific data domain and produces structured outputs that compose into a holistic market prediction with explainability at every layer.
          </p>
        </Section>

        {/* Pipeline walkthrough */}
        <Section className="mb-8">
          <h2 className="text-xl font-bold text-white mb-6">How the Pipeline Works</h2>
          <div className="space-y-4">
            {pipeline.map((p, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                className="glass-card p-5 flex gap-4"
              >
                <div className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black"
                     style={{ background: `${p.color}15`, border: `1px solid ${p.color}30`, color: p.color }}>
                  {p.step}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white mb-1">{p.title}</h3>
                  <p className="text-xs text-white/45 leading-relaxed">{p.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </Section>

        {/* Tech stack */}
        <Section className="mb-8">
          <h2 className="text-xl font-bold text-white mb-6">Technology Stack</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {techStack.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="glass-card p-5"
              >
                <div className="text-[10px] font-bold text-white/35 uppercase tracking-widest mb-3">{t.cat}</div>
                <div className="space-y-1.5">
                  {t.items.map(item => (
                    <div key={item} className="text-xs text-white/65 font-medium flex items-center gap-2">
                      <div className="w-1 h-1 bg-purple-400/50 rounded-full" />
                      {item}
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </Section>

        {/* Future scope */}
        <Section className="glass-card p-8 border-emerald-500/15">
          <h2 className="text-lg font-bold text-white mb-5">Future Scope</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {future.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.04 }}
                className="flex items-start gap-2.5"
              >
                <ArrowRight size={13} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                <span className="text-xs text-white/55 leading-relaxed">{f}</span>
              </motion.div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}
