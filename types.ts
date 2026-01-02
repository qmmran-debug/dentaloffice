
export type Role = 'ADMIN' | 'STAFF';

export type ModuleType = 'LEAVE' | 'INSURANCE' | 'REPAIR' | 'MANUAL' | 'DOCUMENT' | 'DESK' | 'LINKS' | 'MENU' | 'BULLETIN';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  password?: string;
  totalLeave: number;
  usedLeave: number;
  leavePeriodStart?: string;
  leavePeriodEnd?: string;
  joinedDate?: string;
  isRegistered: boolean;
  permissions: {
    [key in ModuleType]?: boolean;
  };
}

export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface LeaveRequest {
  id: string;
  userId: string;
  userName: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface BackupEntry {
  id: string;
  timestamp: string;
  data: string; // JSON string of all state
  size: number;
}

export interface AppState {
  users: User[];
  leaveRequests: LeaveRequest[];
  notifications: Notification[];
  currentUser: User | null;
}
