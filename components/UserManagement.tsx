
import React, { useState } from 'react';
import { Task, TaskStatus, SystemUser } from '../types';

interface UserManagementProps {
  users: SystemUser[];
  tasks: Task[];
  onAddTask: (task: Task) => void;
  onUpdateTask: (taskId: string, status: TaskStatus) => void;
}

const ROLE_SPECIFIC_TEMPLATES: Record<string, string[]> = {
  'CSKH': ['Gửi email nhắc gia hạn', 'Gọi điện tư vấn khách VIP', 'Soạn dự thảo hợp đồng', 'Xử lý khiếu nại khách hàng'],
  'Kế toán': ['Kiểm tra thanh toán HĐ', 'Xuất hóa đơn điện tử', 'Đối soát công nợ tuần', 'Báo cáo doanh thu tháng'],
  'Kỹ thuật': ['Backup dữ liệu server', 'Kiểm tra tài nguyên VPS', 'Cấp quyền tài khoản mới', 'Xử lý ticket kỹ thuật'],
  'Quản trị hệ thống': ['Cấu hình phân quyền', 'Kiểm tra bảo mật hệ thống', 'Quản trị database', 'Nâng cấp phiên bản'],
  'Giám đốc': ['Phê duyệt báo cáo quý', 'Họp chiến lược khách hàng', 'Kiểm tra hiệu suất nhân viên'],
  'Default': ['Liên hệ công việc', 'Họp nội bộ', 'Xử lý yêu cầu khẩn']
};

const UserManagement: React.FC<UserManagementProps> = ({ users, tasks, onAddTask, onUpdateTask }) => {
  const [selectedUserForTask, setSelectedUserForTask] = useState<SystemUser | null>(null);
  const [taskForm, setTaskForm] = useState({ title: '', desc: '', deadline: '', priority: 'Medium' as any });

  const stats = [
    { label: 'Nhân sự hệ thống', value: users.length, icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z', color: 'blue' },
    { label: 'Việc đang thực hiện', value: tasks.filter(t => t.status !== TaskStatus.COMPLETED).length, icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', color: 'orange' },
    { label: 'Hoàn thành hôm nay', value: tasks.filter(t => t.status === TaskStatus.COMPLETED).length, icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z', color: 'emerald' },
    { label: 'Trạng thái Online', value: users.filter(u => u.status === 'Online').length, icon: 'M5.636 18.364a9 9 0 010-12.728m12.728 0a9 9 0 010 12.728m-9.9-2.828a5 5 0 117.07 0M12 11a1 1 0 100-2 1 1 0 000 2z', color: 'indigo' },
  ];

  const handleCreateTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForTask) return;
    
    const newTask: Task = {
      id: `T${Date.now()}`,
      userId: selectedUserForTask.id,
      userName: selectedUserForTask.name,
      title: taskForm.title,
      description: taskForm.desc,
      deadline: taskForm.deadline || new Date().toISOString().split('T')[0],
      priority: taskForm.priority,
      status: TaskStatus.PENDING,
      createdAt: new Date().toISOString().split('T')[0]
    };

    onAddTask(newTask);
    setSelectedUserForTask(null);
    setTaskForm({ title: '', desc: '', deadline: '', priority: 'Medium' });
  };

  const getActiveTasksCount = (userId: string) => tasks.filter(t => t.userId === userId && t.status !== TaskStatus.COMPLETED).length;

  return (
    <div className="space-y-8 animate-slide-up pb-10">
      <div className="flex flex-col">
        <h2 className="text-xl font-black text-slate-800 tracking-tight uppercase">Danh sách Nhân sự & Điều hành</h2>
        <p className="text-slate-400 text-xs mt-1 font-bold">Quản trị viên quản lý danh sách nhân sự nội bộ và điều phối công việc</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center space-x-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-${stat.color}-50 text-${stat.color}-500 shadow-sm shadow-${stat.color}-100`}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={stat.icon} /></svg>
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-2xl font-black text-slate-800">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/20">
          <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center">
             <span className="w-2 h-6 bg-blue-600 rounded-full mr-3"></span>
             Nhân sự trực thuộc hệ thống
          </h3>
          <button className="bg-slate-900 text-white px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-lg shadow-slate-200">+ Thêm nhân sự</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-100">
                <th className="px-8 py-5">Nhân viên</th>
                <th className="px-8 py-5">Chức danh / Vai trò</th>
                <th className="px-8 py-5">Thông tin liên hệ</th>
                <th className="px-8 py-5 text-center">Nhiệm vụ active</th>
                <th className="px-8 py-5 text-center">Trạng thái</th>
                <th className="px-8 py-5 text-center">Hành động</th>
              </tr>
            </thead>
            <tbody className="text-xs font-bold">
              {users.map((u) => (
                <tr key={u.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-all group">
                  <td className="px-8 py-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-sm shadow-sm uppercase">
                        {u.name.split(' ').pop()?.charAt(0)}
                      </div>
                      <div>
                        <p className="text-slate-800 text-sm">{u.name}</p>
                        <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">{u.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-tighter 
                      ${u.role === 'Quản trị hệ thống' ? 'bg-purple-100 text-purple-600' : 
                        u.role === 'Kế toán' ? 'bg-orange-100 text-orange-600' : 
                        u.role === 'Kỹ thuật' ? 'bg-indigo-100 text-indigo-600' : 
                        u.role === 'Giám đốc' ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-slate-600 text-[11px]">{u.email}</p>
                    <p className="text-slate-400 text-[10px] font-medium mt-0.5">{u.phone}</p>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <span className={`text-sm ${getActiveTasksCount(u.id) > 2 ? 'text-rose-500' : 'text-slate-800'}`}>
                      {getActiveTasksCount(u.id)}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <div className="flex items-center justify-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${u.status === 'Online' ? 'bg-emerald-500 animate-pulse' : u.status === 'Busy' ? 'bg-orange-500' : 'bg-slate-300'}`}></div>
                      <span className="text-[10px] font-black text-slate-500 uppercase">{u.status}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <button 
                      onClick={() => setSelectedUserForTask(u)}
                      className="bg-slate-900 text-white px-5 py-2.5 rounded-2xl text-[9px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-md"
                    >
                      Giao nhiệm vụ
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-[32px] shadow-sm border border-slate-100 p-8">
        <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-8 flex items-center">
          <span className="w-1.5 h-6 bg-blue-600 rounded-full mr-3 shadow-sm shadow-blue-100"></span>
          Theo dõi tiến độ nhiệm vụ toàn hệ thống
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tasks.map(task => (
            <div key={task.id} className="p-6 rounded-[32px] border border-slate-50 bg-slate-50/30 hover:border-blue-200 transition-all flex flex-col justify-between group">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest ${task.priority === 'High' ? 'bg-rose-100 text-rose-600' : 'bg-blue-100 text-blue-600'}`}>
                    {task.priority} Priority
                  </span>
                  <select 
                    value={task.status}
                    onChange={(e) => onUpdateTask(task.id, e.target.value as TaskStatus)}
                    className="text-[9px] font-black bg-white border border-slate-100 rounded-lg px-2 py-1 outline-none shadow-sm cursor-pointer"
                  >
                    {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <h4 className="text-xs font-black text-slate-800 leading-tight mb-2 uppercase group-hover:text-blue-600 transition-colors">{task.title}</h4>
                <p className="text-[10px] text-slate-500 line-clamp-2 font-bold">{task.description}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 rounded-lg bg-slate-800 text-white flex items-center justify-center text-[8px] font-black">
                    {task.userName.charAt(0)}
                  </div>
                  <span className="text-[10px] font-black text-slate-700">{task.userName}</span>
                </div>
                <span className="text-[9px] font-black text-rose-500 uppercase tracking-widest">{new Date(task.deadline).toLocaleDateString('vi-VN')}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedUserForTask && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm px-4">
          <div className="bg-white rounded-[40px] shadow-2xl border border-slate-100 w-full max-w-lg p-10 animate-slide-up relative">
            <button onClick={() => setSelectedUserForTask(null)} className="absolute top-8 right-8 text-slate-300 hover:text-slate-800 text-2xl transition-all">✕</button>
            <div className="mb-8 text-center">
              <span className="text-[9px] font-black bg-blue-50 text-blue-600 px-4 py-1.5 rounded-full uppercase tracking-widest">Phân bổ điều hành nhân sự</span>
              <h4 className="text-2xl font-black text-slate-900 mt-4">{selectedUserForTask.name}</h4>
              <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-1">Chuyên môn: <span className="text-blue-600">{selectedUserForTask.role}</span></p>
            </div>

            <form onSubmit={handleCreateTaskSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nhiệm vụ theo chức năng</label>
                <input 
                  required 
                  placeholder="Nhập tiêu đề công việc..." 
                  className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-100 transition-all shadow-inner"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({...taskForm, title: e.target.value})}
                />
                <div className="flex flex-wrap gap-2 mt-4">
                  {(ROLE_SPECIFIC_TEMPLATES[selectedUserForTask.role] || ROLE_SPECIFIC_TEMPLATES['Default']).map(tpl => (
                    <button 
                      key={tpl}
                      type="button"
                      onClick={() => setTaskForm({...taskForm, title: tpl})}
                      className="text-[9px] font-black bg-white text-slate-500 px-3 py-2 rounded-xl border border-slate-100 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all shadow-sm"
                    >
                      {tpl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Hạn hoàn thành</label>
                  <input 
                    type="date" 
                    required 
                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold text-slate-700 outline-none shadow-inner"
                    value={taskForm.deadline}
                    onChange={(e) => setTaskForm({...taskForm, deadline: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mức độ ưu tiên</label>
                  <select 
                    className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold text-slate-700 outline-none shadow-inner cursor-pointer"
                    value={taskForm.priority}
                    onChange={(e) => setTaskForm({...taskForm, priority: e.target.value as any})}
                  >
                    <option value="High">Cao (Khẩn cấp)</option>
                    <option value="Medium">Trung bình</option>
                    <option value="Low">Thấp</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ghi chú & Chỉ dẫn</label>
                <textarea 
                  className="w-full px-5 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold text-slate-700 outline-none h-24 resize-none shadow-inner"
                  placeholder="Mô tả chi tiết nội dung công việc..."
                  value={taskForm.desc}
                  onChange={(e) => setTaskForm({...taskForm, desc: e.target.value})}
                />
              </div>

              <button type="submit" className="w-full py-5 bg-blue-600 text-white text-[11px] font-black uppercase tracking-widest rounded-3xl shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all transform active:scale-95">Xác nhận điều phối nhiệm vụ</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
