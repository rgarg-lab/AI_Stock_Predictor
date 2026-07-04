import { motion } from 'framer-motion';
import {
  TrendingUp, TrendingDown, Target, Percent, BarChart2,
  Shield, Zap, Clock, ArrowUp, ArrowDown
} from 'lucide-react';

function PredCard({ title, value, sub, icon: Icon, color, badge, bar, barColor, delay = 0 }) {
  const colorMap = {
    blue: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-400', hex: '#3b82f6' },
    purple: { bg: 'bg-purple-500/10', border: 'border-purple-500/20', text: 'text-purple-400', hex: '#8b5cf6' },
    cyan: { bg: 'bg-cyan-500/10', border: 'border-cyan-500/20', text: 'text-cyan-400', hex: '#06b6d4' },
    emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-400', hex: '#10b981' },
    amber: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400', hex: '#f59e0b' },
    pink: { bg: 'bg-pink-500/10', border: 'border-pink-500/20', text: 'text-pink-400', hex: '#ec4899' },
  };

  const c = colorMap[color] || colorMap.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="glass-card p-5 h-full min-h-[148px] transition-all duration-300 hover:-translate-y-0.5 hover:border-white/15 group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2.5 rounded-lg ${c.bg} border ${c.border}`}>
          <Icon size={15} className={c.text} />
        </div>

        {badge && (
          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${c.bg} ${c.text} border ${c.border} uppercase tracking-wider`}>
            {badge}
          </span>
        )}
      </div>

      <div className="text-[11px] font-semibold text-white/40 uppercase tracking-widest mb-1">
        {title}
      </div>

      <div className="text-2xl font-black text-white leading-tight">
        {value}
      </div>

      {sub && <div className={`text-xs mt-1 ${c.text} font-medium`}>{sub}</div>}

      {bar !== undefined && (
        <div className="mt-2">
          <div className="flex justify-between text-[10px] text-white/40 mb-1">
            <span>Model certainty</span>
            <span>{bar}%</span>
          </div>
          <div className="h-1 bg-white/[0.06] rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${bar}%` }}
              transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
              className="h-full rounded-full"
              style={{
                background: `linear-gradient(90deg, ${barColor || c.hex}88, ${barColor || c.hex})`,
                boxShadow: `0 0 8px ${barColor || c.hex}66`
              }}
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default function PredictionCards({ data }) {
  const isUp = data.direction === 'UP';
  const recommendationStrength = data.recommendation?.includes('BUY')
    ? 'BUY'
    : data.recommendation?.includes('SELL')
    ? 'SELL'
    : 'HOLD';

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-white">Prediction Output</h2>
          <p className="text-xs text-white/40 mt-0.5">Next session forecast · RELIANCE.NS</p>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-white/30">
          <Clock size={11} />
          Live backend data
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-4">
        <PredCard
          title="Latest Close"
          value={`₹${Number(data.latestClose).toFixed(2)}`}
          sub={data.symbol}
          icon={BarChart2}
          color="blue"
        />

        <PredCard
          title="Direction"
          value={
            <span className={`flex items-center gap-1.5 ${isUp ? 'text-emerald-400' : 'text-red-400'}`}>
              {isUp ? <ArrowUp size={20} /> : <ArrowDown size={20} />}
              {data.direction}
            </span>
          }
          sub={isUp ? 'Bullish signal' : 'Bearish signal'}
          icon={isUp ? TrendingUp : TrendingDown}
          color={isUp ? 'emerald' : 'pink'}
          badge={data.direction}
          delay={0.05}
        />

        <PredCard
          title="Predicted Move Range"
          value={
            <span className={data.predictedMove >= 0 ? 'text-emerald-400' : 'text-red-400'}>
              {Number(data.predictedMoveLow).toFixed(2)}% to {Number(data.predictedMoveHigh).toFixed(2)}%
            </span>
          }
          sub={`Technical vs Macro model split · avg ${data.predictedMove >= 0 ? '+' : ''}${Number(data.predictedMove).toFixed(2)}%`}
          icon={Percent}
          color={data.predictedMove >= 0 ? 'emerald' : 'pink'}
          delay={0.1}
        />

        <PredCard
          title="Confidence"
          value={`${data.confidence}%`}
          sub="Model certainty"
          icon={Shield}
          color="purple"
          bar={data.confidence}
          barColor="#8b5cf6"
          delay={0.15}
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <PredCard
          title="Predicted High"
          value={`₹${Number(data.predictedHigh).toFixed(2)}`}
          sub="Intraday ceiling"
          icon={ArrowUp}
          color="cyan"
          delay={0.2}
        />

        <PredCard
          title="Predicted Low"
          value={`₹${Number(data.predictedLow).toFixed(2)}`}
          sub="Intraday floor"
          icon={ArrowDown}
          color="amber"
          delay={0.25}
        />

        <PredCard
          title="Market Cap"
          value={data.marketCap}
          sub="Reliance Industries"
          icon={Target}
          color="purple"
          delay={0.3}
        />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="glass-card p-5 h-full min-h-[148px] border border-amber-500/20 bg-amber-500/[0.04]"
        >
          <div className="flex items-center gap-2 mb-3">
            <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
              <Zap size={15} className="text-amber-400" />
            </div>
            <div className="text-[10px] font-bold text-amber-400/60 uppercase tracking-widest">
              Recommendation
            </div>
          </div>

          <div className="text-xl font-black text-amber-300">
            {data.recommendation}
          </div>

          <div className="text-xs text-amber-400/60 mt-1 font-medium">
            Final signal · Backend API
          </div>

          <div className="mt-3 flex items-center gap-1">
            {['SELL', 'HOLD', 'BUY'].map((s) => (
              <div
                key={s}
                className={`flex-1 h-1.5 rounded-full ${
                  recommendationStrength === s ? 'bg-amber-400' : 'bg-white/[0.06]'
                }`}
              />
            ))}
          </div>

          <div className="flex justify-between text-[9px] text-white/20 mt-1">
            <span>SELL</span>
            <span>HOLD</span>
            <span>BUY</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}