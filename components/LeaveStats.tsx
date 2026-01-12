
import React from 'react';
import { LeaveBalance } from '../types';

interface LeaveStatsProps {
  balance: LeaveBalance;
}

const LeaveStats: React.FC<LeaveStatsProps> = ({ balance }) => {
  const stats = [
    { label: 'Casual Leave', current: balance.casual, max: 10, color: 'text-blue-600', ring: 'stroke-blue-600', bg: 'bg-blue-50' },
    { label: 'Sick Leave', current: balance.sick, max: 14, color: 'text-emerald-600', ring: 'stroke-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Annual Leave', current: balance.annual, max: 18, color: 'text-indigo-600', ring: 'stroke-indigo-600', bg: 'bg-indigo-50' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {stats.map((stat) => {
        const percentage = (stat.current / stat.max) * 100;
        const circumference = 2 * Math.PI * 40;
        const offset = circumference - (percentage / 100) * circumference;

        return (
          <div key={stat.label} className="bg-white p-10 rounded-[45px] border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-2xl hover:scale-[1.02] transition-all duration-500">
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
              <svg className={`w-24 h-24 ${stat.color}`} fill="currentColor" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
            </div>
            
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mb-2">{stat.label}</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-6xl font-black text-slate-900 leading-none tracking-tighter">{stat.current.toFixed(1)}</h3>
                  <span className="text-xl font-bold text-slate-300">/ {stat.max}</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-6 uppercase tracking-widest font-black flex items-center gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${stat.color.replace('text', 'bg')}`}></span>
                  Available Balance
                </p>
              </div>

              <div className="relative w-28 h-28">
                <svg className="w-full h-full -rotate-90">
                  <circle cx="56" cy="56" r="40" stroke="currentColor" strokeWidth="10" fill="transparent" className="text-slate-100" />
                  <circle 
                    cx="56" cy="56" r="40" stroke="currentColor" strokeWidth="10" fill="transparent" 
                    strokeDasharray={circumference} 
                    strokeDashoffset={offset} 
                    strokeLinecap="round" 
                    className={`${stat.ring} transition-all duration-1000 ease-out`}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center font-black text-sm text-slate-400">
                  {Math.round(percentage)}%
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default LeaveStats;
