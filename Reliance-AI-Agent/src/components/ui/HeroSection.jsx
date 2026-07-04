import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, Play, Zap, TrendingUp } from 'lucide-react';
import ParticleBackground from '../ui/ParticleBackground';

// Animated stock line in SVG
function AnimatedStockLine() {
  const path = "M 0 80 C 40 70, 60 90, 100 75 S 160 55, 200 65 S 270 45, 310 50 S 370 30, 420 40 S 480 25, 520 20 S 580 35, 620 25 S 680 10, 720 15 S 780 30, 820 20 S 870 5, 900 10";

  return (
    <svg
      viewBox="0 0 900 100"
      className="w-full h-20 absolute bottom-0 left-0 opacity-20"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0" />
          <stop offset="30%" stopColor="#8b5cf6" stopOpacity="1" />
          <stop offset="70%" stopColor="#06b6d4" stopOpacity="1" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0.5" />
        </linearGradient>
        <filter id="lineGlow">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <motion.path
        d={path}
        fill="none"
        stroke="url(#lineGrad)"
        strokeWidth="2"
        filter="url(#lineGlow)"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 3, ease: "easeOut", delay: 0.5 }}
      />
    </svg>
  );
}

// Floating badge
function FloatingBadge({ children, className, delay = 0, style }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay }}
      className={`absolute glass-card px-3 py-2 text-xs font-medium text-white/70 float ${className}`}
      style={style}
    >
      {children}
    </motion.div>
  );
}

export default function HeroSection() {
  const [tick, setTick] = useState(1263.0);

  useEffect(() => {
    const id = setInterval(() => {
      setTick(prev => parseFloat((prev + (Math.random() - 0.48) * 0.8).toFixed(2)));
    }, 2000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden grid-bg px-4 py-24 sm:py-28">
      {/* Background layers */}
      <div className="absolute inset-0 bg-[#050816]" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-purple-600/8 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-blue-600/6 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-cyan-500/6 rounded-full blur-[100px] pointer-events-none" />

      <ParticleBackground />

      {/* Floating badges */}
      <FloatingBadge className="top-32 left-[8%] hidden lg:block" delay={1.2} style={{ animationDelay: '0s' }}>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full pulse-dot" />
          <span className="text-emerald-400 font-semibold">RELIANCE</span>
          <span className="text-white">₹{tick.toFixed(2)}</span>
        </div>
      </FloatingBadge>

      <FloatingBadge className="top-48 right-[8%] hidden lg:block" delay={1.4}>
        <div className="flex items-center gap-1.5">
          <TrendingUp size={12} className="text-blue-400" />
          <span>Confidence: 67%</span>
        </div>
      </FloatingBadge>

      <FloatingBadge className="bottom-40 left-[10%] hidden lg:block" delay={1.6}>
        <div className="flex items-center gap-1.5">
          <Zap size={12} className="text-purple-400" />
          <span>8 Agents Active</span>
        </div>
      </FloatingBadge>

      <FloatingBadge className="bottom-48 right-[10%] hidden lg:block" delay={1.8}>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full" />
          <span>FinBERT • XGBoost • GPT-4o</span>
        </div>
      </FloatingBadge>

      {/* Main content */}
      <div className="relative z-10 w-full text-center max-w-5xl mx-auto">
        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-purple-500/30 bg-purple-500/10 text-purple-300 text-xs font-medium mb-8 uppercase tracking-widest"
        >
          <div className="w-1.5 h-1.5 bg-purple-400 rounded-full pulse-dot" />
          AI-Powered Multi-Agent System
        </motion.div>

        {/* Main title */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-4xl min-[380px]:text-5xl sm:text-6xl lg:text-8xl font-black tracking-tight leading-[0.95] mb-6"
        >
          <span className="block text-white mb-2">Reliance</span>
          <span className="block gradient-text">AI Market</span>
          <span className="block text-white">Agent</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-base sm:text-xl text-white/50 max-w-2xl mx-auto mb-10 sm:mb-12 leading-relaxed"
        >
          AI-powered Multi-Agent Stock Intelligence Platform. Eight specialized agents collaborate to generate precise market predictions for Reliance Industries.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link
            to="/dashboard"
            className="group relative flex w-full sm:w-auto items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-90 transition-all duration-200 glow-blue text-sm"
          >
            <Play size={16} />
            Run Prediction
            <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link
            to="/pipeline"
            className="flex w-full sm:w-auto items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl font-semibold text-white/80 border border-white/[0.12] hover:bg-white/[0.04] hover:border-white/25 transition-all duration-200 text-sm backdrop-blur"
          >
            <Zap size={16} className="text-purple-400" />
            View Agent Pipeline
          </Link>

          <a
            href="#about"
            className="flex items-center gap-2 text-sm text-white/40 hover:text-white/70 transition-colors px-4 py-3.5"
          >
            Learn More
          </a>
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="mt-14 sm:mt-20 pt-8 border-t border-white/[0.06] grid grid-cols-2 min-[520px]:grid-cols-3 sm:grid-cols-5 gap-5 sm:gap-8"
        >
          {[
            { label: 'AI Agents', value: '8' },
            { label: 'ML Models', value: '3' },
            { label: 'Features', value: '47' },
            { label: 'Accuracy', value: '71.2%' },
            { label: 'Live Data', value: 'NSE' },
          ].map((s, i) => (
            <div key={i} className="text-center col-span-1 sm:col-span-1 first:col-span-1">
              <div className="text-2xl font-black gradient-text">{s.value}</div>
              <div className="text-[11px] text-white/40 uppercase tracking-widest mt-1">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Bottom stock line */}
      <div className="absolute bottom-0 left-0 right-0 h-20">
        <AnimatedStockLine />
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-white/20"
      >
        <span className="text-[10px] uppercase tracking-widest">Scroll</span>
        <motion.div
          animate={{ y: [0, 4, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        >
          <ChevronDown size={14} />
        </motion.div>
      </motion.div>
    </section>
  );
}
