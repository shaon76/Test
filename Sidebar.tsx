
import React from 'react';

interface SidebarProps {
  currentView: string;
  setView: (view: string) => void;
  userRole: string;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, userRole }) => {
  const isAdmin = userRole === 'Admin';

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { id: 'calendar', label: 'Leave Calendar', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
    { id: 'profile', label: 'My Profile', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    ...(isAdmin ? [
      { id: 'admin-panel', label: 'Admin Panel', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01' }
    ] : [])
  ];

  return (
    <div className="w-64 bg-white h-full shadow-lg flex flex-col fixed left-0 top-0 z-50">
      <div className="p-6">
        <h1 className="text-2xl font-bold leadburg-blue flex items-center gap-2">
          <div className="w-8 h-8 bg-leadburg-blue rounded flex items-center justify-center text-white text-xs">L</div>
          LEADBURG
        </h1>
        <p className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold mt-1">Education HRMS</p>
      </div>
      
      <nav className="flex-1 px-4 py-4 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
              currentView === item.id 
                ? 'bg-blue-50 text-blue-700 shadow-sm' 
                : 'text-slate-500 hover:bg-gray-50 hover:text-slate-800'
            }`}
          >
            <svg className={`w-5 h-5 ${currentView === item.id ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon} />
            </svg>
            <span className="font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-3 px-2">
          <img src="https://picsum.photos/seed/admin/40/40" className="w-10 h-10 rounded-full border-2 border-white shadow-sm" alt="User" />
          <div className="overflow-hidden">
            <p className="text-sm font-semibold truncate">Leadburg Admin</p>
            <p className="text-xs text-slate-500 truncate">{userRole}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
