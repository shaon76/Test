
export enum LeaveType {
  CASUAL = 'Casual Leave',
  SICK = 'Sick Leave',
  ANNUAL = 'Annual Leave',
  MATERNITY = 'Maternity Leave',
  PATERNITY = 'Paternity Leave',
  MARRIAGE = 'Marriage Leave',
  EMERGENCY = 'Emergency Leave'
}

export enum LeaveStatus {
  PENDING = 'Pending',
  APPROVED = 'Approved',
  REJECTED = 'Rejected'
}

export interface LeaveBalance {
  casual: number; // Max 10
  sick: number;   // Max 14
  annual: number; // Max 18, accrued monthly
}

export interface OfficialDoc {
  name: string;
  status: 'Verified' | 'Pending' | 'Missing';
  updatedAt: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Manager' | 'Employee';
  designation: string;
  joiningDate: string;
  contact: string;
  avatar: string;
  balance: LeaveBalance;
  officialDocs?: {
    commission?: OfficialDoc;
    bank?: OfficialDoc;
    offerLetter?: OfficialDoc;
    i20?: OfficialDoc;
  };
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  type: LeaveType;
  subject?: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  appliedDate: string;
  fileName?: string | null;
}

export interface AIInsight {
  summary: string;
  patterns: string[];
  riskLevel: 'Low' | 'Medium' | 'High';
}
