import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/pos', label: 'Smart POS', icon: '🛒' },
    { path: '/kitchen', label: 'Kitchen Display', icon: '👨‍🍳' },
    { path: '/inventory', label: 'Inventory', icon: '📦' },
    { path: '/hotel/booking', label: 'Hotel Booking', icon: '📅' },
    { path: '/hotel/rooms', label: 'Room Status', icon: '🏨' },
    { path: '/analytics', label: 'Analytics', icon: '📈' },
  ];

  return (
    <div className={`${collapsed ? 'w-[80px]' : 'w-[250px]'} bg-[#161b22] border-r border-[#30363d] h-screen flex flex-col transition-all duration-300 relative z-[50]`}>
      <div className="p-6 border-b border-[#30363d] flex items-center justify-between">
        {!collapsed && <h2 className="m-0 text-[1.5rem] bg-gradient-to-br from-[#58a6ff] to-[#8a2be2] bg-clip-text [-webkit-background-clip:text] [-webkit-text-fill-color:transparent] font-bold">RMA System</h2>}
        {collapsed && <h2 className="m-0 text-[1.2rem] text-[#58a6ff] font-bold mx-auto">RMA</h2>}
      </div>
      
      <button 
        onClick={() => setCollapsed(!collapsed)}
        className="absolute bottom-6 right-[-15px] w-8 h-8 bg-[#1f6feb] text-white border-none rounded-full cursor-pointer flex items-center justify-center shadow-lg hover:scale-110 transition-transform active:scale-90 z-[51]"
        title={collapsed ? "Expand Sidebar" : "Collapse Sidebar"}
      >
        {collapsed ? '→' : '←'}
      </button>

      <nav className="flex flex-col py-4 overflow-y-auto overflow-x-hidden flex-1">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.path}
              to={item.path} 
              className={`py-4 px-6 no-underline transition-all duration-200 ease-in-out flex items-center gap-4 hover:bg-[#21262d] ${isActive ? 'bg-[#21262d] text-[#58a6ff] border-l-[4px] border-l-[#58a6ff] pl-[calc(1.5rem-4px)]' : 'text-[#c9d1d9]'}`}
            >
              <span className="text-xl">{item.icon}</span>
              {!collapsed && <span className="font-medium whitespace-nowrap overflow-hidden text-ellipsis">{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default Sidebar;
