
import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import LeaveStats from './components/LeaveStats';
import AdminPanel from './components/AdminPanel';
import LeaveCalendar from './components/LeaveCalendar';
import ApplyLeaveModal from './components/ApplyLeaveModal';
import { MOCK_EMPLOYEES, MOCK_LEAVE_REQUESTS } from './constants';
import { Employee, LeaveRequest, LeaveStatus, LeaveType, AIInsight } from './types';
import { generateEmployeeInsight } from './geminiService';

const App: React.FC = () => {
  const [currentView, setView] = useState('dashboard');
  const [employees, setEmployees] = useState<Employee[]>(MOCK_EMPLOYEES);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(MOCK_LEAVE_REQUESTS);
  const [aiInsight, setAiInsight] = useState<AIInsight | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);

  const currentUser = employees[0]; // For demo, Sarah (Admin)
  const pendingCount = leaveRequests.filter(r => r.status === LeaveStatus.PENDING).length;

  const handleApproveLeave = useCallback((requestId: string) => {
    const req = leaveRequests.find(r => r.id === requestId);
    if (!req) return;

    setEmployees(prev => prev.map(emp => {
      if (emp.id === req.employeeId) {
        const newBalance = { ...emp.balance };
        if (req.type === LeaveType.CASUAL) newBalance.casual -= req.days;
        if (req.type === LeaveType.SICK) newBalance.sick -= req.days;
        if (req.type === LeaveType.ANNUAL) newBalance.annual -= req.days;
        return { ...emp, balance: newBalance };
      }
      return emp;
    }));

    setLeaveRequests(prev => prev.map(r => 
      r.id === requestId ? { ...r, status: LeaveStatus.APPROVED } : r
    ));
  }, [leaveRequests]);

  const handleRejectLeave = (requestId: string) => {
    setLeaveRequests(prev => prev.map(r => 
      r.id === requestId ? { ...r, status: LeaveStatus.REJECTED } : r
    ));
  };

  const handleUpdateOfficialDocs = (employeeId: string, docType: string, fileName: string) => {
    setEmployees(prev => prev.map(emp => {
      if (emp.id === employeeId) {
        const updatedDocs = { ...(emp.officialDocs || {}) };
        (updatedDocs as any)[docType] = {
          name: fileName,
          status: 'Verified',
          updatedAt: new Date().toLocaleDateString('en-GB')
        };
        return { ...emp, officialDocs: updatedDocs };
      }
      return emp;
    }));
  };

  const handleOnboard = (data: Partial<Employee>, files: any) => {
    const newId = (employees.length + 1).toString();
    const newEmployee: Employee = {
      id: newId,
      name: data.name || 'New Staff',
      email: data.email || '',
      role: data.role || 'Employee',
      designation: data.designation || 'Staff',
      joiningDate: data.joiningDate || new Date().toISOString().split('T')[0],
      contact: data.contact || '',
      avatar: `https://picsum.photos/seed/${newId}/100/100`,
      balance: { casual: 10, sick: 14, annual: 0 } 
    };
    setEmployees(prev => [...prev, newEmployee]);
  };

  const handleApplyLeave = (data: any) => {
    const newRequest: LeaveRequest = {
      id: `r${leaveRequests.length + 1}`,
      employeeId: currentUser.id,
      employeeName: currentUser.name,
      type: data.type,
      subject: data.subject || 'No Subject',
      startDate: data.startDate,
      endDate: data.endDate,
      days: data.days,
      reason: data.reason,
      status: LeaveStatus.PENDING,
      appliedDate: new Date().toISOString().split('T')[0],
      fileName: data.fileName
    };
    setLeaveRequests(prev => [newRequest, ...prev]);
  };

  const fetchAIInsight = async () => {
    setLoadingInsight(true);
    const insight = await generateEmployeeInsight(currentUser, leaveRequests.filter(r => r.employeeId === currentUser.id));
    setAiInsight(insight);
    setLoadingInsight(false);
  };

  useEffect(() => {
    if (currentView === 'profile' && !aiInsight) {
      fetchAIInsight();
    }
  }, [currentView]);

  return (
    <div className="flex min-h-screen bg-[#F1F5F9]">
      <Sidebar currentView={currentView} setView={setView} userRole={currentUser.role} />
      
      <main className="flex-1 ml-64 p-10">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12 animate-in fade-in slide-in-from-top-4 duration-700 px-2">
          <div>
            <div className="flex items-center gap-3 mb-1">
               <span className="w-8 h-1 bg-blue-600 rounded-full"></span>
               <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-600">Leadburg Workspace</span>
            </div>
            <h2 className="text-5xl font-extrabold text-slate-900 tracking-tighter capitalize">
              {currentView.replace('-', ' ')}
            </h2>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center bg-white/60 backdrop-blur-xl p-2 rounded-3xl border border-white shadow-sm mr-2">
                <button 
                  onClick={() => setView('admin-panel')}
                  className="relative w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center border border-gray-100 cursor-pointer hover:bg-slate-50 transition-all group active:scale-90"
                >
                  <svg className="w-6 h-6 text-slate-400 group-hover:text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  {pendingCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-black w-6 h-6 flex items-center justify-center rounded-full border-4 border-white shadow-lg animate-pulse">
                      {pendingCount}
                    </span>
                  )}
                </button>
            </div>
            <button 
              onClick={() => setIsApplyModalOpen(true)}
              className="bg-blue-600 text-white px-10 py-4 rounded-[24px] font-extrabold shadow-2xl shadow-blue-200 hover:scale-[1.05] active:scale-[0.98] transition-all flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" /></svg>
              Apply Leave
            </button>
          </div>
        </header>

        {currentView === 'dashboard' && (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-700">
            <LeaveStats balance={currentUser.balance} />
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-8">
                <div className="bg-white rounded-[40px] p-10 shadow-sm border border-slate-100">
                  <div className="flex justify-between items-center mb-10">
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight">Recent Activity Feed</h3>
                    <button className="text-xs font-black text-blue-600 uppercase tracking-widest hover:underline">View History</button>
                  </div>
                  <div className="space-y-5">
                    {leaveRequests.filter(r => r.employeeId === currentUser.id).slice(0, 5).map(req => (
                      <div key={req.id} className="flex items-center justify-between p-6 bg-slate-50/50 rounded-[30px] border border-transparent hover:border-slate-200 hover:bg-white transition-all group">
                        <div className="flex gap-6 items-center">
                          <div className={`w-3 h-3 rounded-full shadow-[0_0_10px_rgba(0,0,0,0.1)] ${
                            req.status === LeaveStatus.APPROVED ? 'bg-emerald-500 shadow-emerald-200' : 
                            req.status === LeaveStatus.REJECTED ? 'bg-rose-500 shadow-rose-200' : 'bg-amber-500 shadow-amber-200'
                          }`} />
                          <div>
                            <p className="font-extrabold text-slate-800 text-lg">{req.type}</p>
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-tight">{req.startDate} — {req.endDate}</p>
                          </div>
                        </div>
                        <span className={`text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full border ${
                          req.status === LeaveStatus.APPROVED ? 'text-emerald-600 bg-emerald-50 border-emerald-100' : 
                          req.status === LeaveStatus.REJECTED ? 'text-rose-600 bg-rose-50 border-rose-100' : 
                          'text-amber-600 bg-amber-50 border-amber-100'
                        }`}>
                          {req.status}
                        </span>
                      </div>
                    ))}
                    {leaveRequests.length === 0 && <p className="text-center py-10 text-slate-400 italic">No activity yet.</p>}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 space-y-8">
                <div className="bg-slate-900 rounded-[40px] p-10 shadow-2xl text-white relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600 rounded-bl-full opacity-10 group-hover:scale-125 transition-transform" />
                  <h3 className="text-xl font-black mb-8 relative z-10 tracking-tight">Leadburg Protocols</h3>
                  <ul className="space-y-5 relative z-10">
                    {[
                      { t: 'Annual Reset', d: 'Fixed at June 30th' },
                      { t: 'Accrual Rate', d: '1.5 days / monthly' },
                      { t: 'Notice Period', d: 'Minimum 48h prior' }
                    ].map((item, i) => (
                      <li key={i} className="flex items-center gap-4 group/item">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 group-hover/item:scale-150 transition-all" />
                        <div>
                          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{item.t}</p>
                          <p className="text-sm font-bold text-slate-200">{item.d}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-10 pt-8 border-t border-white/10">
                    <p className="text-[10px] italic text-slate-400">Strict compliance with LBE HR Policy 2026</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentView === 'calendar' && (
          <div className="animate-in fade-in slide-in-from-bottom-6 duration-700">
            <div className="bg-white rounded-[40px] p-4 shadow-sm border border-slate-100 overflow-hidden">
                <LeaveCalendar requests={leaveRequests} isAdmin={currentUser.role === 'Admin'} />
            </div>
          </div>
        )}

        {currentView === 'profile' && (
          <div className="max-w-5xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="bg-white p-12 rounded-[50px] shadow-sm border border-slate-100 flex flex-col md:flex-row gap-12 items-center relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-bl-full -mr-12 -mt-12 transition-all group-hover:scale-110" />
              <div className="relative">
                <img src={currentUser.avatar} className="w-48 h-48 rounded-[40px] object-cover shadow-2xl border-8 border-white group-hover:rotate-3 transition-transform" alt="" />
                <div className="absolute -bottom-4 -right-4 bg-emerald-500 w-10 h-10 rounded-full border-4 border-white shadow-xl animate-pulse"></div>
              </div>
              <div className="flex-1 space-y-8 relative">
                <div>
                  <h1 className="text-5xl font-black text-slate-900 tracking-tighter">{currentUser.name}</h1>
                  <p className="text-xl text-blue-600 font-extrabold mt-1 tracking-tight">{currentUser.designation}</p>
                </div>
                <div className="grid grid-cols-2 gap-y-6 gap-x-12 border-t border-slate-100 pt-8">
                  <div>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Official Communications</p>
                    <p className="text-base font-bold text-slate-700">{currentUser.email}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Secure Contact</p>
                    <p className="text-base font-bold text-slate-700">{currentUser.contact}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Onboarding Date</p>
                    <p className="text-base font-bold text-slate-700">{currentUser.joiningDate}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Digital Identity</p>
                    <p className="text-base font-bold text-slate-700">LB-{currentUser.id.padStart(4, '0')}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* NEW: Official Records Vault View */}
            <div className="bg-white p-12 rounded-[50px] shadow-sm border border-slate-100 space-y-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center text-xl">📁</div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900">Official Document Records</h3>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Only Leadburg HQ can modify these records</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { key: 'offerLetter', label: 'Offer Letter', icon: '📄' },
                  { key: 'bank', label: 'Bank Details', icon: '🏦' },
                  { key: 'commission', label: 'Commission File', icon: '💰' },
                  { key: 'i20', label: 'I20 Document', icon: '🎓' }
                ].map((doc) => {
                  const record = (currentUser.officialDocs as any)?.[doc.key];
                  return (
                    <div key={doc.key} className="flex items-center justify-between p-6 bg-slate-50 rounded-[30px] border border-slate-100 group">
                      <div className="flex items-center gap-5">
                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-xl shadow-sm">
                          {doc.icon}
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-800">{doc.label}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">
                            {record ? record.name : 'Not Provisioned'}
                          </p>
                        </div>
                      </div>
                      {record ? (
                        <div className="flex flex-col items-end gap-1">
                          <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100 uppercase tracking-widest">
                            Verified
                          </span>
                          <p className="text-[8px] text-slate-400 font-bold">Ref: {record.updatedAt}</p>
                        </div>
                      ) : (
                        <span className="text-[9px] font-black text-slate-400 bg-white px-3 py-1.5 rounded-full border border-slate-100 uppercase tracking-widest">
                          Awaiting HQ
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-slate-900 rounded-[50px] p-12 shadow-2xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-blue-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-10">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-blue-500/40">
                      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-white tracking-tight">Neural Performance Insights</h3>
                      <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">AI Core v3.0 Analysis</p>
                    </div>
                  </div>
                  {!aiInsight && !loadingInsight && (
                    <button 
                      onClick={fetchAIInsight}
                      className="bg-white text-slate-900 px-8 py-3 rounded-2xl font-black text-sm shadow-xl hover:scale-105 active:scale-95 transition-all"
                    >
                      Sync Brain
                    </button>
                  )}
                </div>

                {loadingInsight ? (
                  <div className="flex flex-col items-center gap-6 py-12">
                    <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin shadow-2xl shadow-blue-500/40"></div>
                    <p className="text-sm font-black text-slate-500 uppercase tracking-widest animate-pulse">Mapping neural patterns...</p>
                  </div>
                ) : aiInsight ? (
                  <div className="space-y-10">
                    <div className="bg-white/5 backdrop-blur-md p-8 rounded-[35px] border border-white/10">
                      <p className="text-slate-300 text-lg leading-relaxed font-bold italic">
                        "{aiInsight.summary}"
                      </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="bg-white/5 p-8 rounded-[35px] border border-white/10">
                        <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] mb-4">Core Behavioral Clusters</p>
                        <ul className="space-y-3">
                          {aiInsight.patterns.map((p, i) => (
                            <li key={i} className="text-sm font-bold text-slate-200 flex items-center gap-3">
                              <span className="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.5)]"></span> {p}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="bg-white/5 p-8 rounded-[35px] border border-white/10 flex flex-col justify-center items-center text-center">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Burnout / Attrition Risk</p>
                        <div className={`px-10 py-4 rounded-3xl text-xl font-black shadow-2xl ${
                          aiInsight.riskLevel === 'Low' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' :
                          aiInsight.riskLevel === 'Medium' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/20' : 
                          'bg-rose-500/20 text-rose-400 border border-rose-500/20'
                        }`}>
                          {aiInsight.riskLevel} Level
                        </div>
                        <p className="mt-4 text-[10px] text-slate-600 font-bold italic">Next evaluation scheduled for next quarter.</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-20 bg-white/5 rounded-[40px] border border-white/5">
                     <p className="text-slate-500 font-black uppercase tracking-widest text-xs">Awaiting neural sync initialization.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {currentView === 'admin-panel' && (
          <AdminPanel 
            employees={employees} 
            leaveRequests={leaveRequests} 
            onApprove={handleApproveLeave} 
            onReject={handleRejectLeave} 
            onOnboard={handleOnboard}
            onUpdateDoc={handleUpdateOfficialDocs}
          />
        )}

        <ApplyLeaveModal 
          isOpen={isApplyModalOpen}
          onClose={() => setIsApplyModalOpen(false)}
          onSubmit={handleApplyLeave}
          user={currentUser}
        />
      </main>
    </div>
  );
};

export default App;
