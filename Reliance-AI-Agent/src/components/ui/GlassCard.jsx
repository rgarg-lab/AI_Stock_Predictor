import { motion } from 'framer-motion';

export default function GlassCard({
  children,
  className = '',
  hover = true,
  glow = null,
  delay = 0,
  animate = true,
  onClick,
}) {
  const glowClass = glow ? `glow-${glow}` : '';

  const card = (
    <div
      onClick={onClick}
      className={`glass-card ${glowClass} ${
        hover
          ? 'transition-all duration-300 hover:bg-white/[0.05] hover:border-purple-500/30 hover:shadow-[0_0_30px_rgba(139,92,246,0.12)] hover:-translate-y-0.5'
          : ''
      } ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );

  if (!animate) return card;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      className="w-full"
    >
      {card}
    </motion.div>
  );
}

// Stat card variant
export function StatCard({ label, value, sub, icon: Icon, color = 'blue', badge, className = '' }) {
  const colorMap = {
    blue: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', text: 'text-blue-400', glow: 'glow-blue' },
    purple: { bg: 'bg-purple-500/10', border: 'border-purple-500/20', text: 'text-purple-400', glow: 'glow-purple' },
    cyan: { bg: 'bg-cyan-500/10', border: 'border-cyan-500/20', text: 'text-cyan-400', glow: 'glow-cyan' },
    emerald: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-400', glow: 'glow-emerald' },
    amber: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400', glow: '' },
    pink: { bg: 'bg-pink-500/10', border: 'border-pink-500/20', text: 'text-pink-400', glow: '' },
  };
  const c = colorMap[color] || colorMap.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className={`glass-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/15 ${className}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`p-2.5 rounded-lg ${c.bg} border ${c.border}`}>
          {Icon && <Icon size={16} className={c.text} />}
        </div>
        {badge && (
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${c.bg} ${c.text} border ${c.border} uppercase tracking-wide`}>
            {badge}
          </span>
        )}
      </div>
      <div className={`text-2xl font-bold text-white mb-1 ${c.glow ? c.glow : ''}`}>{value}</div>
      <div className="text-xs font-medium text-white/50 uppercase tracking-wider">{label}</div>
      {sub && <div className={`text-xs mt-1 ${c.text}`}>{sub}</div>}
    </motion.div>
  );
}
