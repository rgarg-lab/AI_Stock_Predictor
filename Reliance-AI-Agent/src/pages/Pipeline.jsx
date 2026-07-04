import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import AgentPipeline from '../components/pipeline/AgentPipeline';

// SVG Neural network background
function NeuralBg() {
  return (
    <svg className="absolute inset-0 w-full h-full opacity-[0.04] pointer-events-none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="neural" x="0" y="0" width="120" height="120" patternUnits="userSpaceOnUse">
          <circle cx="60" cy="60" r="2" fill="#8b5cf6" />
          <circle cx="10" cy="10" r="1.5" fill="#3b82f6" />
          <circle cx="110" cy="10" r="1.5" fill="#06b6d4" />
          <circle cx="10" cy="110" r="1.5" fill="#10b981" />
          <circle cx="110" cy="110" r="1.5" fill="#8b5cf6" />
          <line x1="60" y1="60" x2="10" y2="10" stroke="#8b5cf6" strokeWidth="0.5" />
          <line x1="60" y1="60" x2="110" y2="10" stroke="#3b82f6" strokeWidth="0.5" />
          <line x1="60" y1="60" x2="10" y2="110" stroke="#06b6d4" strokeWidth="0.5" />
          <line x1="60" y1="60" x2="110" y2="110" stroke="#10b981" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#neural)" />
    </svg>
  );
}

export default function Pipeline() {
  return (
    <div style={{ minHeight: '100vh', paddingTop: '96px', paddingLeft: '300px', paddingRight: '64px' }}>
      <NeuralBg />

      {/* Background glows */}
      <div className="absolute top-1/4 left-0 w-72 h-72 bg-purple-600/6 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-0 w-72 h-72 bg-blue-600/6 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-4xl mx-auto relative">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-purple-500/25 bg-purple-500/8 text-purple-300 text-xs font-medium mb-6 uppercase tracking-widest">
            <Zap size={11} />
            AI Orchestration Engine
          </div>
          <h1 className="text-4xl lg:text-5xl font-black text-white mb-4">
            Agent <span className="gradient-text">Orchestration Graph</span>
          </h1>
          <p className="text-white/40 max-w-xl mx-auto text-sm leading-relaxed">
            A real-time multi-agent market intelligence graph where specialized agents fetch data,
            analyze signals, run models, and coordinate to produce the final trading insight.
          </p>
        </motion.div>

        {/* Orchestration graph */}
        <div className="mb-8">
          <AgentPipeline />
        </div>

        {/* Architecture note */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-8 glass-card p-6 border-blue-500/15"
        >
          <h3 className="text-sm font-bold text-white mb-3">Pipeline Architecture</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            {[
              { label: 'Framework', value: 'Python 3.11' },
              { label: 'ML Engine', value: 'XGBoost 2.0' },
              { label: 'NLP Model', value: 'FinBERT' },
              { label: 'LLM', value: 'GPT-4o' },
            ].map((s, i) => (
              <div key={i} className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                <div className="text-sm font-bold text-white">{s.value}</div>
                <div className="text-[10px] text-white/35 uppercase tracking-wider mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}