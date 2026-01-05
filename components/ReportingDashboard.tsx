
import React, { useMemo, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { Customer, ServiceStatus } from '../types';
import RenewalNoticeModal from './RenewalNoticeModal';

interface ReportingDashboardProps {
  customers: Customer[];
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#64748b'];

const ReportingDashboard: React.FC<ReportingDashboardProps> = ({ customers }) => {
  const [selectedRenewal, setSelectedRenewal] = useState<Customer | null>(null);

  // 1. Tính toán các chỉ số thẻ (Stats)
  const statsData = useMemo(() => {
    const total = customers.length;
    const paidCount = customers.filter(c => c.status === ServiceStatus.PAID).length;
    const renewalRate = total > 0 ? (paidCount / total) * 100 : 0;
    
    const revenuePaid = customers
      .filter(c => c.status === ServiceStatus.PAID)
      .reduce((sum, c) => sum + c.weeklyData.reduce((s, w) => s + w.software + w.server + w.maintenance, 0), 0);
      
    const revenuePotential = customers
      .filter(c => c.status !== ServiceStatus.PAID && c.status !== ServiceStatus.CLOSED)
      .reduce((sum, c) => sum + c.weeklyData.reduce((s, w) => s + w.software + w.server + w.maintenance, 0), 0);

    return [
      { label: 'Tổng hợp đồng', value: total, trend: '+12% so với tháng trước', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z', color: 'blue' },
      { label: 'Tỷ lệ gia hạn', value: `${renewalRate.toFixed(1)}%`, trend: '+5% so với tháng trước', icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6', color: 'emerald' },
      { label: 'Doanh thu đã gia hạn', value: `${(revenuePaid / 1000000).toFixed(0)}M`, trend: '+18% so với tháng trước', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z', color: 'emerald' },
      { label: 'Doanh thu tiềm năng', value: `${(revenuePotential / 1000000).toFixed(0)}M`, trend: 'Cần chăm sóc', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', color: 'orange' },
    ];
  }, [customers]);

  // 2. Doanh thu theo nhóm dịch vụ
  const revenueByService = useMemo(() => {
    const groups: Record<string, number> = {};
    customers.forEach(c => {
      const total = c.weeklyData.reduce((s, w) => s + w.software + w.server + w.maintenance, 0);
      groups[c.contractType] = (groups[c.contractType] || 0) + total;
    });
    return Object.entries(groups).map(([name, value]) => ({ name, value }));
  }, [customers]);

  // 3. Phân bổ hợp đồng theo dịch vụ (Số lượng)
  const countByService = useMemo(() => {
    const counts: Record<string, number> = {};
    customers.forEach(c => {
      counts[c.contractType] = (counts[c.contractType] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [customers]);

  // 4. Phân bổ trạng thái
  const statusDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    customers.forEach(c => {
      counts[c.status] = (counts[c.status] || 0) + 1;
    });
    const total = customers.length;
    return Object.entries(counts).map(([name, value]) => ({ 
      name: `${name}: ${Math.round((value/total)*100)}%`, 
      value 
    }));
  }, [customers]);

  // 5. Xu hướng (Dữ liệu giả lập cho đẹp giống hình)
  const trendData = [
    { name: 'T1', value: 4000000 }, { name: 'T2', value: 5500000 }, { name: 'T3', value: 3500000 },
    { name: 'T4', value: 4800000 }, { name: 'T5', value: 7200000 }, { name: 'T6', value: 5000000 },
    { name: 'T7', value: 3800000 }, { name: 'T8', value: 5800000 }, { name: 'T9', value: 6500000 },
    { name: 'T10', value: 4500000 }, { name: 'T11', value: 6800000 }, { name: 'T12', value: 7800000 },
  ];

  // 6. Hiệu suất nhân viên
  const staffPerformance = useMemo(() => {
    const performance: Record<string, any> = {};
    customers.forEach(c => {
      if (!performance[c.owner]) {
        performance[c.owner] = { name: c.owner, total: 0, paid: 0, refused: 0, processing: 0, revenue: 0 };
      }
      const p = performance[c.owner];
      p.total++;
      if (c.status === ServiceStatus.PAID) p.paid++;
      else if (c.status === ServiceStatus.CLOSED || c.status === ServiceStatus.NO_RENEWAL) p.refused++;
      else p.processing++;
      
      p.revenue += c.weeklyData.reduce((s, w) => s + w.software + w.server + w.maintenance, 0);
    });
    return Object.values(performance);
  }, [customers]);

  const upcomingRenewals = useMemo(() => {
    return [...customers]
      .filter(c => c.status !== ServiceStatus.PAID && c.status !== ServiceStatus.CLOSED)
      .sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime())
      .slice(0, 5);
  }, [customers]);

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-8 animate-slide-up pb-20">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Báo cáo</h2>
          <p className="text-xs text-slate-400 font-medium mt-1">Phân tích hiệu suất và doanh thu gia hạn</p>
        </div>
        <button className="flex items-center space-x-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          <span>Xuất báo cáo Excel</span>
        </button>
      </header>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {statsData.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-[24px] shadow-sm border border-slate-100 flex flex-col justify-between h-36">
            <div className="flex justify-between items-start">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{stat.label}</p>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center bg-${stat.color}-50 text-${stat.color}-500`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={stat.icon} /></svg>
              </div>
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-800">{stat.value}</h3>
              <p className={`text-[9px] font-black mt-1 ${stat.color === 'emerald' ? 'text-emerald-500' : 'text-slate-400'}`}>
                {stat.trend.includes('+') ? '↗ ' : ''}{stat.trend}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* GIỮ NGUYÊN: Thông báo Gia hạn Ưu tiên (Rất quan trọng) */}
      <section className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight flex items-center">
            <span className="w-1.5 h-6 bg-blue-600 rounded-full mr-3 shadow-sm shadow-blue-100"></span>
            Thông báo Gia hạn Ưu tiên
          </h3>
          <p className="text-[10px] text-rose-500 font-bold animate-pulse uppercase tracking-widest">Cần xử lý ngay</p>
        </div>
        <div className="overflow-hidden rounded-2xl border border-slate-50">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="px-6 py-4">Khách hàng</th>
                <th className="px-6 py-4">Ngày hết hạn</th>
                <th className="px-6 py-4">Tổng giá trị</th>
                <th className="px-6 py-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-xs font-bold">
              {upcomingRenewals.map((c) => {
                const total = c.weeklyData.reduce((acc, w) => acc + w.software + w.server + w.maintenance, 0);
                return (
                  <tr key={c.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-5 text-slate-700">{c.name}</td>
                    <td className="px-6 py-5 text-slate-500">{new Date(c.expiryDate).toLocaleDateString('vi-VN')}</td>
                    <td className="px-6 py-5 text-slate-800">{formatCurrency(total)}</td>
                    <td className="px-6 py-5 text-right">
                      <button onClick={() => setSelectedRenewal(c)} className="text-blue-600 hover:underline">Tạo mẫu gia hạn</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Doanh thu theo nhóm dịch vụ */}
        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
          <h3 className="text-sm font-black text-slate-800 mb-8">Doanh thu theo nhóm dịch vụ</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueByService}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f8fafc" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                <Legend iconType="circle" />
                <Bar name="Doanh thu" dataKey="value" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Phân bổ hợp đồng theo dịch vụ */}
        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
          <h3 className="text-sm font-black text-slate-800 mb-8">Phân bổ hợp đồng theo dịch vụ</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={countByService} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
                  {countByService.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend layout="vertical" align="right" verticalAlign="middle" iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Phân bổ trạng thái hợp đồng */}
        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
          <h3 className="text-sm font-black text-slate-800 mb-8">Phân bổ trạng thái hợp đồng</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusDistribution} cx="50%" cy="50%" outerRadius={100} dataKey="value" label={({name}) => name.split(':')[1]}>
                  {statusDistribution.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Xu hướng doanh thu gia hạn */}
        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100">
          <h3 className="text-sm font-black text-slate-800 mb-8">Xu hướng doanh thu gia hạn</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f8fafc" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 700 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                <Legend iconType="circle" />
                <Line name="Doanh thu" type="monotone" dataKey="value" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#fff', stroke: '#10b981', strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Staff Performance Table */}
      <section className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-50">
          <h3 className="text-sm font-black text-slate-800">Hiệu suất nhân viên CSKH</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50">
                <th className="px-8 py-5">Nhân viên</th>
                <th className="px-8 py-5 text-center">Tổng HĐ</th>
                <th className="px-8 py-5 text-center">Đã gia hạn</th>
                <th className="px-8 py-5 text-center">Từ chối</th>
                <th className="px-8 py-5 text-center">Đang xử lý</th>
                <th className="px-8 py-5 text-center">Tỷ lệ thành công</th>
                <th className="px-8 py-5 text-right">Doanh thu</th>
              </tr>
            </thead>
            <tbody className="text-xs font-bold">
              {staffPerformance.map((p, i) => (
                <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/30 transition-colors">
                  <td className="px-8 py-6 text-slate-800">{p.name}</td>
                  <td className="px-8 py-6 text-center text-slate-600">{p.total}</td>
                  <td className="px-8 py-6 text-center text-emerald-500 bg-emerald-50/30">{p.paid}</td>
                  <td className="px-8 py-6 text-center text-rose-500 bg-rose-50/30">{p.refused}</td>
                  <td className="px-8 py-6 text-center text-orange-500 bg-orange-50/30">{p.processing}</td>
                  <td className="px-8 py-6 text-center">
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500" style={{ width: `${(p.paid/p.total)*100}%` }}></div>
                      </div>
                      <span className="text-[10px] text-slate-400">{Math.round((p.paid/p.total)*100)}%</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right text-slate-800">{formatCurrency(p.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {selectedRenewal && (
        <RenewalNoticeModal 
          customer={selectedRenewal} 
          onClose={() => setSelectedRenewal(null)} 
        />
      )}
    </div>
  );
};

export default ReportingDashboard;
