import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import api from '../api';

const Dashboard = () => {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login', { replace: true });
  };

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/dashboard');
      setData(response.data);
    } catch (error) {
      console.error('Failed to fetch dashboard data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex w-screen h-screen text-left bg-[#0d1117] text-[#c9d1d9]">
        <Sidebar />
        <div className="flex-1 p-10 overflow-y-auto flex justify-center items-center">
          <h2>Loading Dashboard...</h2>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex w-screen h-screen text-left bg-[#0d1117] text-[#c9d1d9]">
        <Sidebar />
        <div className="flex-1 p-10 overflow-y-auto flex justify-center items-center">
          <h2>Error loading dashboard data.</h2>
        </div>
      </div>
    );
  }

  const { keyMetrics, restaurantOverview, hotelOverview, inventoryAlerts, recentActivity } = data;

  return (
    <div className="flex w-screen h-screen text-left bg-[#0d1117] text-[#c9d1d9]">
      <Sidebar />
      <div className="flex-1 p-10 overflow-y-auto">
        <header className="flex justify-between items-start mb-8 pb-6 border-b border-[#30363d]">
          <div>
            <h1 className="text-[2.2rem] m-0 mb-2 text-white font-['Outfit',sans-serif]">Manager Dashboard</h1>
            <p className="m-0 text-[#8b949e] text-base">Real-time overview of your operations</p>
          </div>
          <div className="flex gap-4">
            <button className="px-[1.2rem] py-[0.6rem] rounded-md border-none font-bold cursor-pointer transition-opacity duration-200 bg-[#1f6feb] text-white hover:bg-[#388bfd]" onClick={() => navigate('/pos')}>+ New Order</button>
            <button className="px-[1.2rem] py-[0.6rem] rounded-md border-none font-bold cursor-pointer transition-opacity duration-200 bg-[#1f6feb] text-white hover:bg-[#388bfd]" onClick={() => navigate('/hotel/booking')}>+ New Booking</button>
            <button className="bg-transparent text-[#f85149] border border-[rgba(248,81,73,0.4)] px-[1.2rem] py-[0.6rem] rounded-md cursor-pointer font-bold transition-all duration-200 hover:bg-[#f85149] hover:text-white" onClick={handleLogout}>Logout</button>
          </div>
        </header>

        {/* 1. Key Metrics */}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-6 mb-10">
          <div className="bg-gradient-to-br from-[#161b22] to-[#1f6feb22] border border-[#1f6feb55] rounded-xl p-6 transition-transform duration-200 hover:-translate-y-[3px] hover:border-[#8b949e]">
            <h3 className="m-0 mb-2 text-[0.95rem] text-[#8b949e] uppercase tracking-[0.5px]">Revenue Today</h3>
            <p className="m-0 text-[2.2rem] font-bold text-white">₹{keyMetrics.revenueToday.toLocaleString()}</p>
          </div>
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-6 transition-transform duration-200 hover:-translate-y-[3px] hover:border-[#8b949e]">
            <h3 className="m-0 mb-2 text-[0.95rem] text-[#8b949e] uppercase tracking-[0.5px]">Orders Today</h3>
            <p className="m-0 text-[2.2rem] font-bold text-white">{keyMetrics.ordersToday}</p>
          </div>
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-6 transition-transform duration-200 hover:-translate-y-[3px] hover:border-[#8b949e]">
            <h3 className="m-0 mb-2 text-[0.95rem] text-[#8b949e] uppercase tracking-[0.5px]">Active Tables</h3>
            <p className="m-0 text-[2.2rem] font-bold text-white">{keyMetrics.activeTables}</p>
          </div>
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-6 transition-transform duration-200 hover:-translate-y-[3px] hover:border-[#8b949e]">
            <h3 className="m-0 mb-2 text-[0.95rem] text-[#8b949e] uppercase tracking-[0.5px]">Occupied Rooms</h3>
            <p className="m-0 text-[2.2rem] font-bold text-white">{keyMetrics.occupiedRooms} <span className="text-[1.2rem] text-[#8b949e] font-normal">/ {hotelOverview.totalRooms}</span></p>
          </div>
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-6 transition-transform duration-200 hover:-translate-y-[3px] hover:border-[#8b949e]">
            <h3 className="m-0 mb-2 text-[0.95rem] text-[#8b949e] uppercase tracking-[0.5px]">Available Rooms</h3>
            <p className="m-0 text-[2.2rem] font-bold text-white">{keyMetrics.availableRooms}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 max-[1100px]:grid-cols-1 gap-8">
          {/* 2. Restaurant Overview */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-6 flex flex-col">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-[#21262d]">
              <h2 className="m-0 text-[1.3rem] text-white">Restaurant Activity</h2>
              <button className="bg-none border-none text-[#58a6ff] cursor-pointer text-[0.9rem] font-bold hover:underline" onClick={() => navigate('/pos')}>View POS</button>
            </div>
            <div className="flex justify-between bg-[#0d1117] p-4 rounded-lg mb-6">
              <div className="flex flex-col items-center">
                <span className="text-[0.85rem] text-[#8b949e] mb-[0.3rem]">Active Orders</span>
                <span className="text-2xl font-bold text-[#c9d1d9]">{restaurantOverview.activeOrders}</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[0.85rem] text-[#8b949e] mb-[0.3rem]">Preparing</span>
                <span className="text-2xl font-bold text-[#c9d1d9]">{restaurantOverview.preparingOrders}</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[0.85rem] text-[#8b949e] mb-[0.3rem]">Ready to Serve</span>
                <span className="text-2xl font-bold text-[#3fb950]">{restaurantOverview.readyOrders}</span>
              </div>
            </div>
            <div>
              <h3 className="m-0 mb-4 text-base text-[#8b949e]">Top Selling Items (30 Days)</h3>
              {restaurantOverview.topItems.length > 0 ? (
                <ul className="list-none p-0 m-0">
                  {restaurantOverview.topItems.map((item, idx) => (
                    <li key={idx} className="flex justify-between py-[0.8rem] border-b border-[#21262d] last:border-b-0">
                      <span className="text-white font-medium">{item.name}</span>
                      <span className="text-[#8b949e] text-[0.9rem]">{item.qty} ordered</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[#8b949e] italic">No recent order data.</p>
              )}
            </div>
          </div>

          {/* 3. Hotel Overview */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-6 flex flex-col">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-[#21262d]">
              <h2 className="m-0 text-[1.3rem] text-white">Hotel Overview</h2>
              <button className="bg-none border-none text-[#58a6ff] cursor-pointer text-[0.9rem] font-bold hover:underline" onClick={() => navigate('/hotel/rooms')}>Room Status</button>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-[#0d1117] p-4 rounded-lg flex flex-col items-center justify-center">
                <span className="text-[1.8rem] font-bold text-white mb-[0.2rem]">{hotelOverview.occupancyRate}%</span>
                <span className="text-[0.85rem] text-[#8b949e] uppercase">Occupancy</span>
              </div>
              <div className="bg-[#0d1117] p-4 rounded-lg flex flex-col items-center justify-center">
                <span className="text-[1.8rem] font-bold text-white mb-[0.2rem]">{hotelOverview.reservedRooms}</span>
                <span className="text-[0.85rem] text-[#8b949e] uppercase">Reserved</span>
              </div>
              <div className="bg-[#0d1117] p-4 rounded-lg flex flex-col items-center justify-center">
                <span className="text-[1.8rem] font-bold text-white mb-[0.2rem]">{hotelOverview.cleaningRooms}</span>
                <span className="text-[0.85rem] text-[#8b949e] uppercase">Cleaning</span>
              </div>
              <div className="bg-[#0d1117] p-4 rounded-lg flex flex-col items-center justify-center">
                <span className="text-[1.8rem] font-bold text-white mb-[0.2rem]">{hotelOverview.maintenanceRooms}</span>
                <span className="text-[0.85rem] text-[#8b949e] uppercase">Maintenance</span>
              </div>
            </div>
            {/* Visual Occupancy Bar */}
            <div className="h-2 bg-[#21262d] rounded overflow-hidden mt-auto">
              <div className="h-full bg-gradient-to-r from-[#1f6feb] to-[#58a6ff] rounded transition-[width] duration-1000 ease-in-out" style={{width: `${hotelOverview.occupancyRate}%`}}></div>
            </div>
          </div>

          {/* 4. Inventory Alerts */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-6 flex flex-col">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-[#21262d]">
              <h2 className="m-0 text-[1.3rem] text-white">Inventory Alerts</h2>
              <button className="bg-none border-none text-[#58a6ff] cursor-pointer text-[0.9rem] font-bold hover:underline" onClick={() => navigate('/inventory')}>Manage Stock</button>
            </div>
            {inventoryAlerts.length > 0 ? (
              <ul className="list-none p-0 m-0 flex flex-col gap-[0.8rem]">
                {inventoryAlerts.map((item, idx) => (
                  <li key={idx} className={`flex items-center gap-4 bg-[#0d1117] p-4 rounded-lg border-l-4 ${item.isOut ? 'border-l-[#f85149]' : 'border-l-[#d29922]'}`}>
                    <span className={`font-bold text-[1.2rem] ${item.isOut ? 'text-[#f85149]' : 'text-[#d29922]'}`}>!</span>
                    <div>
                      <strong className="block text-white mb-[0.2rem]">{item.name}</strong>
                      <span className="text-[0.85rem] text-[#8b949e]">{item.isOut ? 'Out of Stock' : `${item.remaining} ${item.unit} remaining (Low)`}</span>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center p-8 text-[#8b949e] h-full">
                <span className="text-[2rem] text-[#3fb950] mb-4">✓</span>
                <p>All stock levels are healthy.</p>
              </div>
            )}
          </div>

          {/* 5. Recent Activity */}
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-6 flex flex-col">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-[#21262d]">
              <h2 className="m-0 text-[1.3rem] text-white">Recent Activity</h2>
            </div>
            {recentActivity.length > 0 ? (
              <ul className="list-none p-0 m-0 flex flex-col gap-4">
                {recentActivity.map((act, idx) => (
                  <li key={idx} className="flex gap-4 items-start pb-4 border-b border-[#21262d] last:border-b-0 last:pb-0">
                    <div className={`px-[0.6rem] py-[0.3rem] rounded-[20px] text-[0.7rem] font-bold uppercase min-w-[80px] text-center ${
                      act.type.toLowerCase() === 'order' ? 'bg-[rgba(88,166,255,0.15)] text-[#58a6ff]' :
                      act.type.toLowerCase() === 'check-in' ? 'bg-[rgba(63,185,80,0.15)] text-[#3fb950]' :
                      'bg-[rgba(210,153,34,0.15)] text-[#d29922]'
                    }`}>{act.type}</div>
                    <div>
                      <p className="m-0 mb-[0.3rem] text-[#c9d1d9] text-[0.95rem]">{act.desc}</p>
                      <small className="text-[#8b949e] text-[0.8rem]">{new Date(act.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {new Date(act.time).toLocaleDateString()}</small>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[#8b949e] italic">No recent activity found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
