import PredictionCards from '../components/ui/PredictionCards';
import LLMSummary from '../components/ui/LLMSummary';
import Charts from '../components/charts/Charts';
import PipelineLogs from '../components/pipeline/PipelineLogs';
import { motion } from 'framer-motion';
import { Activity } from 'lucide-react';
import { useEffect, useState } from "react";
import { getDashboardData } from "../services/mockData";

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    getDashboardData()
      .then(setData)
      .catch(console.error);
  }, []);

  if (!data) return <div>Loading dashboard...</div>;

  return (
    <div style={{ minHeight: '100vh', paddingTop: '96px', paddingLeft: '64px', paddingRight: '64px' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-3 mb-8"
        >
          <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <Activity size={18} className="text-blue-400" />
          </div>

          <div>
            <h1 className="text-2xl font-black text-white">Prediction Dashboard</h1>
            <p className="text-xs text-white/35 mt-0.5">RELIANCE.NS · NSE · Next session forecast</p>
          </div>

          <div className="sm:ml-auto flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full pulse-dot" />
            <span className="text-xs text-emerald-400 font-medium">Live</span>
          </div>
        </motion.div>

        <div className="mb-8">
          <PredictionCards data={data} />
        </div>

        <div className="mb-8">
          <LLMSummary data={data} />
        </div>

        <div className="mb-8">
          <Charts />
        </div>

        <div>
          <h2 className="text-xl font-bold text-white mb-4">Pipeline Logs</h2>
          <PipelineLogs />
        </div>

      </div>
    </div>
  );
}