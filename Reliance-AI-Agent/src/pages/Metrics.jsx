import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, LineChart, Line, RadarChart,
  PolarGrid, PolarAngleAxis, Radar, Legend
} from 'recharts';
import { BarChart3, Target, TrendingUp, Zap } from 'lucide-react';
import { getModelMetrics } from '../services/mockData';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card p-3 text-xs border-white/10">
      <div className="text-white/50 mb-1.5">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-white/60">{p.name}:</span>
          <span className="text-white font-semibold">{typeof p.value === 'number' ? p.value.toFixed(3) : p.value}</span>
        </div>
      ))}
    </div>
  );
};

// Metric badge
function MetricBadge({ label, value, color, suffix = '', sub, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass-card p-5 text-center"
    >
      <div className="text-3xl font-black mb-1" style={{ color }}>{value}{suffix}</div>
      <div className="text-[11px] font-bold text-white/40 uppercase tracking-widest">{label}</div>
      {sub && <div className="text-[10px] text-white/25 mt-1">{sub}</div>}
    </motion.div>
  );
}

// Confusion matrix
function ConfusionMatrix({ data }) {
  const { tp, fp, tn, fn } = data;
  const total = tp + fp + tn + fn;
  const cells = [
    { label: 'True Positive', val: tp, bg: 'bg-emerald-500/20', text: 'text-emerald-300', desc: 'Correct UP' },
    { label: 'False Positive', val: fp, bg: 'bg-red-500/10', text: 'text-red-300', desc: 'Wrong UP' },
    { label: 'False Negative', val: fn, bg: 'bg-amber-500/10', text: 'text-amber-300', desc: 'Missed UP' },
    { label: 'True Negative', val: tn, bg: 'bg-blue-500/20', text: 'text-blue-300', desc: 'Correct DOWN' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="glass-card p-6"
    >
      <h3 className="text-sm font-bold text-white mb-1">Confusion Matrix</h3>
      <p className="text-xs text-white/35 mb-5">Direction prediction on {total} test samples</p>
      <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
        {cells.map((c, i) => (
          <div key={i} className={`p-4 rounded-xl ${c.bg} border border-white/[0.06] text-center`}>
            <div className={`text-2xl font-black ${c.text} mb-1`}>{c.val}</div>
            <div className="text-[10px] text-white/40 font-semibold">{c.label}</div>
            <div className="text-[9px] text-white/25 mt-0.5">{c.desc}</div>
          </div>
        ))}
      </div>
      <div className="mt-4 text-center text-[11px] text-white/30">
        n = {total} · Test set: 20% split
      </div>
    </motion.div>
  );
}

export default function Metrics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    getModelMetrics().then(setData);
  }, []);

  if (!data) {
    return (
      <div className="min-h-screen pt-20 pb-12 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array(8).fill(0).map((_, i) => <div key={i} className="glass-card h-36 shimmer rounded-2xl" />)}
        </div>
      </div>
    );
  }

  const featureData = data.featureImportance.slice(0, 10);
  const radarData = [
    { metric: 'Accuracy', value: data.direction.accuracy },
    { metric: 'Precision', value: data.direction.precision },
    { metric: 'Recall', value: data.direction.recall },
    { metric: 'F1 Score', value: data.direction.f1 },
    { metric: 'AUC', value: data.direction.auc * 100 },
  ];

  const catColors = { Technical: '#8b5cf6', Sentiment: '#06b6d4', Volume: '#10b981', Macro: '#f59e0b', Lag: '#3b82f6' };

  return (
    <div style={{ minHeight: '100vh', paddingTop: '96px', paddingLeft: '120px', paddingRight: '64px' }}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 mb-10"
        >
          <div className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/20">
            <BarChart3 size={18} className="text-purple-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">Model Performance</h1>
            <p className="text-xs text-white/35 mt-0.5">XGBoost Ensemble · Test set evaluation · Jan 2024</p>
          </div>
        </motion.div>

        {/* Classification metrics */}
        <div className="mb-4">
          <h2 className="text-sm font-bold text-white/50 uppercase tracking-widest mb-4">Direction Classifier</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4 mb-8">
            <MetricBadge label="Accuracy" value={data.direction.accuracy} suffix="%" color="#10b981" delay={0} />
            <MetricBadge label="Precision" value={data.direction.precision} suffix="%" color="#3b82f6" delay={0.05} />
            <MetricBadge label="Recall" value={data.direction.recall} suffix="%" color="#8b5cf6" delay={0.1} />
            <MetricBadge label="F1 Score" value={data.direction.f1} suffix="%" color="#06b6d4" delay={0.15} />
            <MetricBadge label="AUC-ROC" value={data.direction.auc} color="#f59e0b" delay={0.2} />
          </div>
        </div>

        {/* Regression metrics */}
        <div className="mb-10">
          <h2 className="text-sm font-bold text-white/50 uppercase tracking-widest mb-4">Range Regressor</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <MetricBadge label="RMSE" value={data.regression.rmse} color="#ec4899" sub="₹ per session" delay={0.1} />
            <MetricBadge label="MAE" value={data.regression.mae} color="#f59e0b" sub="₹ per session" delay={0.15} />
            <MetricBadge label="R² Score" value={data.regression.r2} color="#10b981" delay={0.2} />
            <MetricBadge label="MAPE" value={data.regression.mape} suffix="%" color="#3b82f6" delay={0.25} />
          </div>
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          {/* Feature importance */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card p-6 lg:col-span-2"
          >
            <h3 className="text-sm font-bold text-white mb-1">Feature Importance</h3>
            <p className="text-xs text-white/35 mb-5">Top 10 features by XGBoost gain</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={featureData} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.04)" horizontal={false} />
                  <XAxis type="number" tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 9 }} tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey="feature" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 9 }} tickLine={false} axisLine={false} width={80} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="importance" name="Importance" radius={[0, 4, 4, 0]} maxBarSize={14}>
                    {featureData.map((d, i) => (
                      <Cell key={i} fill={catColors[d.category] || '#8b5cf6'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-3 mt-4">
              {Object.entries(catColors).map(([cat, color]) => (
                <div key={cat} className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                  <span className="text-[10px] text-white/40">{cat}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Radar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card p-6"
          >
            <h3 className="text-sm font-bold text-white mb-1">Performance Radar</h3>
            <p className="text-xs text-white/35 mb-5">Classification metrics overview</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.08)" />
                  <PolarAngleAxis dataKey="metric" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 10 }} />
                  <Radar name="Score" dataKey="value" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.2} strokeWidth={2} dot={{ fill: '#8b5cf6', r: 3 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Training loss + Confusion matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card p-6"
          >
            <h3 className="text-sm font-bold text-white mb-1">Training Curve</h3>
            <p className="text-xs text-white/35 mb-5">Cross-entropy loss over training rounds</p>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.trainingHistory} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="epoch" tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 9 }} tickLine={false} axisLine={false} interval={9} />
                  <YAxis tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 9 }} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="trainLoss" name="Train Loss" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="valLoss" name="Val Loss" stroke="#8b5cf6" strokeWidth={1.5} strokeDasharray="3 3" dot={false} />
                  <Legend wrapperStyle={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <ConfusionMatrix data={data.confusionMatrix} />
        </div>
      </div>
    </div>
  );
}
