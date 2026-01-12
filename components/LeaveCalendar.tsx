
import React, { useState } from 'react';
import { LeaveRequest, LeaveStatus } from '../types';

interface LeaveCalendarProps {
  requests: LeaveRequest[];
  isAdmin: boolean;
}

const LeaveCalendar: React.FC<LeaveCalendarProps> = ({ requests, isAdmin }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'personal' | 'team'>(isAdmin ? 'team' : 'personal');

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const monthName = currentDate.toLocaleString('default', { month: 'long' });
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const filteredRequests = requests.filter(req => {
    const start = new Date(req.startDate.split('/').reverse().join('-'));
    return start.getMonth() === month && start.getFullYear() === year;
  });

  const calendarDays = [];
  const totalDays = daysInMonth(year, month);
  const startOffset = firstDayOfMonth(year, month);

  // Fill empty slots for start of month
  for (let i = 0; i < startOffset; i++) {
    calendarDays.push(null);
  }

  // Fill actual days
  for (let i = 1; i <= totalDays; i++) {
    calendarDays.push(i);
  }

  const getStatusColor = (status: LeaveStatus) => {
    switch (status) {
      case LeaveStatus.APPROVED: return 'bg-blue-600';
      case LeaveStatus.PENDING: return 'bg-amber-500';
      case LeaveStatus.REJECTED: return 'bg-rose-500';
      default: return 'bg-gray-400';
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <h3 className="text-xl font-bold text-slate-900">{monthName} {year}</h3>
          <div className="flex bg-gray-100 p-1 rounded-xl">
            <button onClick={prevMonth} className="p-1.5 hover:bg-white rounded-lg transition-all">
              <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
            </button>
            <button onClick={nextMonth} className="p-1.5 hover:bg-white rounded-lg transition-all">
              <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>

        {isAdmin && (
          <div className="flex bg-gray-100 p-1 rounded-xl">
            <button 
              onClick={() => setViewMode('personal')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'personal' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
            >
              My Leaves
            </button>
            <button 
              onClick={() => setViewMode('team')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'team' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
            >
              Team View
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-7 border-b border-gray-100">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="py-3 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-gray-50/50">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 auto-rows-[100px] sm:auto-rows-[120px]">
        {calendarDays.map((day, idx) => {
          if (day === null) return <div key={`empty-${idx}`} className="border-r border-b border-gray-50 bg-gray-50/20" />;
          
          const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const currentDay = new Date(dateStr);
          
          const dayRequests = filteredRequests.filter(req => {
            const start = new Date(req.startDate.split('/').reverse().join('-'));
            const end = new Date(req.endDate.split('/').reverse().join('-'));
            return currentDay >= start && currentDay <= end;
          });

          const isToday = new Date().toDateString() === currentDay.toDateString();

          return (
            <div key={day} className="border-r border-b border-gray-100 p-2 relative group hover:bg-blue-50/20 transition-colors overflow-hidden">
              <span className={`text-xs font-bold ${isToday ? 'bg-blue-600 text-white w-6 h-6 flex items-center justify-center rounded-full shadow-lg shadow-blue-200' : 'text-slate-400'}`}>
                {day}
              </span>
              
              <div className="mt-2 space-y-1 overflow-y-auto max-h-[70px] no-scrollbar">
                {dayRequests.map(req => (
                  <div 
                    key={req.id} 
                    className={`${getStatusColor(req.status)} text-[9px] text-white px-2 py-1 rounded-md truncate font-black flex items-center gap-1.5 shadow-sm`}
                    title={`${req.employeeName}: ${req.type}`}
                  >
                    <span className="w-1 h-1 bg-white/40 rounded-full flex-shrink-0"></span>
                    <span className="truncate">
                      {viewMode === 'team' ? req.employeeName.split(' ')[0] : req.type.split(' ')[0]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-4 bg-gray-50 flex flex-wrap gap-6 justify-center border-t border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-600 shadow-sm"></div>
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Approved</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-amber-500 shadow-sm"></div>
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Pending</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-rose-500 shadow-sm"></div>
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Rejected</span>
        </div>
      </div>
    </div>
  );
};

export default LeaveCalendar;
