
import React, { useEffect, useState } from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { ReachStep } from '../types';

interface ReachChartProps {
  steps: ReachStep[];
}

export const ReachChart: React.FC<ReachChartProps> = ({ steps }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const chartData = steps.map((step, idx) => ({
    name: `M${idx + 1}`,
    fullName: step.channelName,
    reach: step.cumulativeReach,
    individual: step.individualReach
  }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white/95 backdrop-blur-md p-4 border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.1)] rounded-2xl animate-in fade-in zoom-in duration-300">
          <p className="text-[9px] font-black text-blue-600 uppercase mb-2 tracking-[0.2em]">{data.fullName}</p>
          <div className="space-y-1">
            <div className="flex justify-between items-center gap-8">
              <span className="text-xs font-bold text-slate-400">Total Reach:</span>
              <span className="text-sm font-black text-slate-900">{data.reach}%</span>
            </div>
            <div className="flex justify-between items-center gap-8">
              <span className="text-xs font-bold text-slate-400">Incremental:</span>
              <span className="text-sm font-black text-blue-500">{data.individual}%</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div 
      id="reach-chart-container" 
      className={`bg-white rounded-[2rem] shadow-sm border border-slate-200 p-8 transition-all duration-1000 ease-out ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      }`}
    >
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-3">
            <div className="w-1.5 h-7 bg-blue-600 rounded-full"></div>
            Curva Progresiva de Alcance
          </h2>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Simulación basada en Método Sainsbury</p>
        </div>
      </div>
      
      <div className="h-[320px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart 
            data={chartData} 
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorReach" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15}/>
                <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="6 6" vertical={false} stroke="#f1f5f9" />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }}
              dy={15}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }}
              domain={[0, 100]}
              tickFormatter={(val) => `${val}%`}
            />
            <Tooltip 
              content={<CustomTooltip />} 
              cursor={{ stroke: '#2563eb', strokeWidth: 2, strokeDasharray: '6 6' }}
              isAnimationActive={true}
              animationDuration={300}
            />
            <ReferenceLine 
              y={100} 
              stroke="#e2e8f0" 
              strokeDasharray="4 4" 
              label={{ value: 'MAX REACH', position: 'insideTopRight', fill: '#cbd5e1', fontSize: 9, fontWeight: 900, letterSpacing: '0.1em' }} 
            />
            <Area 
              type="monotone" 
              dataKey="reach" 
              stroke="#2563eb" 
              strokeWidth={4}
              fillOpacity={1} 
              fill="url(#colorReach)" 
              isAnimationActive={true}
              animationDuration={2000}
              // Use a standard easing value supported by Recharts AnimationTiming
              animationEasing="ease-out"
              // Remove invalid shadowSize property from activeDot
              activeDot={{ r: 8, stroke: '#fff', strokeWidth: 3, fill: '#2563eb' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
