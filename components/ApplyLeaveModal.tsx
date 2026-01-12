
import React, { useState, useEffect } from 'react';
import { LeaveType, Employee } from '../types';

interface ApplyLeaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (request: any) => void;
  user: Employee;
}

const parseDateString = (str: string) => {
  const parts = str.split('/');
  if (parts.length !== 3) return null;
  return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
};

const formatDate = (date: Date) => {
  const d = date.getDate().toString().padStart(2, '0');
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
};

const ApplyLeaveModal: React.FC<ApplyLeaveModalProps> = ({ isOpen, onClose, onSubmit, user }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedType, setSelectedType] = useState<LeaveType | null>(null);
  const [formData, setFormData] = useState({
    subject: '',
    startDate: formatDate(new Date()),
    endDate: formatDate(new Date()),
    reason: ''
  });
  const [referenceFile, setReferenceFile] = useState<File | null>(null);
  const [daysCount, setDaysCount] = useState(0);

  useEffect(() => {
    const start = parseDateString(formData.startDate);
    const end = parseDateString(formData.endDate);
    
    if (start && end && !isNaN(start.getTime()) && !isNaN(end.getTime())) {
      const diffTime = end.getTime() - start.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      setDaysCount(diffDays > 0 ? diffDays : 0);
    } else {
      setDaysCount(0);
    }
  }, [formData.startDate, formData.endDate]);

  if (!isOpen) return null;

  const getAvailableBalance = () => {
    if (!selectedType) return 0;
    switch (selectedType) {
      case LeaveType.CASUAL: return user.balance.casual;
      case LeaveType.SICK: return user.balance.sick;
      case LeaveType.ANNUAL: return user.balance.annual;
      default: return 999;
    }
  };

  const availableBalance = getAvailableBalance();
  const isBalanceCapped = selectedType === LeaveType.CASUAL || selectedType === LeaveType.SICK;
  const isOverBalance = isBalanceCapped && daysCount > availableBalance;

  const leaveOptions = [
    { type: LeaveType.CASUAL, icon: '🏠', desc: 'Personal matters', color: 'bg-blue-50', text: 'text-blue-600' },
    { type: LeaveType.SICK, icon: '🤒', desc: 'Medical reasons', color: 'bg-emerald-50', text: 'text-emerald-600' },
    { type: LeaveType.ANNUAL, icon: '✈️', desc: 'Planned vacation', color: 'bg-indigo-50', text: 'text-indigo-600' },
    { type: LeaveType.EMERGENCY, icon: '🚨', desc: 'Urgent situations', color: 'bg-rose-50', text: 'text-rose-600' },
    { type: LeaveType.MARRIAGE, icon: '💍', desc: 'Special occasions', color: 'bg-purple-50', text: 'text-purple-600' },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setReferenceFile(e.target.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (daysCount <= 0) {
      alert("Invalid date range. Ensure dates are in dd/mm/yyyy format.");
      return;
    }

    if (isOverBalance) {
      alert(`Insufficient balance for ${selectedType}. You only have ${availableBalance} days left.`);
      return;
    }
    
    onSubmit({
      type: selectedType,
      ...formData,
      days: daysCount,
      hasReference: !!referenceFile,
      fileName: referenceFile?.name || null
    });
    
    setStep(1);
    setSelectedType(null);
    setFormData({ subject: '', startDate: formatDate(new Date()), endDate: formatDate(new Date()), reason: '' });
    setReferenceFile(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-white w-full max-w-xl rounded-[40px] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-300 max-h-[90vh] flex flex-col">
        <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 flex-shrink-0">
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              {step === 1 ? 'Apply for Leave' : `Requesting ${selectedType}`}
            </h2>
            <p className="text-[10px] text-blue-600 font-black uppercase tracking-widest mt-1">LBE Protocol Step {step} of 2</p>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-white rounded-2xl transition-all text-slate-400 hover:text-rose-600 group">
            <svg className="w-6 h-6 group-hover:rotate-90 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="p-8 overflow-y-auto custom-scrollbar">
          {step === 1 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {leaveOptions.map((opt) => (
                <button
                  key={opt.type}
                  onClick={() => { setSelectedType(opt.type); setStep(2); }}
                  className="flex items-start gap-4 p-5 rounded-3xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/30 transition-all text-left group relative overflow-hidden"
                >
                  <div className={`w-14 h-14 ${opt.color} rounded-2xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform z-10`}>
                    {opt.icon}
                  </div>
                  <div className="relative z-10">
                    <h4 className={`font-black text-sm tracking-tight ${opt.text}`}>{opt.type}</h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-0.5">{opt.desc}</p>
                  </div>
                  <div className="absolute bottom-0 right-0 w-16 h-16 bg-blue-600 opacity-0 group-hover:opacity-5 rounded-tl-full transition-opacity" />
                </button>
              ))}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Official Subject</label>
                <input 
                  type="text" 
                  required 
                  placeholder="e.g. Urgent Personal Business"
                  className="w-full px-5 py-4 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-blue-100 outline-none transition-all font-bold text-slate-700"
                  value={formData.subject}
                  onChange={(e) => setFormData({...formData, subject: e.target.value})}
                />
              </div>

              <div className={`grid grid-cols-2 gap-4 p-5 rounded-3xl border-2 transition-all ${isOverBalance ? 'bg-rose-50/50 border-rose-300 shadow-inner' : 'bg-slate-50 border-transparent'}`}>
                <div className="space-y-2">
                  <label className={`text-[10px] font-black uppercase tracking-widest ml-1 ${isOverBalance ? 'text-rose-600' : 'text-slate-400'}`}>From Date</label>
                  <input 
                    type="text" 
                    required 
                    className={`w-full px-5 py-4 rounded-2xl border outline-none transition-all font-bold ${isOverBalance ? 'border-rose-300 focus:ring-rose-200 text-rose-900 bg-white' : 'border-gray-200 focus:ring-blue-100 bg-white'}`}
                    value={formData.startDate}
                    onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                    placeholder="dd/mm/yyyy"
                  />
                </div>
                <div className="space-y-2">
                  <label className={`text-[10px] font-black uppercase tracking-widest ml-1 ${isOverBalance ? 'text-rose-600' : 'text-slate-400'}`}>To Date</label>
                  <input 
                    type="text" 
                    required 
                    className={`w-full px-5 py-4 rounded-2xl border outline-none transition-all font-bold ${isOverBalance ? 'border-rose-300 focus:ring-rose-200 text-rose-900 bg-white' : 'border-gray-200 focus:ring-blue-100 bg-white'}`}
                    value={formData.endDate}
                    onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                    placeholder="dd/mm/yyyy"
                  />
                </div>
                {isOverBalance && (
                  <div className="col-span-2 flex items-center gap-2 mt-2 px-1 text-rose-600 font-black animate-pulse">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    <span className="text-[10px] uppercase tracking-tighter">This range exceeds your LBE available quota</span>
                  </div>
                )}
              </div>

              {daysCount > 0 && (
                <div className={`p-6 rounded-3xl border-2 transition-all animate-in slide-in-from-top-4 ${isOverBalance ? 'bg-rose-100 border-rose-400 shadow-xl' : 'bg-blue-600 border-blue-500 shadow-2xl shadow-blue-200'}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl bg-white shadow-lg`}>
                        {isOverBalance ? '⚠️' : '🗓️'}
                      </div>
                      <div>
                        <span className={`text-[10px] font-black uppercase tracking-widest block ${isOverBalance ? 'text-rose-700' : 'text-white/70'}`}>
                          {isOverBalance ? 'Limit Breached' : 'Calculated Days'}
                        </span>
                        <span className={`text-2xl font-black ${isOverBalance ? 'text-rose-900' : 'text-white'}`}>
                          {daysCount} {daysCount === 1 ? 'Day' : 'Days'}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                       <span className={`text-[10px] font-black uppercase tracking-widest block ${isOverBalance ? 'text-rose-700' : 'text-white/70'}`}>Quota</span>
                       <span className={`text-xl font-black ${isOverBalance ? 'text-rose-900' : 'text-white'}`}>{availableBalance}D</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Detail Reason</label>
                <textarea 
                  required
                  placeholder="Provide context for HQ approval..."
                  rows={3}
                  className="w-full px-5 py-4 rounded-2xl border border-gray-200 focus:ring-4 focus:ring-blue-100 outline-none transition-all resize-none font-medium text-slate-600"
                  value={formData.reason}
                  onChange={(e) => setFormData({...formData, reason: e.target.value})}
                />
              </div>

              {/* Enhanced Reference Document Upload */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Reference Document</label>
                <div className={`relative border-2 border-dashed rounded-[30px] p-8 transition-all flex flex-col items-center justify-center gap-3 group ${referenceFile ? 'border-emerald-400 bg-emerald-50' : 'border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 hover:scale-[0.99]'}`}>
                  <input 
                    type="file" 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                    onChange={handleFileChange}
                  />
                  {referenceFile ? (
                    <div className="flex flex-col items-center animate-in zoom-in-95 duration-300">
                      <div className="w-16 h-16 bg-emerald-500 text-white rounded-2xl flex items-center justify-center text-2xl shadow-xl shadow-emerald-200 mb-2">
                        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                      </div>
                      <span className="text-xs font-black text-emerald-800 tracking-tight">{referenceFile.name}</span>
                      <p className="text-[9px] font-black text-emerald-600 uppercase tracking-[0.2em] mt-1">Ready for HQ Submission</p>
                    </div>
                  ) : (
                    <>
                      <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-3xl shadow-lg border border-slate-50 group-hover:scale-110 group-hover:-translate-y-1 transition-all">
                        ☁️
                      </div>
                      <div className="text-center">
                        <span className="text-sm font-black text-slate-700 block">Drop or Browse Files</span>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] mt-1">Medical/Official Supporting Docs</p>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button" 
                  onClick={() => setStep(1)}
                  className="flex-1 bg-slate-100 text-slate-600 py-5 rounded-[24px] font-black text-sm uppercase tracking-widest hover:bg-slate-200 transition-all active:scale-95"
                >
                  Back
                </button>
                <button 
                  type="submit"
                  disabled={isOverBalance || daysCount <= 0}
                  className={`flex-[2] py-5 rounded-[24px] font-black text-sm uppercase tracking-[0.2em] shadow-2xl transition-all ${
                    isOverBalance || daysCount <= 0
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                    : 'bg-blue-600 text-white shadow-blue-200 hover:scale-[1.03] active:scale-95'
                  }`}
                >
                  {isOverBalance ? 'Quota Exceeded' : 'Transmit Request'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ApplyLeaveModal;
