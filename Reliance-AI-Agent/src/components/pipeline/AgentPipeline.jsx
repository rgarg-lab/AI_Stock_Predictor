import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Cpu, Database, Newspaper, Activity, TrendingUp, TrendingDown,
  Globe, BarChart2, Droplets, DollarSign, Users, Brain, ShieldCheck,
  FileText, Zap, GitMerge, FlaskConical, Target
} from 'lucide-react';

// ─── Color palette ───────────────────────────────────────────────
const COLORS = {
  purple: { bg: 'rgba(139,92,246,0.12)', border: 'rgba(139,92,246,0.35)', glow: 'rgba(139,92,246,0.25)', text: '#c4b5fd', badge: 'rgba(139,92,246,0.2)' },
  blue:   { bg: 'rgba(59,130,246,0.12)', border: 'rgba(59,130,246,0.35)', glow: 'rgba(59,130,246,0.25)', text: '#93c5fd', badge: 'rgba(59,130,246,0.2)' },
  cyan:   { bg: 'rgba(6,182,212,0.10)',  border: 'rgba(6,182,212,0.32)',  glow: 'rgba(6,182,212,0.22)',  text: '#67e8f9', badge: 'rgba(6,182,212,0.18)' },
  emerald:{ bg: 'rgba(16,185,129,0.10)', border: 'rgba(16,185,129,0.32)', glow: 'rgba(16,185,129,0.22)', text: '#6ee7b7', badge: 'rgba(16,185,129,0.18)' },
  amber:  { bg: 'rgba(245,158,11,0.10)', border: 'rgba(245,158,11,0.32)', glow: 'rgba(245,158,11,0.22)', text: '#fcd34d', badge: 'rgba(245,158,11,0.18)' },
  pink:   { bg: 'rgba(236,72,153,0.10)', border: 'rgba(236,72,153,0.32)', glow: 'rgba(236,72,153,0.22)', text: '#f9a8d4', badge: 'rgba(236,72,153,0.18)' },
};

// ─── Live log messages ────────────────────────────────────────────
const LOG_MESSAGES = [
  { color: 'purple', text: 'Orchestrator assigned task to Technical Agent & Macro Agent' },
  { color: 'blue',   text: 'Technical Agent requested OHLCV from Market Data Agent' },
  { color: 'cyan',   text: 'Market Data Agent fetched 2,627 rows — Reliance price, volume, candles' },
  { color: 'pink',   text: 'News Sentiment Agent scored recent headlines with FinBERT' },
  { color: 'cyan',   text: 'Indicator Engine calculated RSI, MACD, EMA, SMA, Bollinger Bands' },
  { color: 'blue',   text: 'XGBoost Regressor generated next-day percentage move and range' },
  { color: 'blue',   text: 'XGBoost Classifier generated UP/DOWN direction with probability' },
  { color: 'emerald',text: 'Macro Agent fetched NIFTY50, crude, DXY, sector movement, FII/DII flows' },
  { color: 'purple', text: 'Prediction Agent fused technical, macro, and model signals — ensemble complete' },
  { color: 'amber',  text: 'Confidence Agent calibrated agreement and entropy across all signals' },
  { color: 'pink',   text: 'Summary Agent generated final natural language explanation via LLM' },
  { color: 'emerald',text: 'Final Signal Output — BUY | Confidence 84% | Range ₹2,890–₹2,945' },
];

// ─── Metric chip ─────────────────────────────────────────────────
function Chip({ label, color }) {
  const c = COLORS[color];
  return (
    <span style={{
      background: c.badge,
      color: c.text,
      border: `1px solid ${c.border}`,
      borderRadius: 6,
      padding: '1px 7px',
      fontSize: 10,
      fontWeight: 600,
      letterSpacing: '0.03em',
      whiteSpace: 'nowrap',
    }}>
      {label}
    </span>
  );
}

// ─── Status badge ─────────────────────────────────────────────────
function Badge({ label, color, pulse = false }) {
  const c = COLORS[color];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      background: c.badge, color: c.text,
      border: `1px solid ${c.border}`,
      borderRadius: 99, padding: '2px 8px',
      fontSize: 9, fontWeight: 700, letterSpacing: '0.08em',
      textTransform: 'uppercase',
    }}>
      {pulse && (
        <span style={{
          width: 5, height: 5, borderRadius: '50%',
          background: c.text,
          animation: 'agentPulse 1.6s ease-in-out infinite',
        }} />
      )}
      {label}
    </span>
  );
}

// ─── Agent node card ──────────────────────────────────────────────
function AgentNode({ icon: Icon, name, desc, color, badge, badgePulse, chips = [], delay = 0, wide = false }) {
  const c = COLORS[color];
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered
          ? `linear-gradient(135deg, ${c.bg} 0%, rgba(255,255,255,0.04) 100%)`
          : 'rgba(255,255,255,0.03)',
        border: `1px solid ${hovered ? c.border : 'rgba(255,255,255,0.08)'}`,
        borderRadius: 16,
        padding: '12px 14px',
        backdropFilter: 'blur(12px)',
        boxShadow: hovered ? `0 0 24px ${c.glow}, 0 4px 24px rgba(0,0,0,0.4)` : '0 2px 12px rgba(0,0,0,0.3)',
        transition: 'all 0.25s ease',
        cursor: 'default',
        width: wide ? '100%' : undefined,
        minWidth: 0,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Corner glow accent */}
      <div style={{
        position: 'absolute', top: -20, right: -20,
        width: 60, height: 60, borderRadius: '50%',
        background: c.glow, filter: 'blur(20px)',
        opacity: hovered ? 0.6 : 0.2,
        transition: 'opacity 0.3s',
        pointerEvents: 'none',
      }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        {/* Icon */}
        <div style={{
          flexShrink: 0,
          width: 32, height: 32, borderRadius: 10,
          background: c.badge,
          border: `1px solid ${c.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={15} color={c.text} />
        </div>

        {/* Text */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 2 }}>
            <span style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 12, lineHeight: 1.2 }}>{name}</span>
            <Badge label={badge} color={color} pulse={badgePulse} />
          </div>
          <p style={{ color: 'rgba(255,255,255,0.38)', fontSize: 10, margin: 0, lineHeight: 1.4 }}>{desc}</p>

          {/* Chips */}
          {chips.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 7 }}>
              {chips.map((ch, i) => <Chip key={i} label={ch} color={color} />)}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ─── SVG connector layer ──────────────────────────────────────────
function ConnectorLayer({ connections, containerRef }) {
  const svgRef = useRef(null);
  const [paths, setPaths] = useState([]);
  const [dims, setDims] = useState({ w: 0, h: 0 });

  useEffect(() => {
    function compute() {
      if (!containerRef.current || !svgRef.current) return;
      const containerRect = containerRef.current.getBoundingClientRect();
      setDims({ w: containerRect.width, h: containerRect.height });

      const newPaths = [];
      for (const { from, to, color } of connections) {
        const fromEl = containerRef.current.querySelector(`[data-node="${from}"]`);
        const toEl   = containerRef.current.querySelector(`[data-node="${to}"]`);
        if (!fromEl || !toEl) continue;

        const fr = fromEl.getBoundingClientRect();
        const tr = toEl.getBoundingClientRect();

        const x1 = fr.left + fr.width / 2  - containerRect.left;
        const y1 = fr.bottom - containerRect.top;
        const x2 = tr.left  + tr.width  / 2 - containerRect.left;
        const y2 = tr.top    - containerRect.top;

        const mid = (y1 + y2) / 2;
        const d = `M${x1},${y1} C${x1},${mid} ${x2},${mid} ${x2},${y2}`;
        newPaths.push({ d, color, key: `${from}-${to}` });
      }
      setPaths(newPaths);
    }

    compute();
    const ro = new ResizeObserver(compute);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', compute);
    return () => { ro.disconnect(); window.removeEventListener('resize', compute); };
  }, [connections, containerRef]);

  return (
    <svg
      ref={svgRef}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible', zIndex: 0 }}
      width={dims.w} height={dims.h}
    >
      <defs>
        {Object.entries(COLORS).map(([key, c]) => (
          <filter key={key} id={`glow-${key}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        ))}
      </defs>

      {paths.map(({ d, color, key }) => {
        const c = COLORS[color] || COLORS.purple;
        const id = `grad-${key.replace(/[^a-z0-9]/gi,'_')}`;
        const strokeColor = c.text;
        return (
          <g key={key}>
            {/* Main line */}
            <path d={d} fill="none" stroke={strokeColor} strokeWidth={1.5} strokeOpacity={0.25} />
            {/* Glowing core */}
            <path d={d} fill="none" stroke={strokeColor} strokeWidth={1} strokeOpacity={0.6}
              filter={`url(#glow-${color})`} strokeDasharray="6 4">
              <animate attributeName="stroke-dashoffset" from="0" to="-20" dur="1.8s" repeatCount="indefinite" />
            </path>
            {/* Particle dot */}
            <circle r={2.5} fill={strokeColor} fillOpacity={0.9}>
              <animateMotion dur={`${2.2 + Math.random()}s`} repeatCount="indefinite" calcMode="linear">
                <mpath href={`#path-${key.replace(/[^a-z0-9]/gi,'_')}`} />
              </animateMotion>
            </circle>
            <path id={`path-${key.replace(/[^a-z0-9]/gi,'_')}`} d={d} fill="none" stroke="none" />
          </g>
        );
      })}
    </svg>
  );
}

// ─── Live log feed ────────────────────────────────────────────────
function LiveFeed() {
  const [visibleLogs, setVisibleLogs] = useState([LOG_MESSAGES[0]]);
  const [idx, setIdx] = useState(1);
  const feedRef = useRef(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisibleLogs(prev => {
        const next = [...prev, LOG_MESSAGES[idx % LOG_MESSAGES.length]];
        return next.slice(-8);
      });
      setIdx(i => i + 1);
    }, 2800);
    return () => clearInterval(interval);
  }, [idx]);

  useEffect(() => {
    if (feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight;
    }
  }, [visibleLogs]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.5 }}
      style={{
        background: 'rgba(0,0,0,0.35)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: 16,
        padding: '16px 18px',
        backdropFilter: 'blur(12px)',
        marginTop: 24,
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <span style={{
          width: 6, height: 6, borderRadius: '50%',
          background: '#10b981',
          animation: 'agentPulse 1.2s ease-in-out infinite',
          flexShrink: 0,
        }} />
        <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          Live Orchestration Feed
        </span>
        <span style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.2)', fontSize: 10 }}>
          {new Date().toLocaleTimeString()}
        </span>
      </div>

      {/* Logs */}
      <div ref={feedRef} style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 180, overflowY: 'auto' }}>
        <AnimatePresence initial={false}>
          {visibleLogs.map((log, i) => {
            const c = COLORS[log.color];
            return (
              <motion.div
                key={`${log.text}-${i}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 11, lineHeight: 1.5 }}
              >
                <span style={{
                  flexShrink: 0, marginTop: 3,
                  width: 5, height: 5, borderRadius: '50%',
                  background: c.text,
                }} />
                <span style={{ color: 'rgba(255,255,255,0.55)' }}>
                  <span style={{ color: c.text, fontWeight: 600 }}>→ </span>
                  {log.text}
                </span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// ─── Main export ──────────────────────────────────────────────────
export default function AgentPipeline() {
  const containerRef = useRef(null);

  const connections = [
    // Orchestrator → branches
    { from: 'orchestrator', to: 'technical',    color: 'purple' },
    { from: 'orchestrator', to: 'macro',         color: 'emerald' },
    // Technical → children
    { from: 'technical',    to: 'market-data',   color: 'blue' },
    { from: 'technical',    to: 'news-sentiment',color: 'pink' },
    { from: 'technical',    to: 'indicator',     color: 'cyan' },
    // Technical output → models
    { from: 'technical',    to: 'xgb-reg',       color: 'blue' },
    { from: 'technical',    to: 'xgb-cls',       color: 'blue' },
    // Macro → macro children (visual only, same row)
    // Model outputs → Prediction
    { from: 'xgb-reg',      to: 'prediction',    color: 'purple' },
    { from: 'xgb-cls',      to: 'prediction',    color: 'purple' },
    { from: 'macro',         to: 'prediction',    color: 'emerald' },
    // Signal chain
    { from: 'prediction',   to: 'confidence',    color: 'amber' },
    { from: 'confidence',   to: 'summary',       color: 'pink' },
    { from: 'summary',      to: 'final',         color: 'emerald' },
  ];

  // Row layout helpers
  const row = (content, opts = {}) => (
    <div style={{
      display: 'flex',
      gap: 12,
      justifyContent: 'center',
      flexWrap: opts.wrap ? 'wrap' : 'nowrap',
      position: 'relative',
      zIndex: 1,
      ...opts.style,
    }}>
      {content}
    </div>
  );

  const col = (content, opts = {}) => (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      flex: opts.flex || undefined,
      minWidth: 0,
      ...opts.style,
    }}>
      {content}
    </div>
  );

  const spacer = <div style={{ height: 32 }} />;

  return (
    <>
      {/* Keyframe animation injected once */}
      <style>{`
        @keyframes agentPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.85); }
        }
      `}</style>

      <div ref={containerRef} style={{ position: 'relative', width: '100%' }}>

        {/* ── ROW 1: Orchestrator ── */}
        {row([
          <div key="orch" data-node="orchestrator" style={{ width: 260, flexShrink: 0 }}>
            <AgentNode
              icon={Cpu} name="Main Orchestrator Agent" color="purple"
              desc="Coordinates all specialized agents and routes tasks"
              badge="Orchestrating" badgePulse
              chips={['Multi-agent', 'Task router', 'Coordinator']}
              delay={0}
            />
          </div>
        ])}

        {spacer}

        {/* ── ROW 2: Technical + Macro ── */}
        {row([
          col([
            <div key="tech" data-node="technical" style={{ width: 230 }}>
              <AgentNode
                icon={Activity} name="Technical Agent" color="blue"
                desc="Owns market data, sentiment, indicators, and model pipeline"
                badge="Analyzing" badgePulse
                chips={['Pipeline lead', 'OHLCV chain']}
                delay={0.1}
              />
            </div>
          ], { style: { alignItems: 'center' } }),

          col([
            <div key="macro" data-node="macro" style={{ width: 230 }}>
              <AgentNode
                icon={Globe} name="Macro Agent" color="emerald"
                desc="Fetches macro context: indices, commodities, flows"
                badge="Fetching" badgePulse
                chips={['NIFTY50', 'Crude', 'DXY']}
                delay={0.15}
              />
            </div>
          ], { style: { alignItems: 'center' } }),
        ], { style: { gap: 32 } })}

        {spacer}

        {/* ── ROW 3: Children of Technical ── */}
        <div style={{ display: 'flex', gap: 32, justifyContent: 'center', position: 'relative', zIndex: 1 }}>

          {/* Technical sub-nodes */}
          {col([
            row([
              <div key="mkt" data-node="market-data" style={{ flex: 1, minWidth: 140, maxWidth: 180 }}>
                <AgentNode
                  icon={Database} name="Market Data" color="cyan"
                  desc="OHLCV, Reliance price, volume, historical candles"
                  badge="Live fetch" badgePulse
                  chips={['2627 rows', 'OHLCV']}
                  delay={0.22}
                />
              </div>,
              <div key="news" data-node="news-sentiment" style={{ flex: 1, minWidth: 140, maxWidth: 180 }}>
                <AgentNode
                  icon={Newspaper} name="News Sentiment" color="pink"
                  desc="Reuters headlines scored with FinBERT — daily, 3D, 7D sentiment"
                  badge="Scoring" badgePulse
                  chips={['FinBERT', '3D/7D', 'Reuters']}
                  delay={0.27}
                />
              </div>,
              <div key="ind" data-node="indicator" style={{ flex: 1, minWidth: 140, maxWidth: 180 }}>
                <AgentNode
                  icon={FlaskConical} name="Indicator Engine" color="cyan"
                  desc="Computes RSI, MACD, EMA, SMA, Bollinger Bands, lag features"
                  badge="Trained"
                  chips={['RSI', 'MACD', 'EMA/SMA']}
                  delay={0.32}
                />
              </div>,
            ], { wrap: false }),
          ], { style: { flex: '0 0 auto', maxWidth: 580 } })}

          {/* Macro sub-nodes */}
          {col([
            row([
              <div key="nifty" data-node="nifty" style={{ flex: 1, minWidth: 100, maxWidth: 140 }}>
                <AgentNode
                  icon={BarChart2} name="NIFTY50" color="emerald"
                  desc="Broad index data"
                  badge="Fetching" badgePulse
                  chips={['Index']}
                  delay={0.22}
                />
              </div>,
              <div key="sector" data-node="sector" style={{ flex: 1, minWidth: 100, maxWidth: 140 }}>
                <AgentNode
                  icon={TrendingUp} name="Sectors" color="emerald"
                  desc="IT, Energy, Bank sector indices"
                  badge="Fetching"
                  chips={['Sector']}
                  delay={0.27}
                />
              </div>,
            ], { wrap: false }),
            row([
              <div key="crude" data-node="crude" style={{ flex: 1, minWidth: 100, maxWidth: 130 }}>
                <AgentNode
                  icon={Droplets} name="Crude Oil" color="amber"
                  desc="WTI/Brent price"
                  badge="Fetching"
                  chips={['WTI']}
                  delay={0.32}
                />
              </div>,
              <div key="dxy" data-node="dxy" style={{ flex: 1, minWidth: 90, maxWidth: 120 }}>
                <AgentNode
                  icon={DollarSign} name="DXY" color="amber"
                  desc="Dollar index"
                  badge="Fetching"
                  chips={['USD']}
                  delay={0.35}
                />
              </div>,
              <div key="fii" data-node="fii" style={{ flex: 1, minWidth: 100, maxWidth: 130 }}>
                <AgentNode
                  icon={Users} name="FII / DII" color="emerald"
                  desc="Institutional flows"
                  badge="Fetching"
                  chips={['Flows']}
                  delay={0.38}
                />
              </div>,
            ], { wrap: false }),
          ], { style: { flex: '0 0 auto', maxWidth: 340 } })}
        </div>

        {spacer}

        {/* ── ROW 4: XGBoost models ── */}
        {row([
          <div key="xreg" data-node="xgb-reg" style={{ flex: 1, minWidth: 180, maxWidth: 240 }}>
            <AgentNode
              icon={TrendingUp} name="XGBoost Regressor" color="blue"
              desc="Predicts next-day % move, high, and low price"
              badge="Predicting" badgePulse
              chips={['Move %', 'High/Low', 'XGB']}
              delay={0.42}
            />
          </div>,
          <div key="xcls" data-node="xgb-cls" style={{ flex: 1, minWidth: 180, maxWidth: 240 }}>
            <AgentNode
              icon={TrendingDown} name="XGBoost Classifier" color="blue"
              desc="Predicts UP / DOWN direction with probability score"
              badge="Predicting" badgePulse
              chips={['Direction', 'Probability', 'XGB']}
              delay={0.46}
            />
          </div>,
        ], { style: { maxWidth: 520, margin: '0 auto' } })}

        {spacer}

        {/* ── ROW 5: Prediction Agent ── */}
        {row([
          <div key="pred" data-node="prediction" style={{ width: 280 }}>
            <AgentNode
              icon={GitMerge} name="Prediction Agent" color="purple"
              desc="Fuses technical model outputs and macro signals into unified prediction"
              badge="Calibrating" badgePulse
              chips={['Ensemble', 'Signal fusion', 'Merge']}
              delay={0.52}
            />
          </div>
        ])}

        {spacer}

        {/* ── ROW 6: Confidence Agent ── */}
        {row([
          <div key="conf" data-node="confidence" style={{ width: 260 }}>
            <AgentNode
              icon={ShieldCheck} name="Confidence Agent" color="amber"
              desc="Validates uncertainty, agreement, and entropy across all signals"
              badge="Calibrating" badgePulse
              chips={['Entropy', 'Agreement', 'Uncertainty']}
              delay={0.58}
            />
          </div>
        ])}

        {spacer}

        {/* ── ROW 7: Summary Agent ── */}
        {row([
          <div key="sum" data-node="summary" style={{ width: 260 }}>
            <AgentNode
              icon={Brain} name="Summary Agent" color="pink"
              desc="Generates natural language explanation of the final trading signal via LLM"
              badge="Complete"
              chips={['LLM', 'Explanation', 'GPT-4o']}
              delay={0.64}
            />
          </div>
        ])}

        {spacer}

        {/* ── ROW 8: Final Signal ── */}
        {row([
          <div key="final" data-node="final" style={{ width: 320 }}>
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.72, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              style={{
                background: 'linear-gradient(135deg, rgba(16,185,129,0.14) 0%, rgba(139,92,246,0.10) 100%)',
                border: '1px solid rgba(16,185,129,0.45)',
                borderRadius: 18,
                padding: '16px 18px',
                backdropFilter: 'blur(16px)',
                boxShadow: '0 0 40px rgba(16,185,129,0.2), 0 8px 32px rgba(0,0,0,0.5)',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div style={{
                position: 'absolute', inset: 0,
                background: 'linear-gradient(135deg, rgba(16,185,129,0.05), transparent)',
                borderRadius: 18,
                pointerEvents: 'none',
              }} />

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 10,
                  background: 'rgba(16,185,129,0.2)',
                  border: '1px solid rgba(16,185,129,0.4)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Target size={17} color="#6ee7b7" />
                </div>
                <div>
                  <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 13 }}>Final Signal Output</div>
                  <div style={{ color: 'rgba(255,255,255,0.38)', fontSize: 10 }}>Actionable trading signal</div>
                </div>
                <div style={{ marginLeft: 'auto' }}>
                  <Badge label="COMPLETE" color="emerald" />
                </div>
              </div>

              {/* Signal metrics */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {[
                  { label: 'Direction', value: 'BUY', color: '#10b981' },
                  { label: 'Confidence', value: '84%', color: '#6ee7b7' },
                  { label: 'Predicted Range', value: '₹2,890 – ₹2,945', color: '#c4b5fd' },
                  { label: 'Risk Level', value: 'Moderate', color: '#fcd34d' },
                ].map(({ label, value, color }) => (
                  <div key={label} style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.07)',
                    borderRadius: 10, padding: '8px 10px',
                  }}>
                    <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: 9, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 3 }}>{label}</div>
                    <div style={{ color, fontWeight: 700, fontSize: 13 }}>{value}</div>
                  </div>
                ))}
              </div>

              {/* AI summary line */}
              <div style={{
                marginTop: 10,
                padding: '8px 10px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: 10,
              }}>
                <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>AI Summary · </span>
                <span style={{ color: 'rgba(255,255,255,0.55)', fontSize: 11 }}>
                  Positive FinBERT sentiment, bullish MACD crossover, and strong FII inflows support a short-term upward move for Reliance Industries.
                </span>
              </div>
            </motion.div>
          </div>
        ])}

        {/* ── SVG connector overlay ── */}
        <ConnectorLayer connections={connections} containerRef={containerRef} />
      </div>

      {/* ── Live feed ── */}
      <LiveFeed />
    </>
  );
}