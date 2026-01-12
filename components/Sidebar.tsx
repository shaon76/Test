
import React from 'react';

interface SidebarProps {
  currentView: string;
  setView: (view: string) => void;
  userRole: string;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, userRole }) => {
  const isAdmin = userRole === 'Admin';
  const LOGO_URL = "https://images.squarespace-cdn.com/content/v1/6797a7a584347743d56b025f/46110f08-0138-4e89-a5c2-90101899e31d/LB+Edu.png";

  const menuItems = [
    { id: 'dashboard', label: 'Overview', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { id: 'calendar', label: 'Calendar', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
    { id: 'profile', label: 'My Vault', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    ...(isAdmin ? [
      { id: 'admin-panel', label: 'HQ Control', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01' }
    ] : [])
  ];

  return (
    <div className="w-64 bg-white h-[calc(100vh-40px)] m-5 shadow-2xl shadow-slate-200/50 flex flex-col fixed left-0 top-0 z-50 rounded-[40px] border border-slate-100 overflow-hidden">
      <div className="p-8 pb-12 flex flex-col items-center text-center">
        <img src={LOGO_URL} className="w-24 h-24 object-contain mb-4 drop-shadow-xl" alt="Leadburg Logo" />
        <h1 className="text-xl font-black text-slate-900 tracking-tighter">
          LEADBURG
        </h1>
        <p className="text-[10px] uppercase tracking-[0.4em] text-blue-600 font-black mt-1">HQ System</p>
      </div>
      
      <nav className="flex-1 px-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 group ${
              currentView === item.id 
                ? 'bg-blue-600 text-white shadow-2xl shadow-blue-200 scale-105' 
                : 'text-slate-400 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <svg className={`w-5 h-5 transition-transform duration-300 ${currentView === item.id ? 'text-white scale-110' : 'text-slate-300 group-hover:scale-110'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d={item.icon} />
            </svg>
            <span className="font-black text-sm tracking-tight">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-6">
        <div className="p-4 bg-slate-50 rounded-3xl border border-slate-100 flex items-center gap-3">
          <img src="https://picsum.photos/seed/admin/40/40" className="w-10 h-10 rounded-xl border-2 border-white shadow-md" alt="User" />
          <div className="overflow-hidden">
            <p className="text-xs font-black text-slate-900 truncate">Sarah Jenkins</p>
            <p className="text-[9px] text-blue-600 font-black uppercase tracking-widest">{userRole}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
