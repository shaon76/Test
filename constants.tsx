
import { Employee, LeaveType, LeaveStatus, LeaveRequest } from './types';

export const MOCK_EMPLOYEES: Employee[] = [
  {
    id: '1',
    name: 'Sarah Jenkins',
    email: 'sarah.j@leadburg.edu',
    role: 'Admin',
    designation: 'Operations Head',
    joiningDate: '15/01/2023',
    contact: '+1 234 567 890',
    avatar: 'https://picsum.photos/seed/sarah/100/100',
    balance: { casual: 8, sick: 12, annual: 5.5 },
    officialDocs: {
      offerLetter: { name: 'Sarah_Offer_LBE.pdf', status: 'Verified', updatedAt: '15/01/2023' },
      bank: { name: 'Chase_Account_Ending_44.pdf', status: 'Verified', updatedAt: '16/01/2023' },
      commission: { name: 'Commission_Structure_2024.pdf', status: 'Verified', updatedAt: '01/01/2024' }
    }
  },
  {
    id: '2',
    name: 'Marcus Chen',
    email: 'marcus.c@leadburg.edu',
    role: 'Employee',
    designation: 'Senior Consultant',
    joiningDate: '20/06/2023',
    contact: '+1 234 567 891',
    avatar: 'https://picsum.photos/seed/marcus/100/100',
    balance: { casual: 10, sick: 14, annual: 9.0 },
    officialDocs: {
      offerLetter: { name: 'Marcus_Offer_LBE.pdf', status: 'Verified', updatedAt: '20/06/2023' },
      i20: { name: 'Marcus_I20_Record.pdf', status: 'Verified', updatedAt: '20/06/2023' }
    }
  }
];

export const MOCK_LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: 'r1',
    employeeId: '2',
    employeeName: 'Marcus Chen',
    type: LeaveType.CASUAL,
    startDate: '10/05/2024',
    endDate: '12/05/2024',
    days: 2,
    reason: 'Family event',
    status: LeaveStatus.PENDING,
    appliedDate: '01/05/2024'
  }
];

export const STATIC_LEAVES = [
  { type: 'Maternity Leave', duration: '3 Months' },
  { type: 'Paternity Leave', duration: '7 Days' },
  { type: 'Marriage Leave', duration: '7 Days' },
  { type: 'Emergency/Family Accident', duration: '7 Days' }
];
