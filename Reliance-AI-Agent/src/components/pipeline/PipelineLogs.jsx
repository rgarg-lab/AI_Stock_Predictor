import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Minimize2, Maximize2 } from 'lucide-react';
import { getPipelineLogs } from '../../services/mockData';

const LEVEL_STYLES = {
  INFO:     { color: 'text-blue-400',    label: 'INFO   ' },
  SUCCESS:  { color: 'text-emerald-400', label: 'OK     ' },
  COMPLETE: { color: 'text-purple-400',  label: 'DONE   ' },
  ERROR:    { color: 'text-red-400',     label: 'ERROR  ' },
};

const AGENT_COLORS = {
  MarketData: 'text-blue-300',
  TechnicalAI: 'text-purple-300',
  FinBERT: 'text-cyan-300',
  MacroAI: 'text-emerald-300',
  XGBoost: 'text-amber-300',
  ConfAI: 'text-pink-300',
  'GPT-4o': 'text-violet-300',
  Decision: 'text-teal-300',
  Pipeline: 'text-white',
};

export default function PipelineLogs() {
  const [logs, setLogs] = useState([]);
  const [visible, setVisible] = useState([]);
  const [minimized, setMinimized] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    getPipelineLogs().then(setLogs);
  }, []);

  // Animate logs appearing one by one
  useEffect(() => {
    if (!logs.length) return;
    setVisible([]);
    logs.forEach((log, i) => {
      setTimeout(() => {
        setVisible(prev => [...prev, log]);
      }, i * 200);
    });
  }, [logs]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [visible]);

  return (
    <div className="glass-card overflow-hidden">
      {/* Terminal header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06] bg-white/[0.02]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/70" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
          </div>
          <div className="flex items-center gap-2 text-xs text-white/40">
            <Terminal size={12} />
            <span className="terminal-text">pipeline.log — reliance-ai-agent</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />
            <span className="text-[10px] text-emerald-400 terminal-text">LIVE</span>
          </div>
          <button
            onClick={() => setMinimized(!minimized)}
            className="text-white/30 hover:text-white/60 transition-colors"
          >
            {minimized ? <Maximize2 size={13} /> : <Minimize2 size={13} />}
          </button>
        </div>
      </div>

      {/* Log content */}
      <AnimatePresence>
        {!minimized && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div
              ref={scrollRef}
              className="h-72 overflow-y-auto p-4 terminal-text text-xs space-y-0.5"
              style={{ background: 'rgba(0,0,0,0.4)' }}
            >
              <AnimatePresence>
                {visible.map((log, i) => {
                  const st = LEVEL_STYLES[log.level] || LEVEL_STYLES.INFO;
                  const agentColor = AGENT_COLORS[log.agent] || 'text-white/50';
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2 }}
                      className="flex items-start gap-3 py-0.5 group hover:bg-white/[0.02] rounded px-1"
                    >
                      <span className="text-white/20 flex-shrink-0 select-none">{log.time}</span>
                      <span className={`flex-shrink-0 font-bold ${st.color}`}>{st.label}</span>
                      <span className={`flex-shrink-0 font-medium ${agentColor}`}>[{log.agent}]</span>
                      <span className="text-white/60">{log.message}</span>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {/* Blinking cursor */}
              {visible.length === logs.length && (
                <div className="flex items-center gap-1 py-0.5 px-1 mt-1">
                  <span className="text-white/20">—</span>
                  <motion.span
                    animate={{ opacity: [1, 0] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                    className="text-emerald-400"
                  >
                    █
                  </motion.span>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-4 py-2 border-t border-white/[0.04] bg-white/[0.01] flex items-center justify-between">
              <span className="text-[10px] text-white/20 terminal-text">
                {visible.length}/{logs.length} entries
              </span>
              <span className="text-[10px] text-emerald-400/60 terminal-text">
                Pipeline: OK · 4m 48s total
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
