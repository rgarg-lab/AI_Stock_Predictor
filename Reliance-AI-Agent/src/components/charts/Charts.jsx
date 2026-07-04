import { useState, useEffect } from 'react';
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { motion } from 'framer-motion';
import { TrendingUp, Shield, Smile } from 'lucide-react';
import { getHistory } from '../../services/mockData';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card p-3 text-xs border-white/10">
      <div className="text-white/50 mb-2">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 mb-0.5">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-white/60">{p.name}:</span>
          <span className="text-white font-semibold">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

function ChartCard({ title, icon: Icon, color, children, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className="glass-card p-5 h-full"
    >
      <div className="flex items-center gap-2.5 mb-5">
        <div className="p-2 rounded-lg" style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
          <Icon size={14} style={{ color }} />
        </div>
        <h3 className="text-sm font-semibold text-white">{title}</h3>
      </div>
      <div className="h-52">
        {children}
      </div>
    </motion.div>
  );
}

// Format date to shorter label
const fmtDate = (d) => d ? d.slice(5) : '';

export default function Charts() {
  const [data, setData] = useState(null);
  const [range, setRange] = useState(30);

  useEffect(() => {
    getHistory().then(setData);
  }, []);

  if (!data) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1,2,3,4].map(i => <div key={i} className="glass-card h-64 shimmer rounded-2xl" />)}
      </div>
    );
  }

  const priceData = data.priceHistory.slice(-range).map(d => ({ ...d, date: fmtDate(d.date) }));
  const agreementData = data.agreementHistory.slice(-range).map(d => ({ ...d, date: fmtDate(d.date) }));
  const sentData = data.sentimentHistory.slice(-range).map(d => ({ ...d, date: fmtDate(d.date) }));

  return (
    <div>
      {/* Range selector */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white">Market Analysis</h2>
        <div className="flex gap-1">
          {[15, 30, 60].map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                range === r
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                  : 'text-white/40 hover:text-white/70 border border-transparent'
              }`}
            >
              {r}D
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Price chart */}
        <ChartCard title="Price History vs Prediction" icon={TrendingUp} color="#3b82f6" delay={0}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={priceData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="predGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 9 }} tickLine={false} axisLine={false} interval={Math.floor(range / 6)} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 9 }} tickLine={false} axisLine={false} domain={['auto', 'auto']} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="close" name="Actual" stroke="#3b82f6" strokeWidth={2} fill="url(#priceGrad)" dot={false} />
              <Area type="monotone" dataKey="predicted" name="Predicted" stroke="#8b5cf6" strokeWidth={1.5} strokeDasharray="3 3" fill="url(#predGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Model agreement chart - real data, replaces the old fake Confidence Trend */}
        <ChartCard title="Technical vs Macro Agreement" icon={Shield} color="#8b5cf6" delay={0.1}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={agreementData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 9 }} tickLine={false} axisLine={false} interval={Math.floor(range / 6)} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 9 }} tickLine={false} axisLine={false} domain={['auto', 'auto']} tickFormatter={v => `${v}%`} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="technicalMove" name="Technical Model %" stroke="#8b5cf6" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: '#8b5cf6' }} />
              <Line type="monotone" dataKey="macroMove" name="Macro Model %" stroke="#06b6d4" strokeWidth={1.5} strokeDasharray="3 3" dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Sentiment chart */}
        <ChartCard title="News Sentiment (FinBERT)" icon={Smile} color="#06b6d4" delay={0.2}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sentData.slice(-20)} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 9 }} tickLine={false} axisLine={false} interval={3} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 9 }} tickLine={false} axisLine={false} domain={[-1, 1]} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="sentiment" name="Sentiment Score" radius={[3, 3, 0, 0]} maxBarSize={16}>
                {sentData.slice(-20).map((entry, i) => (
                  <Cell key={`sentiment-${i}`} fill={entry.sentiment >= 0 ? '#10b981' : '#ef4444'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Volume chart */}
        <ChartCard title="Volume Analysis" icon={TrendingUp} color="#10b981" delay={0.3}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={priceData.slice(-20)} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.2} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 9 }} tickLine={false} axisLine={false} interval={3} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 9 }} tickLine={false} axisLine={false} tickFormatter={v => `${(v/1e6).toFixed(0)}M`} />
              <Tooltip content={<CustomTooltip />} formatter={(v) => [`${(v/1e6).toFixed(2)}M`, 'Volume']} />
              <Bar dataKey="volume" name="Volume" fill="url(#volGrad)" radius={[3, 3, 0, 0]} maxBarSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}