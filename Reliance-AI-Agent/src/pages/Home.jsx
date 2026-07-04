import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Activity, Brain, Shield, Zap, Database, Newspaper } from 'lucide-react';
import HeroSection from '../components/ui/HeroSection';

const features = [
  {
    icon: Database,
    title: "Live Market Data",
    desc: "Real-time OHLCV data from NSE for RELIANCE.NS. Automated ingestion and validation.",
    color: "#3b82f6",
  },
  {
    icon: Activity,
    title: "Technical Analysis",
    desc: "18+ technical indicators including RSI, MACD, EMA, Bollinger Bands computed in real-time.",
    color: "#8b5cf6",
  },
  {
    icon: Newspaper,
    title: "FinBERT Sentiment",
    desc: "State-of-the-art financial NLP model processes news and generates sentiment scores.",
    color: "#06b6d4",
  },
  {
    icon: Brain,
    title: "XGBoost Ensemble",
    desc: "Ensemble of 3 gradient boosting models for direction, range, and percentage move prediction.",
    color: "#10b981",
  },
  {
    icon: Shield,
    title: "Confidence Scoring",
    desc: "Calibrated confidence scores based on signal agreement and model certainty metrics.",
    color: "#f59e0b",
  },
  {
    icon: Zap,
    title: "Decision Engine",
    desc: "Rule-based decision agent synthesizes all signals into an actionable BUY/SELL/HOLD call.",
    color: "#ec4899",
  },
];

export default function Home() {
  return (
    <div>
      <HeroSection />

      {/* Features section */}
      <section id="about" className="py-24 px-4">
        <div style={{ minHeight: '100vh', paddingTop: '96px', paddingLeft: '64px', paddingRight: '64px' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-blue-500/20 bg-blue-500/8 text-blue-300 text-xs font-medium mb-6 uppercase tracking-widest">
              How It Works
            </div>
            <h2 className="text-4xl font-black text-white mb-4">
              Eight Agents. One Prediction.
            </h2>
            <p className="text-white/40 max-w-xl mx-auto text-base">
              Each agent is a specialized AI module. Together they form an orchestrated pipeline that processes market data, news, and macro factors to deliver precise predictions.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.07 }}
                className="glass-card p-6 group hover:-translate-y-1 transition-all duration-300 hover:border-white/15"
              >
                <div
                  className="p-3 rounded-xl w-fit mb-4 transition-all group-hover:scale-105"
                  style={{ background: `${f.color}15`, border: `1px solid ${f.color}30`, boxShadow: `0 0 20px ${f.color}15` }}
                >
                  <f.icon size={20} style={{ color: f.color }} />
                </div>
                <h3 className="text-sm font-bold text-white mb-2">{f.title}</h3>
                <p className="text-xs text-white/45 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-16"
          >
            <Link
              to="/pipeline"
              className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90 transition-opacity text-sm glow-blue"
            >
              Explore the Agent Pipeline
              <ArrowRight size={15} />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
