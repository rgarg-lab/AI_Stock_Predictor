import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Send, X, Bot, User, Sparkles, Loader } from 'lucide-react';
import { sendChatMessage } from '../../services/mockData';

const SUGGESTIONS = [
  "Why is the prediction UP?",
  "Why is confidence 67%?",
  "Should I buy tomorrow?",
  "What indicators affected prediction?",
  "Explain the MACD signal",
];

function TypingIndicator() {
  return (
    <div className="flex gap-1 items-center px-3 py-2">
      {[0, 0.15, 0.3].map((d, i) => (
        <motion.div
          key={i}
          animate={{ y: [-2, 2, -2] }}
          transition={{ repeat: Infinity, duration: 0.8, delay: d }}
          className="w-1.5 h-1.5 bg-purple-400 rounded-full"
        />
      ))}
    </div>
  );
}

function Message({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center ${
        isUser ? 'bg-blue-500/20 border border-blue-500/30' : 'bg-purple-500/20 border border-purple-500/30'
      }`}>
        {isUser ? <User size={13} className="text-blue-400" /> : <Bot size={13} className="text-purple-400" />}
      </div>
      <div className={`max-w-[80%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div className={`text-[11px] font-semibold ${isUser ? 'text-blue-400 text-right' : 'text-purple-400'}`}>
          {isUser ? 'You' : 'Reliance AI'}
        </div>
        <div className={`px-3 py-2.5 rounded-xl text-xs leading-relaxed ${
          isUser
            ? 'bg-blue-500/15 border border-blue-500/20 text-white/80'
            : 'bg-white/[0.04] border border-white/[0.08] text-white/70'
        }`}>
          {msg.content}
        </div>
        {msg.sources && (
          <div className="flex flex-wrap gap-1 mt-0.5">
            {msg.sources.map(s => (
              <span key={s} className="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-500/10 text-purple-400/70 border border-purple-500/15">
                {s}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hello! I'm the Reliance AI assistant. Ask me anything about today's prediction, confidence score, or technical indicators.",
      sources: ['XGBoost', 'FinBERT', 'Technical Agent'],
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const send = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput('');

    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    setLoading(true);

    try {
      const res = await sendChatMessage(msg);
      setMessages(prev => [...prev, res]);
    } catch (e) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* FAB */}
      <motion.button
        onClick={() => setOpen(true)}
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 shadow-[0_0_30px_rgba(139,92,246,0.4)] flex items-center justify-center transition-all duration-200 hover:scale-105 ${open ? 'opacity-0 pointer-events-none' : ''}`}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <MessageCircle size={22} className="text-white" />
        <div className="absolute top-0.5 right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-[#050816] pulse-dot" />
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-4 right-3 sm:bottom-6 sm:right-6 z-50 w-[380px] max-w-[calc(100vw-24px)]"
          >
            <div className="glass-card shadow-[0_0_60px_rgba(139,92,246,0.15)] overflow-hidden" style={{ borderColor: 'rgba(139,92,246,0.2)' }}>
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/[0.06]"
                   style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.08), rgba(139,92,246,0.08))' }}>
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-purple-500/20 border border-purple-500/30">
                    <Sparkles size={14} className="text-purple-300" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">AI Assistant</div>
                    <div className="text-[10px] text-white/40">Reliance Market Agent</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 text-[10px] text-emerald-400">
                    <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full pulse-dot" />
                    Online
                  </div>
                  <button
                    onClick={() => setOpen(false)}
                    className="p-1 rounded-lg text-white/40 hover:text-white/70 hover:bg-white/[0.06] transition-all"
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div ref={scrollRef} className="h-[min(18rem,calc(100vh-220px))] overflow-y-auto p-4 space-y-3">
                {messages.map((m, i) => <Message key={i} msg={m} />)}
                {loading && (
                  <div className="flex gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
                      <Bot size={13} className="text-purple-400" />
                    </div>
                    <div className="bg-white/[0.04] border border-white/[0.08] rounded-xl">
                      <TypingIndicator />
                    </div>
                  </div>
                )}
              </div>

              {/* Suggestions */}
              <div className="px-4 pb-2 flex gap-1.5 overflow-x-auto scrollbar-hide">
                {SUGGESTIONS.slice(0, 3).map((s, i) => (
                  <button
                    key={i}
                    onClick={() => send(s)}
                    disabled={loading}
                    className="flex-shrink-0 text-[10px] px-2.5 py-1.5 rounded-full border border-white/[0.08] text-white/40 hover:text-white/70 hover:border-purple-500/30 transition-all"
                  >
                    {s}
                  </button>
                ))}
              </div>

              {/* Input */}
              <div className="px-4 pb-4">
                <div className="flex items-center gap-2 p-2 rounded-xl bg-white/[0.03] border border-white/[0.08] focus-within:border-purple-500/40 transition-colors">
                  <input
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && send()}
                    placeholder="Ask about the prediction..."
                    className="flex-1 bg-transparent text-xs text-white/80 placeholder-white/25 outline-none"
                  />
                  <button
                    onClick={() => send()}
                    disabled={!input.trim() || loading}
                    className="p-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 disabled:opacity-30 transition-opacity"
                  >
                    {loading ? <Loader size={13} className="text-white animate-spin" /> : <Send size={13} className="text-white" />}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
