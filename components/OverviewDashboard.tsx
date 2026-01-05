
import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, Cell 
} from 'recharts';
import { Customer, ServiceStatus } from '../types';

interface OverviewDashboardProps {
  customers: Customer[];
  onViewAll: () => void;
}

const OverviewDashboard: React.FC<OverviewDashboardProps> = ({ customers, onViewAll }) => {
  const chartData = useMemo(() => {
    const months = [];
    const now = new Date();
    
    for (let i = 0; i < 6; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
      months.push({
        name: `Thg ${d.getMonth() + 1}`,
        month: d.getMonth(),
        year: d.getFullYear(),
        count: 0,
        revenue: 0,
      });
    }

    customers.forEach(c => {
      const exp = new Date(c.expiryDate);
      const mIdx = months.findIndex(m => m.month === exp.getMonth() && m.year === exp.getFullYear());
      if (mIdx !== -1) {
        months[mIdx].count++;
        months[mIdx].revenue += c.weeklyData.reduce((s, w) => s + w.software + w.server + w.maintenance, 0);
      }
    });

    return months;
  }, [customers]);

  const stats = useMemo(() => {
    const now = new Date();
    const sevenDaysLater = new Date();
    sevenDaysLater.setDate(now.getDate() + 7);
    const thirtyDaysLater = new Date();
    thirtyDaysLater.setDate(now.getDate() + 30);

    const expiring7 = customers.filter(c => {
      const d = new Date(c.expiryDate);
      return d >= now && d <= sevenDaysLater && c.status !== ServiceStatus.PAID;
    }).length;

    const expiring30 = customers.filter(c => {
      const d = new Date(c.expiryDate);
      return d >= now && d <= thirtyDaysLater && c.status !== ServiceStatus.PAID;
    }).length;

    const needContact = customers.filter(c => c.status === ServiceStatus.NOT_NOTIFIED).length;

    const expectedRevenue = customers
      .filter(c => c.status !== ServiceStatus.PAID && c.status !== ServiceStatus.CLOSED)
      .reduce((sum, c) => sum + c.weeklyData.reduce((s, w) => s + w.software + w.server + w.maintenance, 0), 0);

    return [
      { label: 'Hết hạn trong 7 ngày', value: expiring7, trend: expiring7 > 0 ? 'Khẩn cấp' : 'Ổn định', icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z', color: 'rose' },
      { label: 'Sắp hết hạn (30 ngày)', value: expiring30, trend: 'Theo dõi', icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', color: 'orange' },
      { label: 'Chưa gửi thông báo', value: needContact, trend: 'Cần xử lý', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z', color: 'blue' },
      { label: 'Doanh thu dự kiến', value: new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(expectedRevenue), trend: 'Tiềm năng', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z', color: 'emerald' },
    ];
  }, [customers]);

  const highRiskCustomers = useMemo(() => {
    return customers
      .filter(c => c.status !== ServiceStatus.PAID)
      .map(c => ({
        ...c,
        totalValue: c.weeklyData.reduce((s, w) => s + w.software + w.server + w.maintenance, 0)
      }))
      .sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime())
      .slice(0, 5);
  }, [customers]);

  return (
    <div className="space-y-8 animate-slide-up">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight uppercase">Tổng quan hệ thống</h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Dữ liệu thời gian thực</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-[24px] shadow-sm border border-slate-100 flex flex-col justify-between h-40 group hover:shadow-md transition-all">
            <div className="flex justify-between items-start">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-${stat.color}-50 text-${stat.color}-500 transition-colors group-hover:bg-${stat.color}-500 group-hover:text-white`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={stat.icon} /></svg>
              </div>
              <span className={`text-[9px] font-black px-2 py-0.5 rounded-full bg-slate-50 text-${stat.color}-500 uppercase tracking-tighter`}>
                {stat.trend}
              </span>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight mb-1">{stat.label}</p>
              <h3 className="text-xl font-black text-slate-800 truncate">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 h-[420px]">
          <h3 className="text-sm font-black text-slate-800 mb-2">Số lượng HĐ hết hạn</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-8 text-center">Dự báo 6 tháng tới</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#000000', fontWeight: 800 }} 
                />
                <YAxis hide />
                <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={32}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="#2563eb" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 h-[420px]">
          <h3 className="text-sm font-black text-slate-800 mb-2">Doanh thu hết hạn</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-8 text-center">Giá trị dòng tiền cần gia hạn</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#000000', fontWeight: 800 }} 
                />
                <YAxis hide />
                <Tooltip 
                  formatter={(value: number) => new Intl.NumberFormat('vi-VN').format(value)}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} 
                />
                <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={4} dot={{ r: 4, fill: '#fff', stroke: '#3b82f6', strokeWidth: 3 }} activeDot={{ r: 6, fill: '#3b82f6' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 flex justify-between items-center border-b border-slate-50">
          <div>
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-tight">Hợp đồng cần xử lý sớm nhất</h3>
          </div>
          <button onClick={onViewAll} className="px-4 py-2 bg-slate-50 text-[10px] font-black text-slate-500 rounded-xl hover:bg-slate-100 transition-colors uppercase tracking-widest">Xem tất cả</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[9px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50">
                <th className="px-8 py-5">Khách hàng</th>
                <th className="px-8 py-5">Giá trị HĐ</th>
                <th className="px-8 py-5">Ngày hết hạn</th>
                <th className="px-8 py-5">Trạng thái</th>
                <th className="px-8 py-5 text-right">Phụ trách</th>
              </tr>
            </thead>
            <tbody className="text-xs font-bold">
              {highRiskCustomers.map((c, idx) => (
                <tr key={c.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/30 transition-colors">
                  <td className="px-8 py-6">
                    <div>
                      <p className="font-black text-slate-800">{c.name}</p>
                      <p className="text-[9px] text-slate-400 italic mt-0.5 font-bold uppercase leading-tight">{c.contractType}</p>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-slate-800">{new Intl.NumberFormat('vi-VN').format(c.totalValue)}</td>
                  <td className="px-8 py-6 text-rose-500">{new Date(c.expiryDate).toLocaleDateString('vi-VN')}</td>
                  <td className="px-8 py-6">
                    <span className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-tighter bg-blue-50 text-blue-500">
                      {c.status}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right text-slate-500 uppercase">{c.owner}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default OverviewDashboard;
