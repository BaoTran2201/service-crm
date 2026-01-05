
import React, { useState } from 'react';

const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState({
    companyName: 'Công ty TNHH ABC Technology',
    timezone: 'GMT +7 (Việt Nam)',
    language: 'Tiếng Việt',
    dateFormat: 'DD/MM/YYYY',
    renewalReminderDays: '7 ngày trước',
    overdueNotify: true,
    followUpDays: '2 ngày',
    followUpNotify: true,
    desktopNotify: true,
    senderEmail: 'noreply@company.com',
    autoSendRenewal: false,
    renewalEmailEnabled: true,
  });

  const Toggle = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
    <button 
      onClick={onChange}
      className={`w-10 h-5 rounded-full relative transition-colors duration-200 focus:outline-none ${checked ? 'bg-blue-600' : 'bg-slate-200'}`}
    >
      <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform duration-200 ${checked ? 'translate-x-5' : 'translate-x-0'} shadow-sm`}></div>
    </button>
  );

  const SectionHeader = ({ icon, title, description }: { icon: React.ReactNode; title: string; description?: string }) => (
    <div className="flex items-center space-x-4 mb-8">
      <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-500 border border-slate-100">
        {icon}
      </div>
      <div>
        <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">{title}</h3>
        {description && <p className="text-[10px] text-slate-400 font-bold mt-0.5 uppercase tracking-widest">{description}</p>}
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-slide-up pb-24">
      <header>
        <h2 className="text-2xl font-black text-slate-800 tracking-tight">Cài đặt</h2>
        <p className="text-xs text-slate-400 font-medium mt-1">Cấu hình hệ thống và tùy chỉnh theo nhu cầu</p>
      </header>

      {/* Cài đặt chung */}
      <section className="bg-white p-10 rounded-[32px] shadow-sm border border-slate-100">
        <SectionHeader 
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /></svg>}
          title="Cài đặt chung" 
        />
        
        <div className="space-y-6 max-w-4xl">
          <div className="flex items-center justify-between">
            <div className="w-1/3">
              <p className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Tên công ty</p>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">Hiển thị trên các báo cáo và email</p>
            </div>
            <input 
              type="text" 
              className="w-1/2 px-4 py-2.5 bg-slate-50 border-none rounded-xl text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-100"
              value={settings.companyName}
              onChange={(e) => setSettings({...settings, companyName: e.target.value})}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="w-1/3">
              <p className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Múi giờ</p>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">Múi giờ cho thông báo và báo cáo</p>
            </div>
            <select className="w-1/2 px-4 py-2.5 bg-slate-50 border-none rounded-xl text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
              <option>GMT +7 (Việt Nam)</option>
              <option>GMT +8 (Singapore)</option>
              <option>GMT +0 (UTC)</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <div className="w-1/3">
              <p className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Ngôn ngữ</p>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">Ngôn ngữ giao diện hệ thống</p>
            </div>
            <select className="w-1/2 px-4 py-2.5 bg-slate-50 border-none rounded-xl text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
              <option>Tiếng Việt</option>
              <option>English</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <div className="w-1/3">
              <p className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Định dạng ngày</p>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">Cách hiển thị ngày tháng</p>
            </div>
            <select className="w-1/2 px-4 py-2.5 bg-slate-50 border-none rounded-xl text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer">
              <option>DD/MM/YYYY</option>
              <option>MM/DD/YYYY</option>
              <option>YYYY-MM-DD</option>
            </select>
          </div>
        </div>
      </section>

      {/* Cài đặt thông báo */}
      <section className="bg-white p-10 rounded-[32px] shadow-sm border border-slate-100">
        <SectionHeader 
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>}
          title="Cài đặt thông báo" 
        />
        
        <div className="space-y-6 max-w-4xl">
          <div className="flex items-center justify-between">
            <div className="w-1/2">
              <p className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Nhắc nhở hợp đồng sắp hết hạn</p>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">Gửi thông báo trước khi hợp đồng hết hạn</p>
            </div>
            <div className="flex items-center space-x-4">
              <select className="px-3 py-1.5 bg-slate-50 border-none rounded-lg text-[10px] font-bold text-slate-700 outline-none">
                <option>7 ngày trước</option>
                <option>15 ngày trước</option>
                <option>30 ngày trước</option>
              </select>
              <Toggle checked={true} onChange={() => {}} />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="w-1/2">
              <p className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Thông báo hợp đồng đã quá hạn</p>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">Nhắc nhở hàng ngày các HĐ quá hạn chưa xử lý</p>
            </div>
            <Toggle checked={settings.overdueNotify} onChange={() => setSettings({...settings, overdueNotify: !settings.overdueNotify})} />
          </div>

          <div className="flex items-center justify-between">
            <div className="w-1/2">
              <p className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Nhắc nhở follow-up khách hàng</p>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">Nhắc nhở khi khách hàng chưa phản hồi sau</p>
            </div>
            <div className="flex items-center space-x-4">
              <select className="px-3 py-1.5 bg-slate-50 border-none rounded-lg text-[10px] font-bold text-slate-700 outline-none">
                <option>2 ngày</option>
                <option>5 ngày</option>
              </select>
              <Toggle checked={settings.followUpNotify} onChange={() => setSettings({...settings, followUpNotify: !settings.followUpNotify})} />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="w-1/2">
              <p className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Thông báo trên Desktop</p>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">Hiển thị popup ngay trên màn hình</p>
            </div>
            <Toggle checked={settings.desktopNotify} onChange={() => setSettings({...settings, desktopNotify: !settings.desktopNotify})} />
          </div>
        </div>
      </section>

      {/* Cài đặt Email */}
      <section className="bg-white p-10 rounded-[32px] shadow-sm border border-slate-100">
        <SectionHeader 
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>}
          title="Cài đặt Email" 
        />
        
        <div className="space-y-6 max-w-4xl">
          <div className="flex items-center justify-between">
            <div className="w-1/3">
              <p className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Email gửi đi</p>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">Địa chỉ email hiển thị khi gửi</p>
            </div>
            <input 
              type="email" 
              className="w-1/2 px-4 py-2.5 bg-slate-50 border-none rounded-xl text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-100"
              value={settings.senderEmail}
              onChange={(e) => setSettings({...settings, senderEmail: e.target.value})}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="w-1/3">
              <p className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Tự động gửi email nhắc gia hạn</p>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">Tự động gửi email cho khách hàng</p>
            </div>
            <Toggle checked={settings.autoSendRenewal} onChange={() => setSettings({...settings, autoSendRenewal: !settings.autoSendRenewal})} />
          </div>

          <div className="flex items-center justify-between">
            <div className="w-1/3">
              <p className="text-[11px] font-black text-slate-800 uppercase tracking-widest">Mẫu email gia hạn</p>
              <p className="text-[10px] text-slate-400 font-bold mt-0.5">Tùy chỉnh nội dung email tự động</p>
            </div>
            <button className="px-5 py-2 bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg shadow-blue-100 transition-all hover:bg-blue-700 active:scale-95">Chỉnh sửa mẫu</button>
          </div>
        </div>
      </section>

      {/* Tích hợp */}
      <section className="bg-white p-10 rounded-[32px] shadow-sm border border-slate-100">
        <SectionHeader 
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
          title="Tích hợp" 
        />
        
        <div className="space-y-4 max-w-4xl">
          {[
            { id: 'zalo', name: 'Zalo OA', desc: 'Gửi thông báo qua Zalo', status: 'Chưa kết nối' },
            { id: 'google', name: 'Google Calendar', desc: 'Đồng bộ lịch hẹn', status: 'Chưa kết nối' },
            { id: 'ms', name: 'Microsoft Teams', desc: 'Nhận thông báo qua Teams', status: 'Chưa kết nối' },
          ].map(app => (
            <div key={app.id} className="flex items-center justify-between p-4 rounded-2xl border border-slate-50 bg-slate-50/30">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center">
                  <div className="w-6 h-6 bg-slate-100 rounded"></div>
                </div>
                <div>
                  <p className="text-[11px] font-black text-slate-800 uppercase">{app.name}</p>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">{app.desc}</p>
                </div>
              </div>
              <button className="px-5 py-2 bg-white border border-slate-200 text-slate-700 text-[10px] font-black uppercase tracking-widest rounded-xl shadow-sm transition-all hover:bg-slate-50 active:scale-95">Kết nối</button>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Sticky Action Bar */}
      <div className="fixed bottom-0 left-72 right-0 bg-white/80 backdrop-blur-md border-t border-slate-100 p-6 flex justify-end space-x-4 z-40">
        <button className="px-8 py-3 bg-slate-100 text-slate-500 text-[11px] font-black uppercase tracking-widest rounded-2xl hover:bg-slate-200 transition-all">Hủy</button>
        <button className="px-10 py-3 bg-blue-600 text-white text-[11px] font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95">Lưu thay đổi</button>
      </div>
    </div>
  );
};

export default SettingsPage;
