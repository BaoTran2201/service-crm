
import React, { useState, useEffect } from 'react';
import { Customer, ServiceStatus, WeeklyData } from '../types';

interface CustomerFormProps {
  customer: Customer | null;
  onSave: (customer: Customer) => void;
  onCancel: () => void;
}

const CONTRACT_TYPES = [
  'Cho thuê phần mềm theo năm',
  'Dịch vụ bảo trì, hỗ trợ theo năm',
  'Cho thuê máy chủ theo năm',
  'Cung cấp phần mềm'
];

const CustomerForm: React.FC<CustomerFormProps> = ({ customer, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Omit<Customer, 'id' | 'stt'>>({
    contractId: '',
    name: '',
    contactNotes: '',
    expiryDate: '',
    owner: '',
    contractType: CONTRACT_TYPES[0],
    status: ServiceStatus.NOT_NOTIFIED,
    isVIP: false,
    priority: '',
    weeklyData: Array(4).fill(null).map(() => ({ software: 0, server: 0, maintenance: 0 })),
  });

  useEffect(() => {
    if (customer) {
      setFormData({
        contractId: customer.contractId || '',
        name: customer.name,
        contactNotes: customer.contactNotes,
        expiryDate: customer.expiryDate,
        owner: customer.owner,
        contractType: customer.contractType || CONTRACT_TYPES[0],
        status: customer.status,
        isVIP: customer.isVIP || false,
        priority: customer.priority || '',
        weeklyData: customer.weeklyData.map(w => ({ ...w })),
      });
    }
  }, [customer]);

  const updateWeek = (weekIdx: number, field: keyof WeeklyData, value: string) => {
    const newVal = parseInt(value) || 0;
    const newWeekly = [...formData.weeklyData];
    newWeekly[weekIdx] = { ...newWeekly[weekIdx], [field]: newVal };
    setFormData({ ...formData, weeklyData: newWeekly });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...formData,
      id: customer?.id || Math.random().toString(36).substr(2, 9),
      stt: customer?.stt || 0,
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-[32px] shadow-2xl max-w-4xl w-full max-h-[95vh] overflow-y-auto border border-slate-100">
        <div className="px-10 py-6 border-b border-slate-50 flex justify-between items-center sticky top-0 bg-white z-10">
          <div>
            <h2 className="text-xl font-bold text-slate-800 tracking-tight">
              {customer ? 'Cập nhật đối tác' : 'Thêm mới đối tác'}
            </h2>
            <p className="text-xs text-slate-400 mt-1 font-medium uppercase tracking-widest">Hồ sơ quản lý hợp đồng</p>
          </div>
          <button onClick={onCancel} className="text-slate-300 hover:text-slate-800 text-2xl transition-colors">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-10 space-y-10">
          <div className="grid grid-cols-2 gap-10">
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Mã hợp đồng</label>
                  <input required placeholder="HD001..." className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 font-bold text-sm focus:ring-2 focus:ring-blue-500/10 outline-none" value={formData.contractId} onChange={(e) => setFormData({ ...formData, contractId: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Nhãn định danh</label>
                  <div className="flex items-center space-x-2 h-[46px]">
                    <button 
                      type="button"
                      onClick={() => setFormData({...formData, isVIP: !formData.isVIP})}
                      className={`px-3 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${formData.isVIP ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'}`}
                    >
                      VIP
                    </button>
                    <input placeholder="VD: Enterprise..." className="flex-1 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 font-bold text-sm focus:ring-2 focus:ring-blue-500/10 outline-none" value={formData.priority} onChange={(e) => setFormData({ ...formData, priority: e.target.value })} />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Tên khách hàng / Doanh nghiệp</label>
                <input required className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 font-bold text-sm focus:ring-2 focus:ring-blue-500/10 outline-none" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Người phụ trách</label>
                  <input required className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 font-bold text-sm text-blue-600 focus:ring-2 focus:ring-blue-500/10 outline-none" value={formData.owner} onChange={(e) => setFormData({ ...formData, owner: e.target.value })} />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Loại dịch vụ</label>
                  <select 
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 font-bold text-sm focus:ring-2 focus:ring-blue-500/10 outline-none cursor-pointer" 
                    value={formData.contractType} 
                    onChange={(e) => setFormData({ ...formData, contractType: e.target.value })}
                  >
                    {CONTRACT_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Thời hạn & Trạng thái</label>
                <div className="grid grid-cols-2 gap-4">
                  <input type="date" required className="px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold focus:ring-2 focus:ring-blue-500/10 outline-none" value={formData.expiryDate} onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })} />
                  <select className="px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold focus:ring-2 focus:ring-blue-500/10 outline-none" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value as ServiceStatus })}>
                    {Object.values(ServiceStatus).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col h-full">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Ghi chú chi tiết & Lịch sử liên hệ</label>
              <textarea className="flex-1 w-full px-5 py-4 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-medium resize-none focus:ring-2 focus:ring-blue-500/10 outline-none leading-relaxed" value={formData.contactNotes} onChange={(e) => setFormData({ ...formData, contactNotes: e.target.value })} />
            </div>
          </div>

          <div className="bg-slate-50/50 rounded-3xl p-8 border border-slate-100 overflow-x-auto">
            <h3 className="text-[12px] font-bold text-slate-800 uppercase tracking-widest mb-6 flex items-center">
              <span className="w-1.5 h-6 bg-blue-600 rounded-full mr-3 shadow-sm shadow-blue-100"></span>
              Kế hoạch tài chính 4 tuần (Phần mềm, Máy chủ, Bảo trì)
            </h3>
            
            <table className="w-full text-xs">
              <thead>
                <tr className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <th className="pb-4 text-left">Hạng mục</th>
                  <th className="pb-4 px-3 text-center">Tuần 1</th>
                  <th className="pb-4 px-3 text-center">Tuần 2</th>
                  <th className="pb-4 px-3 text-center">Tuần 3</th>
                  <th className="pb-4 px-3 text-center">Tuần 4</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(['software', 'server', 'maintenance'] as const).map(field => (
                  <tr key={field}>
                    <td className="py-4 font-bold text-slate-500 uppercase text-[10px] tracking-wide">
                      {field === 'software' ? 'Phần mềm' : field === 'server' ? 'Máy chủ' : 'Bảo trì'}
                    </td>
                    {[0,1,2,3].map(weekIdx => (
                      <td key={weekIdx} className="p-2">
                        <input
                          type="number"
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/5 outline-none font-bold text-slate-700 text-center"
                          value={formData.weeklyData[weekIdx][field]}
                          onChange={(e) => updateWeek(weekIdx, field, e.target.value)}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end space-x-4 pt-6">
            <button type="button" onClick={onCancel} className="px-8 py-3.5 rounded-2xl text-sm font-bold text-slate-400 hover:bg-slate-50 transition-all">Huỷ thao tác</button>
            <button type="submit" className="px-12 py-3.5 rounded-2xl text-sm font-bold bg-blue-600 text-white shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all transform active:scale-95">Lưu thông tin</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomerForm;
