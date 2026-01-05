
export enum ServiceStatus {
  NOT_NOTIFIED = 'Chưa thông báo',
  NOTIFIED = 'Đã gửi thông báo',
  AWAITING_PAYMENT = 'Chờ thanh toán',
  PAID = 'Đã thanh toán',
  CLOSED = 'Đóng cửa',
  NO_RENEWAL = 'Không gia hạn',
}

export enum TaskStatus {
  PENDING = 'Chờ xử lý',
  IN_PROGRESS = 'Đang làm',
  COMPLETED = 'Hoàn thành',
  OVERDUE = 'Quá hạn',
}

export interface SystemUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'Quản trị hệ thống' | 'Kế toán' | 'CSKH' | 'Kỹ thuật' | 'Giám đốc';
  branch: string;
  status: 'Online' | 'Offline' | 'Busy';
  avatar?: string;
}

export interface Task {
  id: string;
  userId: string;
  userName: string;
  title: string;
  description: string;
  deadline: string;
  priority: 'High' | 'Medium' | 'Low';
  status: TaskStatus;
  createdAt: string;
}

export interface WeeklyData {
  software: number;
  server: number;
  maintenance: number;
}

export interface Customer {
  id: string;
  contractId: string;
  stt: number;
  name: string;
  email: string;
  phone: string;
  contactNotes: string;
  expiryDate: string;
  weeklyData: WeeklyData[]; 
  owner: string;
  status: ServiceStatus;
  contractType: string;
  isVIP?: boolean;
  priority?: string;
}

export interface AppState {
  customers: Customer[];
  systemUsers: SystemUser[]; // Danh sách nhân sự nội bộ
  tasks: Task[];
  isFormOpen: boolean;
  selectedCustomer: Customer | null;
  activeTab: 'database' | 'reports' | 'calendar' | 'overview' | 'users' | 'settings';
}
