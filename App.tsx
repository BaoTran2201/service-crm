
import React, { useState, useMemo, useEffect } from 'react';
import { Customer, ServiceStatus, AppState, Task, TaskStatus, SystemUser } from './types';
import { INITIAL_CUSTOMERS, SYSTEM_USERS } from './constants';
import DashboardStats from './components/DashboardStats';
import CustomerForm from './components/CustomerForm';
import ReportingDashboard from './components/ReportingDashboard';
import CalendarView from './components/CalendarView';
import UserManagement from './components/UserManagement';
import OverviewDashboard from './components/OverviewDashboard';
import SettingsPage from './components/SettingsPage';

type PeriodType = 'all' | 'today' | 'thisWeek' | 'thisMonth' | 'range';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('kas_crm_storage_v4');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...parsed, isFormOpen: false, selectedCustomer: null };
      } catch (e) { console.error(e); }
    }
    return {
      customers: INITIAL_CUSTOMERS,
      systemUsers: SYSTEM_USERS,
      tasks: [],
      isFormOpen: false,
      selectedCustomer: null,
      activeTab: 'overview',
    };
  });

  useEffect(() => {
    localStorage.setItem('kas_crm_storage_v4', JSON.stringify({
      customers: state.customers,
      systemUsers: state.systemUsers,
      tasks: state.tasks,
      activeTab: state.activeTab
    }));
  }, [state.customers, state.systemUsers, state.tasks, state.activeTab]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterOwner, setFilterOwner] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterPeriod, setFilterPeriod] = useState<PeriodType>('all');
  const [isTimeDropdownOpen, setIsTimeDropdownOpen] = useState(false);

  const uniqueOwners = useMemo(() => Array.from(new Set(state.customers.map(c => c.owner))), [state.customers]);
  const uniqueTypes = useMemo(() => Array.from(new Set(state.customers.map(c => c.contractType))), [state.customers]);

  const filteredCustomers = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    return state.customers.filter(c => {
      const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.contractId.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
      const matchesOwner = filterOwner === 'all' || c.owner === filterOwner;
      const matchesType = filterType === 'all' || c.contractType === filterType;
      
      let matchesTime = true;
      if (filterPeriod === 'today') matchesTime = c.expiryDate === todayStr;
      
      return matchesSearch && matchesStatus && matchesOwner && matchesType && matchesTime;
    }).sort((a, b) => a.stt - b.stt);
  }, [state.customers, searchTerm, filterStatus, filterOwner, filterType, filterPeriod]);

  const handleSaveCustomer = (customer: Customer) => {
    setState(prev => {
      const exists = prev.customers.find(c => c.id === customer.id);
      let newCustomers = exists 
        ? prev.customers.map(c => c.id === customer.id ? customer : c)
        : [...prev.customers, { ...customer, stt: prev.customers.length + 1 }];
      return { ...prev, customers: newCustomers, isFormOpen: false, selectedCustomer: null };
    });
  };

  const getStatusBadgeStyle = (status: ServiceStatus) => {
    switch (status) {
      case ServiceStatus.PAID: return 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100';
      case ServiceStatus.AWAITING_PAYMENT: return 'bg-amber-50 text-amber-700 ring-1 ring-amber-100';
      case ServiceStatus.NOTIFIED: return 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-100';
      case ServiceStatus.CLOSED: return 'bg-rose-50 text-rose-700 ring-1 ring-rose-100';
      default: return 'bg-slate-50 text-slate-500 ring-1 ring-slate-100';
    }
  };

  const renderContent = () => {
    switch(state.activeTab) {
      case 'overview': return <OverviewDashboard customers={state.customers} onViewAll={() => setState(prev => ({ ...prev, activeTab: 'database' }))} />;
      case 'users': return <UserManagement users={state.systemUsers} tasks={state.tasks} onAddTask={(t) => setState(p => ({...p, tasks: [t, ...p.tasks]}))} onUpdateTask={(id, s) => setState(p => ({...p, tasks: p.tasks.map(t => t.id === id ? {...t, status: s} : t)}))} />;
      case 'calendar': return <CalendarView customers={state.customers} onSelectCustomer={(c) => setState(prev => ({ ...prev, isFormOpen: true, selectedCustomer: c }))} />;
      case 'reports': return <ReportingDashboard customers={state.customers} />;
      case 'settings': return <SettingsPage />;
      case 'database':
      default:
        return (
          <div className="space-y-6 animate-slide-up">
            {/* Filter Box - Căn lề đồng bộ với Header */}
            <div className="bg-white p-8 rounded-[32px] shadow-sm border border-slate-100 space-y-6 premium-shadow mx-2">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                  </span>
                  <input
                    type="text"
                    placeholder="Tìm kiếm khách hàng..."
                    className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-transparent rounded-2xl text-[13px] font-semibold text-slate-700 focus:bg-white focus:border-indigo-500/20 focus:ring-4 focus:ring-indigo-500/5 outline-none transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <select className="px-4 py-3.5 bg-slate-50 border border-transparent rounded-2xl text-[13px] font-semibold text-slate-600 outline-none cursor-pointer focus:bg-white transition-all" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                  <option value="all">Tất cả trạng thái</option>
                  {Object.values(ServiceStatus).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <select className="px-4 py-3.5 bg-slate-50 border border-transparent rounded-2xl text-[13px] font-semibold text-slate-600 outline-none cursor-pointer focus:bg-white transition-all" value={filterOwner} onChange={(e) => setFilterOwner(e.target.value)}>
                  <option value="all">Tất cả phụ trách</option>
                  {uniqueOwners.map(owner => <option key={owner} value={owner}>{owner}</option>)}
                </select>
                <select className="px-4 py-3.5 bg-slate-50 border border-transparent rounded-2xl text-[13px] font-semibold text-slate-600 outline-none cursor-pointer focus:bg-white transition-all" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                  <option value="all">Tất cả loại dịch vụ</option>
                  {uniqueTypes.map(type => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-slate-50">
                <div className="flex items-center space-x-6">
                  <div className="relative">
                    <button 
                      onClick={() => setIsTimeDropdownOpen(!isTimeDropdownOpen)}
                      className="flex items-center space-x-2 text-[11px] font-extrabold text-slate-400 uppercase tracking-widest px-4 py-2 hover:bg-slate-50 rounded-xl transition-all"
                    >
                      <span>Thời gian:</span>
                      <span className="text-indigo-600">{filterPeriod === 'all' ? 'Tất cả' : filterPeriod}</span>
                      <svg className={`w-3.5 h-3.5 transition-transform duration-300 ${isTimeDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7"/></svg>
                    </button>
                    {isTimeDropdownOpen && (
                      <div className="absolute top-full left-0 mt-3 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 py-3 z-50 animate-slide-up">
                        {['Tất cả thời gian', 'Hôm nay', 'Tuần này', 'Tháng này'].map(p => (
                          <button 
                            key={p} 
                            className="w-full text-left px-5 py-2.5 text-[12px] font-bold text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 transition-all"
                            onClick={() => { setFilterPeriod(p as any); setIsTimeDropdownOpen(false); }}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <button className="flex items-center space-x-2 bg-white text-slate-700 border border-slate-200 px-6 py-3 rounded-2xl text-[11px] font-extrabold uppercase tracking-widest hover:bg-slate-50 transition-all">
                    <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                    <span>Xuất Excel</span>
                  </button>
                  <button onClick={() => setState(p => ({...p, isFormOpen: true, selectedCustomer: null}))} className="bg-[#0f172a] text-white px-7 py-3.5 rounded-2xl text-[11px] font-extrabold uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-slate-200">
                    + Thêm hợp đồng
                  </button>
                </div>
              </div>
            </div>

            {/* Table Box - Đồng bộ căn lề và không xuống dòng dữ liệu đơn lẻ */}
            <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden premium-shadow mx-2">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[1100px]">
                  <thead>
                    <tr className="bg-slate-50/50 text-[10px] font-extrabold text-slate-400 uppercase tracking-[0.15em] border-b border-slate-100">
                      <th className="px-8 py-5 w-20 text-center">STT</th>
                      <th className="px-8 py-5 w-36">Mã HĐ</th>
                      <th className="px-8 py-5">Khách hàng | Dịch vụ</th>
                      <th className="px-8 py-5 w-40 text-center">Ngày hết hạn</th>
                      <th className="px-8 py-5 w-32 text-right">Giá trị</th>
                      <th className="px-8 py-5 w-40 text-right">Phụ trách</th>
                      <th className="px-8 py-5 w-48 text-center">Trạng thái</th>
                      <th className="px-8 py-5 w-20 text-center"></th>
                    </tr>
                  </thead>
                  <tbody className="text-[13px] font-bold">
                    {filteredCustomers.map((c) => {
                      const totalM = (c.weeklyData.reduce((s, w) => s + w.software + w.server + w.maintenance, 0) / 1000000).toFixed(1);
                      return (
                        <tr key={c.id} className="hover:bg-slate-50/40 transition-all border-b border-slate-50 group">
                          <td className="px-8 py-5 text-center text-slate-400 font-semibold">{c.stt}</td>
                          <td className="px-8 py-5 font-black text-slate-400 whitespace-nowrap">{c.contractId}</td>
                          <td className="px-8 py-5">
                            <div className="flex flex-col min-w-0">
                              <div className="flex items-center space-x-2">
                                <span className="font-extrabold text-slate-800 text-[13.5px] group-hover:text-blue-600 transition-colors truncate block">
                                  {c.name}
                                </span>
                                {c.isVIP && <span className="bg-blue-50 text-blue-600 text-[8px] font-black px-1 py-0.5 rounded uppercase tracking-tighter ring-1 ring-blue-100 shrink-0">VIP</span>}
                              </div>
                              <span className="text-slate-400 text-[10.5px] font-bold italic truncate mt-0.5">
                                {c.contractType}
                              </span>
                            </div>
                          </td>
                          <td className="px-8 py-5 font-black text-slate-700 text-center whitespace-nowrap">
                            {new Date(c.expiryDate).toLocaleDateString('vi-VN')}
                          </td>
                          <td className="px-8 py-5 font-black text-blue-600 text-right whitespace-nowrap">
                            {totalM}M
                          </td>
                          <td className="px-8 py-5 text-slate-600 font-extrabold text-right whitespace-nowrap truncate">
                            {c.owner}
                          </td>
                          <td className="px-8 py-5 text-center">
                            <span className={`status-badge py-1.5 px-3 rounded-lg whitespace-nowrap inline-block ${getStatusBadgeStyle(c.status)}`}>
                              {c.status}
                            </span>
                          </td>
                          <td className="px-8 py-5 text-center">
                            <button onClick={() => setState(p => ({...p, isFormOpen: true, selectedCustomer: c}))} className="w-9 h-9 rounded-xl bg-slate-50 text-slate-400 hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center mx-auto">
                              <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex font-sans">
      {/* Sidebar - Khớp hình ảnh mẫu */}
      <aside className="w-72 bg-[#0f172a] flex flex-col fixed h-full z-40 border-r border-slate-800">
        <div className="p-10">
          <div className="flex items-center space-x-3.5 mb-16 px-2">
            <div className="w-11 h-11 bg-blue-600 rounded-[14px] flex items-center justify-center text-white shadow-xl shadow-blue-500/20">
              <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zM6 20V4h7v5h5v11H6z"/></svg>
            </div>
            <h1 className="text-[13px] font-black text-white leading-tight uppercase tracking-[0.1em]">KAS<br/><span className="text-blue-500">TECHNOLOGY</span></h1>
          </div>
          <nav className="space-y-3 px-4">
            {[
              { id: 'overview', label: 'Tổng quan', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
              { id: 'database', label: 'Quản lý hợp đồng', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
              { id: 'calendar', label: 'Lịch làm việc', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
              { id: 'reports', label: 'Báo cáo', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
              { id: 'users', label: 'Người dùng', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
              { id: 'settings', label: 'Cài đặt', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z' },
            ].map((item) => (
              <button 
                key={item.id}
                onClick={() => setState(prev => ({ ...prev, activeTab: item.id as any }))}
                className={`w-full flex items-center space-x-4 px-6 py-4 rounded-2xl text-[13px] font-bold transition-all duration-300 ${state.activeTab === item.id ? 'sidebar-active shadow-xl' : 'text-slate-400 hover:text-white hover:bg-slate-800/30'}`}
              >
                <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d={item.icon} /></svg>
                <span className="truncate">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content Area - Căn lề lùi vào đồng bộ */}
      <main className="flex-1 ml-72 p-12 overflow-y-auto bg-slate-50 min-h-screen">
        <header className="flex justify-between items-center mb-12">
          <div className="px-2">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Hệ thống quản trị doanh nghiệp</h2>
            <p className="text-[11px] text-slate-500 font-extrabold mt-1.5 uppercase tracking-[0.2em]">{new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
          <div className="flex items-center space-x-4 bg-white px-5 py-2.5 rounded-2xl border border-slate-100 shadow-sm mx-2">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-sm shadow-inner shrink-0">A</div>
            <div className="hidden sm:block">
              <p className="text-[12px] font-black text-slate-900 truncate">Administrator</p>
              <p className="text-[9px] font-extrabold text-blue-600 uppercase tracking-widest mt-0.5 whitespace-nowrap">Quản trị viên cấp cao</p>
            </div>
          </div>
        </header>
        <div className="px-2">
          {renderContent()}
        </div>
      </main>

      {state.isFormOpen && (
        <CustomerForm
          customer={state.selectedCustomer}
          onSave={handleSaveCustomer}
          onCancel={() => setState(prev => ({ ...prev, isFormOpen: false, selectedCustomer: null }))}
        />
      )}
    </div>
  );
};

export default App;
