
import React, { useState, useMemo } from 'react';
import { Customer, ServiceStatus } from '../types';

interface CalendarViewProps {
  customers: Customer[];
  onSelectCustomer: (customer: Customer) => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ customers, onSelectCustomer }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedEvent, setSelectedEvent] = useState<Customer | null>(null);
  
  const [filters, setFilters] = useState({
    expired: true,
    followUp: true,
    renewed: true
  });

  const daysOfWeek = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  const monthNames = ["Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6", "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"];

  const getLocalDateString = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const { calendarGrid, monthYearLabel } = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const startDayOfWeek = firstDayOfMonth.getDay(); 
    const totalDays = lastDayOfMonth.getDate();
    
    const grid = [];
    for (let i = 0; i < startDayOfWeek; i++) { grid.push(null); }
    for (let day = 1; day <= totalDays; day++) { grid.push(new Date(year, month, day)); }
    while (grid.length % 7 !== 0) { grid.push(null); }

    return {
      calendarGrid: grid,
      monthYearLabel: `Tháng ${month + 1} ${year}`
    };
  }, [currentDate]);

  const navigateMonth = (step: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + step, 1));
  };

  const handleYearChange = (year: string) => {
    const newDate = new Date(currentDate);
    newDate.setFullYear(parseInt(year));
    setCurrentDate(newDate);
  };

  const handleMonthChange = (monthIdx: string) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(parseInt(monthIdx));
    setCurrentDate(newDate);
  };

  const getEventColorClass = (status: ServiceStatus) => {
    switch (status) {
      case ServiceStatus.PAID: return 'bg-emerald-500';
      case ServiceStatus.CLOSED: 
      case ServiceStatus.NO_RENEWAL: return 'bg-rose-500';
      default: return 'bg-orange-400';
    }
  };

  const isEventVisible = (customer: Customer) => {
    if (customer.status === ServiceStatus.PAID) return filters.renewed;
    if (customer.status === ServiceStatus.CLOSED || customer.status === ServiceStatus.NO_RENEWAL) return filters.expired;
    return filters.followUp;
  };

  const todayStr = getLocalDateString(new Date());

  return (
    <div className="flex space-x-8 animate-slide-up h-full pb-10">
      {/* Sidebar Panel - KHỚP HÌNH ẢNH MẪU */}
      <aside className="w-80 flex flex-col space-y-6">
        <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm space-y-8">
          {/* CHỌN NĂM */}
          <div className="space-y-3">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Chọn Năm (2000 - 2100)</label>
            <div className="relative">
              <select 
                className="w-full bg-slate-50 border-none rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-700 appearance-none focus:ring-2 focus:ring-blue-100 cursor-pointer"
                value={currentDate.getFullYear()}
                onChange={(e) => handleYearChange(e.target.value)}
              >
                {Array.from({length: 101}, (_, i) => 2000 + i).map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
              <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" /></svg>
              </div>
            </div>
          </div>

          {/* CHỌN THÁNG */}
          <div className="space-y-3">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Chọn Tháng</label>
            <div className="relative">
              <select 
                className="w-full bg-slate-50 border-none rounded-2xl px-5 py-3.5 text-sm font-bold text-slate-700 appearance-none focus:ring-2 focus:ring-blue-100 cursor-pointer"
                value={currentDate.getMonth()}
                onChange={(e) => handleMonthChange(e.target.value)}
              >
                {monthNames.map((m, i) => (
                  <option key={i} value={i}>{m}</option>
                ))}
              </select>
              <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" /></svg>
              </div>
            </div>
          </div>

          <div className="h-px bg-slate-50"></div>

          {/* BỘ LỌC HỢP ĐỒNG */}
          <div className="space-y-5">
            <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Bộ lọc hợp đồng</h4>
            <div className="space-y-4">
              <label className="flex items-center space-x-4 cursor-pointer group">
                <div className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${filters.expired ? 'bg-rose-500 border-rose-500' : 'border-slate-300 bg-white'}`}>
                  {filters.expired && <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" /></svg>}
                  <input type="checkbox" className="hidden" checked={filters.expired} onChange={() => setFilters(f => ({...f, expired: !f.expired}))} />
                </div>
                <span className="text-sm font-bold text-slate-600 group-hover:text-rose-500 transition-colors">Đóng/Không gia hạn</span>
                <span className="w-2 h-2 rounded-full bg-rose-300 ml-auto"></span>
              </label>
              
              <label className="flex items-center space-x-4 cursor-pointer group">
                <div className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${filters.followUp ? 'bg-orange-400 border-orange-400' : 'border-slate-300 bg-white'}`}>
                  {filters.followUp && <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" /></svg>}
                  <input type="checkbox" className="hidden" checked={filters.followUp} onChange={() => setFilters(f => ({...f, followUp: !f.followUp}))} />
                </div>
                <span className="text-sm font-bold text-slate-600 group-hover:text-orange-400 transition-colors">Đang theo dõi</span>
                <span className="w-2 h-2 rounded-full bg-orange-200 ml-auto"></span>
              </label>

              <label className="flex items-center space-x-4 cursor-pointer group">
                <div className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${filters.renewed ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300 bg-white'}`}>
                  {filters.renewed && <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" /></svg>}
                  <input type="checkbox" className="hidden" checked={filters.renewed} onChange={() => setFilters(f => ({...f, renewed: !f.renewed}))} />
                </div>
                <span className="text-sm font-bold text-slate-600 group-hover:text-emerald-500 transition-colors">Đã thanh toán</span>
                <span className="w-2 h-2 rounded-full bg-emerald-300 ml-auto"></span>
              </label>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Grid Section */}
      <div className="flex-1 flex flex-col space-y-6">
        {/* Header Lịch */}
        <div className="flex justify-between items-center px-2">
          <h3 className="text-lg font-black text-slate-800 tracking-tight">{monthYearLabel}</h3>
          <div className="flex items-center space-x-6">
            <button onClick={() => navigateMonth(-1)} className="text-slate-400 hover:text-slate-800 transition-colors p-1.5 hover:bg-white rounded-lg border border-transparent hover:border-slate-100 shadow-none hover:shadow-sm">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
            </button>
            <button onClick={() => navigateMonth(1)} className="text-slate-400 hover:text-slate-800 transition-colors p-1.5 hover:bg-white rounded-lg border border-transparent hover:border-slate-100 shadow-none hover:shadow-sm">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>

        {/* Grid Lịch */}
        <div className="flex-1 flex flex-col">
          <div className="grid grid-cols-7 mb-4">
            {daysOfWeek.map(day => (
              <div key={day} className="text-center text-[10px] font-black text-slate-400 py-2 uppercase tracking-widest">{day}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-3">
            {calendarGrid.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} className="h-32"></div>;

              const dateStr = getLocalDateString(day);
              const isToday = dateStr === todayStr;
              const dayEvents = customers.filter(c => c.expiryDate === dateStr && isEventVisible(c));

              return (
                <div 
                  key={idx} 
                  className={`min-h-[140px] p-4 bg-white border rounded-[24px] transition-all relative group
                    ${isToday ? 'border-blue-500 ring-2 ring-blue-50' : 'border-slate-100 hover:border-slate-200 hover:shadow-sm'}`}
                >
                  <span className={`text-xs font-black ${isToday ? 'text-blue-600' : 'text-slate-800'}`}>
                    {day.getDate()}
                  </span>

                  <div className="mt-3 space-y-1.5 max-h-[90px] overflow-y-auto no-scrollbar">
                    {dayEvents.map(event => (
                      <div 
                        key={event.id}
                        onClick={(e) => { e.stopPropagation(); setSelectedEvent(event); }}
                        className="flex items-center space-x-2 cursor-pointer hover:opacity-75 transition-opacity"
                      >
                        <div className={`w-2 h-2 rounded-full shrink-0 ${getEventColorClass(event.status)}`}></div>
                        <span className="text-[10px] font-bold text-slate-600 truncate">{event.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Detail Popup */}
      {selectedEvent && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/10 backdrop-blur-sm px-4">
          <div className="bg-white rounded-[40px] shadow-2xl border border-slate-100 w-full max-w-md p-10 animate-slide-up relative">
            <button onClick={() => setSelectedEvent(null)} className="absolute top-8 right-8 text-slate-300 hover:text-slate-800 text-2xl transition-all hover:rotate-90">✕</button>
            <div className="space-y-6">
              <div>
                <span className={`inline-block px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest mb-4 bg-blue-50 text-blue-600 ring-1 ring-blue-100`}>
                  {selectedEvent.status}
                </span>
                <h4 className="text-2xl font-black text-slate-900 leading-tight">{selectedEvent.name}</h4>
                <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mt-2">{selectedEvent.contractId}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 py-8 border-y border-slate-50">
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hạn gia hạn</p>
                  <p className="text-sm font-bold text-slate-800">{new Date(selectedEvent.expiryDate).toLocaleDateString('vi-VN')}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Phụ trách</p>
                  <p className="text-sm font-bold text-blue-600">{selectedEvent.owner}</p>
                </div>
              </div>
              <button 
                onClick={() => { onSelectCustomer(selectedEvent); setSelectedEvent(null); }}
                className="w-full py-5 bg-slate-900 rounded-[20px] text-[11px] font-black text-white uppercase tracking-widest hover:bg-black transition-all shadow-xl shadow-slate-200"
              >
                Chi tiết hồ sơ
              </button>
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </div>
  );
};

export default CalendarView;
