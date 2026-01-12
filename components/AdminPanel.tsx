
import React, { useState } from 'react';
import { Employee, LeaveStatus } from '../types';
import { STATIC_LEAVES } from '../constants';

interface AdminPanelProps {
  employees: Employee[];
  leaveRequests: any[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onOnboard: (employee: Partial<Employee>, files: any) => void;
  onUpdateDoc?: (employeeId: string, docType: string, fileName: string) => void;
}

const formatDate = (date: Date) => {
  const d = date.getDate().toString().padStart(2, '0');
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
};

const AdminPanel: React.FC<AdminPanelProps> = ({ employees, leaveRequests, onApprove, onReject, onOnboard, onUpdateDoc }) => {
  const [activeTab, setActiveTab] = useState<'approvals' | 'lifecycle' | 'onboarding' | 'static'>('lifecycle');
  const [selectedEmp, setSelectedEmp] = useState<Employee>(employees[0]);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const LOGO_URL = "https://images.squarespace-cdn.com/content/v1/6797a7a584347743d56b025f/46110f08-0138-4e89-a5c2-90101899e31d/LB+Edu.png";
  
  // Document States
  const [modalType, setModalType] = useState<string | null>(null);
  const [docData, setDocData] = useState({
    title: '',
    memoType: '',
    effectiveDate: formatDate(new Date()),
    customField1: '', 
    customField2: '', 
    reason: '',
  });

  const [showDocUploader, setShowDocUploader] = useState(false);

  const openDocumentModal = (type: string) => {
    setModalType(type);
    let initialData = { 
      title: '',
      memoType: '',
      effectiveDate: formatDate(new Date()),
      customField1: '',
      customField2: '',
      reason: '' 
    };
    
    switch(type) {
      case 'Promotion':
        initialData = { ...initialData, title: 'Promotion & Salary Revision', memoType: 'PROM', customField1: 'Senior Executive', customField2: '55,000' };
        break;
      case 'Termination':
        initialData = { ...initialData, title: 'Termination of Employment', memoType: 'TERM' };
        break;
      case 'Suspension':
        initialData = { ...initialData, title: 'Notice of Suspension', memoType: 'SUSP', customField1: '7 Days' };
        break;
      case 'Showcause':
        initialData = { ...initialData, title: 'Show Cause Notice', memoType: 'SCN', customField2: 'Professional Misconduct' };
        break;
      case 'Experience':
        initialData = { ...initialData, title: 'Experience Certificate', memoType: 'EXP' };
        break;
    }
    setDocData(initialData);
  };

  const finalizeDocument = () => {
    alert(`DOCUMENT FINALIZED!\nType: ${modalType}\nMemo: LBE/HO/${docData.memoType}/2026/045\nStaff: ${selectedEmp.name}\nStatus: Processed and digital copy sent to staff email.`);
    setModalType(null);
  };

  const handleDocSync = (type: string) => {
    const fileName = `${selectedEmp.name.replace(' ', '_')}_${type}_v1.pdf`;
    if(onUpdateDoc) onUpdateDoc(selectedEmp.id, type, fileName);
    alert(`${type} record synchronized for ${selectedEmp.name}`);
  };

  const handleFinalizeRegistration = () => {
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 5000);
  };

  return (
    <div className="space-y-6 relative">
      {/* Registration Success Toast */}
      {showSuccessToast && (
        <div className="fixed top-10 left-1/2 -translate-x-1/2 z-[200] animate-in slide-in-from-top-10 duration-500">
          <div className="bg-slate-900 text-white px-8 py-5 rounded-[30px] shadow-2xl flex items-center gap-5 border border-white/10 backdrop-blur-xl">
            <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center text-2xl shadow-lg shadow-emerald-500/40">✅</div>
            <div>
              <p className="font-black text-sm tracking-tight">Staff Registration Successful!</p>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Joining Letter PDF dispatched to employee email.</p>
            </div>
            <button onClick={() => setShowSuccessToast(false)} className="ml-4 text-slate-500 hover:text-white transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
        </div>
      )}

      {/* Dynamic Document Modal */}
      {modalType && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setModalType(null)} />
          <div className="relative bg-white w-full max-w-6xl h-[92vh] rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row animate-in zoom-in-95 duration-200">
            {/* Control Sidebar */}
            <div className="w-full md:w-80 p-8 border-r bg-slate-50 overflow-y-auto">
              <h2 className="text-xl font-bold mb-6 text-slate-900 flex items-center gap-2">
                <span className="w-2 h-6 bg-blue-600 rounded-full"></span>
                Issue {modalType}
              </h2>
              <div className="space-y-5">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Effective Date</label>
                  <input type="text" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-100 outline-none font-medium text-sm" value={docData.effectiveDate} onChange={e => setDocData({...docData, effectiveDate: e.target.value})} />
                </div>

                {modalType === 'Promotion' && (
                  <>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">New Designation</label>
                      <input type="text" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-100 outline-none font-medium text-sm" value={docData.customField1} onChange={e => setDocData({...docData, customField1: e.target.value})} />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Revised Salary (BDT)</label>
                      <input type="text" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-100 outline-none font-medium text-sm" value={docData.customField2} onChange={e => setDocData({...docData, customField2: e.target.value})} />
                    </div>
                  </>
                )}

                {modalType === 'Suspension' && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Suspension Period</label>
                    <input type="text" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-100 outline-none font-medium text-sm" value={docData.customField1} onChange={e => setDocData({...docData, customField1: e.target.value})} />
                  </div>
                )}

                {modalType === 'Showcause' && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Misconduct / Subject</label>
                    <input type="text" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-100 outline-none font-medium text-sm" value={docData.customField2} onChange={e => setDocData({...docData, customField2: e.target.value})} />
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Remarks (Optional)</label>
                  <textarea className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-100 outline-none font-medium text-sm h-24 resize-none" value={docData.reason} onChange={e => setDocData({...docData, reason: e.target.value})} placeholder="Internal notes..." />
                </div>

                <button onClick={finalizeDocument} className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-sm shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all mt-4">
                  Finalize & Dispatch
                </button>
              </div>
            </div>

            {/* A4 Preview Area with Logo Header */}
            <div className="flex-1 bg-gray-200/50 p-8 flex justify-center overflow-y-auto">
              <div className="a4-page shadow-xl scale-[0.6] sm:scale-[0.8] lg:scale-[0.9] origin-top">
                <div className="flex justify-between items-start mb-12 border-b-2 border-blue-900 pb-8">
                  <div className="flex items-center gap-6">
                    <img src={LOGO_URL} className="w-24 h-24 object-contain" alt="Leadburg Header Logo" />
                    <div>
                      <h1 className="text-3xl font-black text-blue-900 leading-none">LEADBURG</h1>
                      <h2 className="text-2xl font-bold text-slate-800 tracking-tight">EDUCATION</h2>
                      <p className="text-[10pt] font-black text-slate-400 uppercase tracking-[0.3em] mt-2">Human Resources Division</p>
                    </div>
                  </div>
                  <div className="text-right text-[10pt] flex flex-col justify-end h-24">
                    <p className="font-bold">Memo: LBE/HO/{docData.memoType}/2026/045</p>
                    <p className="font-bold">Date: {formatDate(new Date())}</p>
                  </div>
                </div>

                <div className="mb-10 text-[11pt] space-y-0.5">
                  <p className="font-bold">To,</p>
                  <p className="font-bold text-[12pt]">{selectedEmp.name}</p>
                  <p>Designation: <span className="font-bold">{selectedEmp.designation}</span></p>
                  <p>Leadburg Education</p>
                </div>

                <div className="text-center mb-10">
                  <h2 className="font-bold text-[14pt] uppercase underline underline-offset-8 decoration-2">{docData.title}</h2>
                </div>

                <div className="text-[11pt] leading-relaxed text-justify space-y-5">
                  {modalType === 'Promotion' && (
                    <>
                      <p>We are pleased to inform you that the Management has decided to promote you to <span className="font-bold">{docData.customField1}</span> effective from <span className="font-bold">{docData.effectiveDate}</span>.</p>
                      <p>Your revised monthly salary will be <span className="font-bold text-blue-800">BDT {docData.customField2}</span>. All other terms of your employment agreement remain in full effect.</p>
                    </>
                  )}
                  {modalType === 'Termination' && (
                    <>
                      <p>This is to inform you that your employment with Leadburg Education is hereby terminated effective <span className="font-bold">{docData.effectiveDate}</span>. This decision has been reached after a thorough review of organizational requirements and performance records.</p>
                      <p>You are requested to return all company assets and complete clearance formalities by the end of your final working day.</p>
                    </>
                  )}
                  {modalType === 'Suspension' && (
                    <p>You are hereby placed under suspension for a period of <span className="font-bold">{docData.customField1}</span> effective from <span className="font-bold">{docData.effectiveDate}</span>. This action is taken pending a formal inquiry into reported policy violations. During this period, you are advised not to enter the office premises without prior permission.</p>
                  )}
                  {modalType === 'Showcause' && (
                    <p>It has been brought to our attention that there are serious concerns regarding <span className="font-bold underline">{docData.customField2}</span>. You are required to submit a written explanation within 48 hours as to why disciplinary action should not be initiated against you for this conduct.</p>
                  )}
                  {modalType === 'Experience' && (
                    <p>This is to certify that <span className="font-bold">{selectedEmp.name}</span> served as <span className="font-bold">{selectedEmp.designation}</span> at Leadburg Education from {selectedEmp.joiningDate} to {docData.effectiveDate}. We found them to be a dedicated member of our team and wish them the best in their future endeavors.</p>
                  )}
                  <p>We appreciate your cooperation during this process.</p>
                </div>

                <div className="mt-20">
                  <p className="font-bold">Sincerely,</p>
                  <div className="mt-12">
                    <p className="font-bold text-[12pt]">Abu Bakar Siddique</p>
                    <p className="font-semibold text-slate-600">Head of Human Resource</p>
                    <p className="text-slate-500 text-[10pt]">Leadburg Education</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin Panel Tabs */}
      <div className="flex gap-2 p-1.5 bg-gray-200/50 backdrop-blur rounded-2xl w-max">
        {(['approvals', 'lifecycle', 'onboarding', 'static'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === tab ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === 'lifecycle' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* Staff List Panel */}
          <div className="lg:col-span-8 bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Staff Management</h2>
                <p className="text-slate-500 text-sm">Registry of {employees.length} active employees</p>
              </div>
            </div>

            <div className="space-y-3 max-h-[650px] overflow-y-auto pr-2 custom-scrollbar">
              {employees.map(emp => (
                <div 
                  key={emp.id} 
                  onClick={() => setSelectedEmp(emp)}
                  className={`flex items-center justify-between p-5 rounded-2xl border-2 transition-all cursor-pointer group ${
                    selectedEmp?.id === emp.id 
                    ? 'bg-blue-50 border-blue-200 shadow-sm' 
                    : 'bg-white border-transparent hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-5">
                    <img src={emp.avatar} className="w-12 h-12 rounded-xl object-cover border-2 border-white shadow-sm" alt="" />
                    <div>
                      <p className={`font-bold transition-colors ${selectedEmp?.id === emp.id ? 'text-blue-900' : 'text-slate-800'}`}>{emp.name}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">{emp.designation}</span>
                        <span className="text-slate-300">•</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase">LB-{emp.id.padStart(4, '0')}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Joined</p>
                    <p className="text-xs font-semibold text-slate-600">{emp.joiningDate}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Template Actions Hub */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-slate-900 rounded-3xl p-8 shadow-xl text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600 rounded-bl-full opacity-10" />
              
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-8">
                   <img src={selectedEmp.avatar} className="w-14 h-14 rounded-2xl border-2 border-white/20" alt="" />
                   <div>
                      <h3 className="font-bold truncate max-w-[150px]">{selectedEmp.name}</h3>
                      <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">{selectedEmp.role}</p>
                   </div>
                </div>

                <div className="mb-8">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Official Templates</p>
                  <div className="space-y-2">
                    {[
                      { type: 'Promotion', icon: '🚀', color: 'hover:bg-blue-600' },
                      { type: 'Termination', icon: '🚫', color: 'hover:bg-rose-600' },
                      { type: 'Suspension', icon: '⏳', color: 'hover:bg-amber-600' },
                      { type: 'Showcause', icon: '⚠️', color: 'hover:bg-orange-600' },
                      { type: 'Experience', icon: '📜', color: 'hover:bg-emerald-600' }
                    ].map(action => (
                      <button 
                        key={action.type}
                        onClick={() => openDocumentModal(action.type)}
                        className={`w-full flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl transition-all ${action.color} group`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-lg">{action.icon}</span>
                          <span className="text-sm font-bold text-slate-300 group-hover:text-white">Issue {action.type}</span>
                        </div>
                        <svg className="w-4 h-4 text-slate-600 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeWidth="3" strokeLinecap="round" /></svg>
                      </button>
                    ))}
                  </div>
                </div>

                {/* NEW: Official Record Provisioning Section */}
                <div className="border-t border-white/10 pt-6">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Provision Records</p>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { key: 'bank', label: 'Bank Info', icon: '🏦' },
                      { key: 'offerLetter', label: 'Offer L.', icon: '✉️' },
                      { key: 'commission', label: 'Comm. File', icon: '💰' },
                      { key: 'i20', label: 'I20 Rec.', icon: '🎓' }
                    ].map((btn) => (
                      <button 
                        key={btn.key}
                        onClick={() => handleDocSync(btn.key)}
                        className="p-3 bg-indigo-600/20 border border-indigo-500/30 rounded-xl text-left hover:bg-indigo-600 transition-all group"
                      >
                        <span className="text-sm block mb-1">{btn.icon}</span>
                        <span className="text-[9px] font-black uppercase tracking-tighter text-slate-300 group-hover:text-white">Sync {btn.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'onboarding' && (
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 animate-in fade-in slide-in-from-bottom-4 overflow-y-auto max-h-[80vh] custom-scrollbar">
          <header className="flex justify-between items-center mb-10 pb-6 border-b border-slate-50">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">Staff Registration Journey</h2>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">New Hire Provisioning System</p>
            </div>
            <div className="bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-100 flex items-center gap-3">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              <span className="text-[10px] font-black text-emerald-700 uppercase tracking-tighter">PDF Joining Letter Trigger Enabled</span>
            </div>
          </header>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Left Column: Personal Info & Verification */}
            <div className="space-y-8">
              <section className="space-y-6">
                <h3 className="text-sm font-black text-blue-600 uppercase tracking-[0.2em] flex items-center gap-2">
                  <span className="w-4 h-1 bg-blue-600 rounded-full"></span>
                  Identity Profile
                </h3>
                
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Legal Full Name</label>
                    <input className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-100 font-medium" placeholder="Abdullah Al Mamun" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Father's Name</label>
                      <input className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-100 font-medium" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Mother's Name</label>
                      <input className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-100 font-medium" />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Religion</label>
                      <select className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-100 font-medium text-sm bg-white">
                        <option value="">Select Religion</option>
                        <option>Islam</option>
                        <option>Hinduism</option>
                        <option>Christianity</option>
                        <option>Buddhism</option>
                        <option>Others</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Blood Group</label>
                      <select className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-100 font-medium text-sm bg-white">
                        <option value="">Select Group</option>
                        <option>A+</option>
                        <option>A-</option>
                        <option>B+</option>
                        <option>B-</option>
                        <option>O+</option>
                        <option>O-</option>
                        <option>AB+</option>
                        <option>AB-</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">DOB</label>
                      <input type="date" className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-100 font-medium text-sm" />
                    </div>
                  </div>
                </div>
              </section>

              <section className="space-y-6 pt-4 border-t border-slate-50">
                <h3 className="text-sm font-black text-indigo-600 uppercase tracking-[0.2em] flex items-center gap-2">
                  <span className="w-4 h-1 bg-indigo-600 rounded-full"></span>
                  Contact Hub
                </h3>
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Mobile No (Self)</label>
                    <input className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-100 font-medium" placeholder="+880 1XXX XXX XXX" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Mobile No (House)</label>
                    <input className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-100 font-medium" placeholder="Guardian Contact" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Self Email (Primary Communication)</label>
                  <input type="email" className="w-full px-4 py-3 rounded-xl border-2 border-indigo-100 outline-none focus:ring-4 focus:ring-indigo-50 font-medium bg-indigo-50/20" placeholder="personal.staff@email.com" />
                </div>
              </section>

              <section className="bg-slate-900 p-8 rounded-[40px] shadow-2xl space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <span className="text-lg">🛡️</span> Verification Desk
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {[
                    { label: 'SSC Transcript Verified', id: 'ssc-v' },
                    { label: 'HSC Transcript Verified', id: 'hsc-v' },
                    { label: 'Graduation Authenticated', id: 'grad-v' },
                    { label: 'Physical NID Card Checked', id: 'nid-v' },
                    { label: 'Experience Verified', id: 'exp-v' }
                  ].map((check) => (
                    <label key={check.id} className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/10 cursor-pointer hover:bg-white/10 transition-all group">
                      <input type="checkbox" className="peer w-5 h-5 rounded-md border-2 border-white/20 appearance-none checked:bg-blue-500 checked:border-blue-500 transition-all" />
                      <span className="text-[11px] font-bold text-slate-400 group-hover:text-white transition-colors">{check.label}</span>
                    </label>
                  ))}
                </div>
              </section>
            </div>
            
            {/* Right Column: Documents & Photos */}
            <div className="space-y-8">
              <section className="space-y-6">
                <h3 className="text-sm font-black text-emerald-600 uppercase tracking-[0.2em] flex items-center gap-2">
                  <span className="w-4 h-1 bg-emerald-600 rounded-full"></span>
                  Official Vault
                </h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-6 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center gap-3 hover:bg-slate-50 transition-all cursor-pointer group">
                    <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center text-xl group-hover:scale-110 transition-transform">👤</div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center">Formal Photo</p>
                    <input type="file" className="hidden" />
                  </div>
                  <div className="p-6 border-2 border-dashed border-indigo-200 bg-indigo-50/10 rounded-3xl flex flex-col items-center justify-center gap-3 hover:bg-indigo-50/30 transition-all cursor-pointer group">
                    <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center text-xl group-hover:scale-110 transition-transform">🆔</div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center">NID Card Upload</p>
                    <input type="file" className="hidden" />
                  </div>
                </div>

                <div className="space-y-4">
                  {[
                    { title: 'SSC / O-Level Certificate', subtitle: 'Academic Baseline', icon: '🎓', req: true },
                    { title: 'HSC / A-Level Certificate', subtitle: 'Academic Mid-Level', icon: '📜', req: true },
                    { title: 'Graduation Degree', subtitle: 'Highest Qualification', icon: '🏛️', req: true },
                    { title: 'CV / Career History', subtitle: 'Professional Overview', icon: '📄', req: true }
                  ].map((doc, idx) => (
                    <div key={idx} className="p-5 bg-white border border-slate-100 rounded-3xl flex items-center justify-between group hover:shadow-xl hover:border-blue-100 transition-all">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-xl group-hover:bg-blue-50 transition-colors">{doc.icon}</div>
                        <div>
                          <p className="text-[13px] font-bold text-slate-800">{doc.title}</p>
                          <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">{doc.subtitle}</p>
                        </div>
                      </div>
                      <label className="px-5 py-2.5 bg-slate-900 text-[10px] font-black text-white rounded-xl uppercase tracking-widest cursor-pointer hover:bg-blue-600 transition-all">
                        Upload
                        <input type="file" className="hidden" />
                      </label>
                    </div>
                  ))}
                </div>
              </section>

              <div className="pt-10">
                <button 
                  onClick={handleFinalizeRegistration}
                  className="w-full bg-blue-600 text-white py-6 rounded-[35px] font-black text-base shadow-2xl shadow-blue-200 hover:scale-[1.03] active:scale-95 transition-all flex items-center justify-center gap-4"
                >
                  Authorize & Finalize Registration
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Approvals Tab */}
      {activeTab === 'approvals' && (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Employee</th>
                <th className="px-8 py-5 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Period</th>
                <th className="px-8 py-5 text-right text-[10px] font-bold text-slate-400 uppercase tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {leaveRequests.filter(r => r.status === LeaveStatus.PENDING).map(req => (
                <tr key={req.id}>
                  <td className="px-8 py-6">
                    <p className="font-bold text-slate-800">{req.employeeName}</p>
                    <p className="text-[10px] font-bold text-blue-600 uppercase">{req.type}</p>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-sm font-semibold text-slate-600">{req.startDate} - {req.endDate}</p>
                  </td>
                  <td className="px-8 py-6 text-right space-x-2">
                    <button onClick={() => onApprove(req.id)} className="px-4 py-2 bg-emerald-500 text-white text-[10px] font-bold rounded-lg uppercase">Approve</button>
                    <button onClick={() => onReject(req.id)} className="px-4 py-2 bg-rose-500 text-white text-[10px] font-bold rounded-lg uppercase">Reject</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {leaveRequests.filter(r => r.status === LeaveStatus.PENDING).length === 0 && (
            <div className="p-20 text-center text-slate-400 italic">No pending requests found.</div>
          )}
        </div>
      )}

      {activeTab === 'static' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {STATIC_LEAVES.map(leave => (
            <div key={leave.type} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-800">{leave.type}</h4>
                <p className="text-xs text-slate-500 font-medium">Standard Duration</p>
              </div>
              <span className="bg-blue-50 text-blue-600 px-4 py-2 rounded-xl text-xs font-black">{leave.duration}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
