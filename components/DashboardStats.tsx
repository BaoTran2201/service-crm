
import React, { useMemo } from 'react';
import { Customer } from '../types';

interface DashboardStatsProps {
  customers: Customer[];
}

const DashboardStats: React.FC<DashboardStatsProps> = ({ customers }) => {
  const totals = useMemo(() => {
    return customers.reduce((acc, c) => {
      c.weeklyData.forEach(w => {
        acc.software += w.software;
        acc.server += w.server;
        acc.maintenance += w.maintenance;
      });
      return acc;
    }, { software: 0, server: 0, maintenance: 0 });
  }, [customers]);

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(val);

  const stats = [
    { label: 'Phần mềm', value: totals.software, color: '#334155' },
    { label: 'Máy chủ', value: totals.server, color: '#64748b' },
    { label: 'Bảo trì', value: totals.maintenance, color: '#10b981' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {stats.map((stat, i) => (
        <div key={i} className="glass-card p-6 rounded-2xl shadow-sm border border-slate-200">
          <p className="text-slate-400 text-[9px] font-bold uppercase tracking-widest mb-1">{stat.label}</p>
          <h3 className="text-xl font-bold text-slate-800">{formatCurrency(stat.value)}</h3>
          <div className="mt-3 w-8 h-1 rounded-full opacity-50" style={{ backgroundColor: stat.color }}></div>
        </div>
      ))}
    </div>
  );
};

export default DashboardStats;
