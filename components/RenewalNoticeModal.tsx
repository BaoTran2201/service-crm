
import React from 'react';
import { Customer } from '../types';

interface RenewalNoticeModalProps {
  customer: Customer;
  onClose: () => void;
}

const RenewalNoticeModal: React.FC<RenewalNoticeModalProps> = ({ customer, onClose }) => {
  // Fix: Aggregating costs from weeklyData as softwareFee, serverFee, etc. do not exist on Customer
  const totalAmount = customer.weeklyData.reduce((acc, w) => acc + w.software + w.server + w.maintenance, 0);
  const formattedAmount = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(totalAmount);
  
  const handlePrint = () => {
    window.print();
  };

  const handleCopyText = () => {
    const text = `
THÔNG BÁO GIA HẠN DỊCH VỤ

Kính gửi: ${customer.name}
KAS TECHNOLOGY xin trân trọng thông báo gói dịch vụ của Quý khách sẽ hết hạn vào ngày ${new Date(customer.expiryDate).toLocaleDateString('vi-VN')}.

Chi tiết gia hạn:
- Tổng giá trị: ${formattedAmount}
- Hình thức: Chuyển khoản ngân hàng

Để tránh gián đoạn dịch vụ, Quý khách vui lòng hoàn tất thanh toán trước ngày hết hạn.
Trân trọng,
KAS TECHNOLOGY - Admin Vân.
    `;
    navigator.clipboard.writeText(text.trim());
    alert('Đã sao chép nội dung thông báo!');
  };

  return (
    <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xl z-[100] flex items-center justify-center p-6 print:p-0">
      <div className="bg-white rounded-[40px] w-full max-w-4xl shadow-2xl flex flex-col h-[90vh] print:h-auto print:rounded-none print:shadow-none animate-slide-up">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center print:hidden">
          <div>
            <h2 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Xem trước Thông báo Gia hạn</h2>
            <p className="text-xs font-medium text-slate-400 mt-1">Giao diện in ấn chuyên nghiệp (Navy Theme)</p>
          </div>
          <button onClick={onClose} className="text-slate-300 hover:text-slate-900 transition-colors text-2xl">✕</button>
        </div>

        <div className="flex-1 overflow-y-auto p-12 print:overflow-visible print:p-0" id="renewal-notice-document">
          <div className="max-w-3xl mx-auto bg-white p-12 border border-slate-100 shadow-sm print:border-none print:shadow-none">
            <div className="flex justify-between items-start mb-12">
              <div>
                <h1 className="text-2xl font-black text-blue-600 tracking-tighter">KAS TECHNOLOGY</h1>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">Solution for Enterprise</p>
                <div className="mt-6 text-[11px] text-slate-500 space-y-1">
                  <p>Địa chỉ: Tòa nhà TechHub, Quận 1, TP. HCM</p>
                  <p>Hotline: 090 123 4567 | Email: contact@kas.tech</p>
                </div>
              </div>
              <div className="text-right">
                <div className="inline-block px-6 py-2 bg-[#0f172a] text-white text-[10px] font-black uppercase tracking-widest rounded-full mb-4">THÔNG BÁO</div>
                <p className="text-[10px] text-slate-400">Số: {Math.floor(Math.random() * 10000)}/KAS-2025</p>
                <p className="text-[10px] text-slate-400">Ngày: {new Date().toLocaleDateString('vi-VN')}</p>
              </div>
            </div>

            <div className="text-center mb-12">
              <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Thông báo Gia hạn Dịch vụ</h2>
              <div className="w-16 h-1 bg-blue-600 mx-auto mt-4 rounded-full"></div>
            </div>

            <div className="mb-10 text-sm leading-relaxed text-slate-700">
              <p className="mb-4"><b>Kính gửi:</b> Ban lãnh đạo <b>{customer.name}</b>,</p>
              <p>Lời đầu tiên, <b>KAS TECHNOLOGY</b> xin chân thành cảm ơn Quý khách đã tin tưởng và sử dụng dịch vụ của chúng tôi trong suốt thời gian qua.</p>
              <p className="mt-4">Bằng văn bản này, chúng tôi trân trọng thông báo về việc gia hạn gói dịch vụ của Quý khách đang sắp đến kỳ hạn kết thúc. Thông tin chi tiết như sau:</p>
            </div>

            <div className="mb-12">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="border border-slate-200 p-4 text-left text-[11px] font-black uppercase text-slate-400">Hạng mục dịch vụ</th>
                    <th className="border border-slate-200 p-4 text-center text-[11px] font-black uppercase text-slate-400">Ngày hết hạn</th>
                    <th className="border border-slate-200 p-4 text-right text-[11px] font-black uppercase text-slate-400">Giá trị gia hạn</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-slate-200 p-4">
                      <p className="font-bold text-slate-900 text-sm">Gói Giải pháp Quản trị CRM / ERP</p>
                      <p className="text-[10px] text-slate-400 mt-1">Dịch vụ duy trì phần mềm, máy chủ & bảo trì hệ thống</p>
                    </td>
                    <td className="border border-slate-200 p-4 text-center text-sm font-bold text-slate-700">
                      {new Date(customer.expiryDate).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="border border-slate-200 p-4 text-right font-black text-slate-900 text-base">
                      {formattedAmount}
                    </td>
                  </tr>
                </tbody>
              </table>
              <div className="mt-4 text-right">
                <p className="text-[10px] text-slate-400 uppercase font-black">Tổng số tiền thanh toán (Gồm VAT):</p>
                <h4 className="text-2xl font-black text-blue-600 mt-1">{formattedAmount}</h4>
              </div>
            </div>

            <div className="bg-slate-50 rounded-3xl p-8 mb-12 border border-slate-100">
              <h5 className="text-[10px] font-black text-slate-900 uppercase tracking-widest mb-4">Thông tin thanh toán</h5>
              <div className="grid grid-cols-2 gap-8 text-[11px] text-slate-600 font-medium">
                <div>
                  <p className="mb-1">Tài khoản thụ hưởng:</p>
                  <p className="text-slate-900 font-bold uppercase">CÔNG TY TNHH KAS TECHNOLOGY</p>
                </div>
                <div>
                  <p className="mb-1">Số tài khoản:</p>
                  <p className="text-slate-900 font-bold text-sm">1903 4567 8901 02</p>
                  <p className="text-[9px]">Techcombank - CN Sài Gòn</p>
                </div>
              </div>
              <p className="mt-6 text-[10px] italic text-slate-400">Nội dung chuyển khoản: GH [Mã khách hàng] - [Tên doanh nghiệp]</p>
            </div>

            <div className="flex justify-between items-start">
              <div className="text-center w-48">
                <p className="text-[11px] font-bold text-slate-400 uppercase mb-16">Đại diện khách hàng</p>
                <div className="h-0.5 w-full bg-slate-100 mb-2"></div>
                <p className="text-[10px] text-slate-300 italic">Ký và đóng dấu</p>
              </div>
              <div className="text-center w-48">
                <p className="text-[11px] font-bold text-slate-900 uppercase mb-16">Đại diện KAS TECHNOLOGY</p>
                <div className="h-0.5 w-full bg-slate-100 mb-2"></div>
                <p className="text-[10px] font-bold text-slate-900 uppercase">Nguyễn Thị Vân</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 border-t border-slate-100 flex space-x-4 print:hidden">
          <button 
            onClick={handlePrint}
            className="flex-1 bg-[#0f172a] text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 flex items-center justify-center"
          >
            Xuất PDF / In
          </button>
          <button 
            onClick={handleCopyText}
            className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 flex items-center justify-center"
          >
            Gửi Zalo / Email
          </button>
          <button 
            onClick={onClose}
            className="px-8 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-slate-200 transition-all"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};

export default RenewalNoticeModal;
