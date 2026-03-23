import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../api';
import './Analytics.css';
import {
  AreaChart, Area,
  BarChart, Bar,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

// ─── Palette ───
const PALETTE = ['#818cf8', '#c084fc', '#34d399', '#fb923c', '#f472b6', '#60a5fa', '#facc15', '#a78bfa'];

// ─── Custom Tooltip ───
const CustomTooltip = ({ active, payload, label, prefix = '₹' }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <p className="label">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="value" style={{ color: p.color }}>
          {p.name}: {typeof p.value === 'number' && p.name?.toLowerCase().includes('revenue') ? `₹${p.value.toLocaleString()}` : p.value}
        </p>
      ))}
    </div>
  );
};

// ─── KPI Card ───
const KpiCard = ({ icon, value, label, sub, accent }) => (
  <div className="kpi-card bg-gradient-to-br from-[#141720] to-[#1a1f2e] border border-[#1e293b] rounded-[14px] p-5 transition-all duration-200 relative overflow-hidden hover:-translate-y-[3px] hover:shadow-[0_8px_24px_rgba(0,0,0,0.3)]" style={{ '--card-accent': accent }}>
    <div className="text-[1.6rem] mb-[10px]">{icon}</div>
    <div className="text-[1.6rem] font-extrabold text-[#f1f5f9] leading-none mb-1">{value}</div>
    <div className="text-[0.75rem] text-[#64748b] font-medium uppercase tracking-[0.05em]">{label}</div>
    {sub && <div className="text-[0.72rem] text-[#475569] mt-[6px]">{sub}</div>}
  </div>
);

// ─── Section Header ───
const SectionHeader = ({ icon, bg, title, desc }) => (
  <div className="flex items-center gap-[10px] mb-5">
    <div className="w-9 h-9 rounded-[10px] flex items-center justify-center text-[1.1rem] shrink-0" style={{ background: bg }}>{icon}</div>
    <div>
      <h2 className="text-[1.1rem] font-bold text-[#e2e8f0] m-0">{title}</h2>
      <p className="text-[0.75rem] text-[#64748b] mt-[2px] mb-0">{desc}</p>
    </div>
  </div>
);

const PERIODS = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'week', label: 'Last 7 Days' },
  { key: 'month', label: 'Last 30 Days' },
];

// ─── CSV Export Helper ───
const downloadCSV = (data, filename) => {
  if (!data?.length) return;
  const headers = Object.keys(data[0]).join(',');
  const rows = data.map(row => Object.values(row).join(',')).join('\n');
  const blob = new Blob([headers + '\n' + rows], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

// ════════════════════════════════════════════
const Analytics = () => {
  const [period, setPeriod] = useState('today');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [hotel, setHotel] = useState(null);
  const [inventory, setInventory] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, restRes, htlRes, invRes] = await Promise.all([
        api.get(`/analytics/overview?period=${period}`),
        api.get(`/analytics/restaurant?period=${period}`),
        api.get(`/analytics/hotel?period=${period}`),
        api.get('/analytics/inventory'),
      ]);
      setOverview(ovRes.data);
      setRestaurant(restRes.data);
      setHotel(htlRes.data);
      setInventory(invRes.data);
    } catch (err) {
      console.error('Analytics fetch error', err);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  useEffect(() => {
    const id = setInterval(fetchAll, 60000);
    return () => clearInterval(id);
  }, [fetchAll]);

  const fmt = (n) => n != null ? `₹${Number(n).toLocaleString('en-IN')}` : '—';

  return (
    <div className="flex min-h-screen bg-[#0d0f14] font-['Inter',sans-serif]">
      <Sidebar />
      <div className="flex-1 px-8 py-7 overflow-y-auto text-[#e2e8f0]">

        {/* ─── Header ─── */}
        <div className="flex items-center justify-between mb-7 flex-wrap gap-4">
          <div>
            <h1 className="text-[1.75rem] font-extrabold bg-gradient-to-br from-[#818cf8] to-[#c084fc] bg-clip-text [-webkit-background-clip:text] [-webkit-text-fill-color:transparent] m-0">📊 Analytics Dashboard</h1>
            <p className="text-[#64748b] text-[0.85rem] mt-1 mb-0">Business intelligence center — real-time insights for your restaurant & hotel</p>
          </div>
          <div className="flex gap-[10px] items-center flex-wrap">
            {PERIODS.map(p => (
              <button
                key={p.key}
                className={`px-4 py-2 rounded-lg border text-[0.8rem] font-medium cursor-pointer transition-all duration-200 font-['Inter',sans-serif] ${period === p.key ? 'bg-gradient-to-br from-[#818cf8] to-[#c084fc] border-transparent text-white font-semibold shadow-[0_4px_12px_rgba(129,140,248,0.3)]' : 'border-[#1e293b] bg-[#141720] text-[#94a3b8] hover:border-[#818cf8] hover:text-[#818cf8]'}`}
                onClick={() => setPeriod(p.key)}
              >
                {p.label}
              </button>
            ))}
            <button
              className="px-[18px] py-2 rounded-lg border-none bg-gradient-to-br from-[#10b981] to-[#059669] text-white text-[0.8rem] font-semibold cursor-pointer transition-all duration-200 font-['Inter',sans-serif] flex items-center gap-[6px] hover:-translate-y-[1px] hover:shadow-[0_4px_14px_rgba(16,185,129,0.35)]"
              onClick={() => {
                if (overview?.dailyTrend?.length) downloadCSV(overview.dailyTrend, 'revenue_trend.csv');
                if (restaurant?.topItems?.length) downloadCSV(restaurant.topItems, 'top_items.csv');
                if (inventory?.topConsumed?.length) downloadCSV(inventory.topConsumed, 'inventory_consumed.csv');
              }}
            >
              ⬇ Export CSV
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[300px] text-[#64748b] gap-[14px]">
            <div className="spinner" />
            <span>Loading analytics…</span>
          </div>
        ) : (
          <>
            {/* ════ 1. REVENUE OVERVIEW ════ */}
            <div className="mb-9">
              <SectionHeader icon="💰" bg="linear-gradient(135deg, #818cf8, #c084fc)" title="Revenue Overview" desc="High-level revenue and order summary" />
              <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4 mb-7">
                <KpiCard icon="🏦" value={fmt(overview?.totalRevenue)} label="Total Revenue" sub={`${PERIODS.find(p=>p.key===period)?.label}`} accent="linear-gradient(90deg,#818cf8,#c084fc)" />
                <KpiCard icon="🍽️" value={fmt(overview?.restaurantRevenue)} label="Restaurant Revenue" accent="linear-gradient(90deg,#818cf8,#c084fc)" />
                <KpiCard icon="🏨" value={fmt(overview?.hotelRevenue)} label="Hotel Revenue" accent="linear-gradient(90deg,#c084fc,#f472b6)" />
                <KpiCard icon="📦" value={overview?.totalOrders ?? 0} label="Total Orders" accent="linear-gradient(90deg,#34d399,#059669)" />
                <KpiCard icon="🔑" value={overview?.totalCheckouts ?? 0} label="Checkouts" accent="linear-gradient(90deg,#fb923c,#f97316)" />
                <KpiCard icon="📈" value={fmt(overview?.avgOrderValue)} label="Avg. Order Value" accent="linear-gradient(90deg,#60a5fa,#3b82f6)" />
              </div>

              <div className="grid grid-cols-[repeat(auto-fit,minmax(420px,1fr))] gap-[18px]">
                <div className="bg-[#141720] border border-[#1e293b] rounded-[14px] p-5 col-span-full">
                  <p className="text-[0.85rem] font-semibold text-[#94a3b8] mb-4 uppercase tracking-[0.05em]">Daily Revenue Trend (Last 14 Days)</p>
                  {overview?.dailyTrend?.length ? (
                    <ResponsiveContainer width="100%" height={220}>
                      <AreaChart data={overview.dailyTrend}>
                        <defs>
                          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#818cf8" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} domain={['auto', 'auto']} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#818cf8" strokeWidth={2.5} fill="url(#revGrad)" dot={{ r: 3, fill: '#818cf8' }} />
                        <Area type="monotone" dataKey="orders" name="Orders" stroke="#c084fc" strokeWidth={2} fill="none" dot={{ r: 2, fill: '#c084fc' }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-10 text-[#475569] gap-2"><span className="text-[2rem]">📉</span><p>No revenue data for this period</p></div>
                  )}
                </div>
              </div>
            </div>

            <div className="h-px bg-gradient-to-r from-transparent via-[#1e293b] to-transparent my-2 mb-9" />

            {/* ════ 2. RESTAURANT PERFORMANCE ════ */}
            <div className="mb-9">
              <SectionHeader icon="🍽️" bg="linear-gradient(135deg, #34d399, #059669)" title="Restaurant Performance" desc="POS orders, top selling items, and peak hours" />
              <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4 mb-7">
                <KpiCard icon="📋" value={restaurant?.summary?.totalOrders ?? 0} label="Total Orders" accent="linear-gradient(90deg,#34d399,#059669)" />
                <KpiCard icon="✅" value={restaurant?.summary?.completedOrders ?? 0} label="Completed" accent="linear-gradient(90deg,#10b981,#059669)" />
                <KpiCard icon="❌" value={restaurant?.summary?.cancelledOrders ?? 0} label="Cancelled" accent="linear-gradient(90deg,#ef4444,#dc2626)" />
                <KpiCard icon="⏱️" value={`${restaurant?.summary?.avgPrepTime ?? 0} min`} label="Avg. Prep Time" accent="linear-gradient(90deg,#fb923c,#f97316)" />
              </div>

              <div className="grid grid-cols-[repeat(auto-fit,minmax(420px,1fr))] gap-[18px]">
                <div className="bg-[#141720] border border-[#1e293b] rounded-[14px] p-5">
                  <p className="text-[0.85rem] font-semibold text-[#94a3b8] mb-4 uppercase tracking-[0.05em]">Top Selling Items (by Qty)</p>
                  {restaurant?.topItems?.length ? (
                    <ResponsiveContainer width="100%" height={240}>
                      <BarChart data={restaurant.topItems} layout="vertical" margin={{ left: 20, right: 30, top: 10, bottom: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                        <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} width={140} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="totalQty" name="Qty Sold" radius={[0, 6, 6, 0]}>
                          {restaurant.topItems.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-10 text-[#475569] gap-2"><span className="text-[2rem]">🍕</span><p>No orders yet</p></div>
                  )}
                </div>

                <div className="bg-[#141720] border border-[#1e293b] rounded-[14px] p-5">
                  <p className="text-[0.85rem] font-semibold text-[#94a3b8] mb-4 uppercase tracking-[0.05em]">Orders by Hour of Day</p>
                  {restaurant?.ordersByHour?.length ? (
                    <ResponsiveContainer width="100%" height={240}>
                      <BarChart data={restaurant.ordersByHour}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="hour" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="orders" name="Orders" fill="#34d399" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-10 text-[#475569] gap-2"><span className="text-[2rem]">🕐</span><p>No hourly data</p></div>
                  )}
                </div>

                <div className="bg-[#141720] border border-[#1e293b] rounded-[14px] p-5">
                  <h4 className="text-[0.8rem] font-semibold text-[#94a3b8] uppercase tracking-[0.05em] m-0 mb-4">Top Items by Revenue</h4>
                  {restaurant?.topItems?.length ? restaurant.topItems.slice(0, 6).map((item, i) => (
                    <div className="flex items-center gap-3 py-[10px] border-b border-[#1e293b] last:border-b-0" key={i}>
                      <div className="w-[26px] h-[26px] rounded-lg bg-gradient-to-br from-[#818cf8] to-[#c084fc] flex items-center justify-center text-[0.7rem] font-bold text-white shrink-0">{i + 1}</div>
                      <div className="flex-1">
                        <div className="text-[0.85rem] font-semibold text-[#e2e8f0]">{item.name}</div>
                        <div className="text-[0.72rem] text-[#64748b] mt-px">{item.totalQty} units sold</div>
                      </div>
                      <div className="text-[0.85rem] font-bold text-[#818cf8]">₹{item.totalRevenue?.toLocaleString()}</div>
                    </div>
                  )) : (
                    <div className="flex flex-col items-center justify-center p-10 text-[#475569] gap-2"><span className="text-[2rem]">🧾</span><p>No data</p></div>
                  )}
                </div>

                <div className="bg-[#141720] border border-[#1e293b] rounded-[14px] p-5">
                  <p className="text-[0.85rem] font-semibold text-[#94a3b8] mb-4 uppercase tracking-[0.05em]">Order Status Breakdown</p>
                  {restaurant?.orderStatusBreakdown?.length ? (
                    <ResponsiveContainer width="100%" height={240}>
                      <PieChart margin={{ top: 10, right: 80, bottom: 10, left: 80 }}>
                        <Pie data={restaurant.orderStatusBreakdown} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={50} label={({ status, percent }) => `${status} ${(percent * 100).toFixed(0)}%`} labelLine={true} fontSize={10}>
                          {restaurant.orderStatusBreakdown.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-10 text-[#475569] gap-2"><span className="text-[2rem]">🥧</span><p>No data</p></div>
                  )}
                </div>
              </div>
            </div>

            <div className="h-px bg-gradient-to-r from-transparent via-[#1e293b] to-transparent my-2 mb-9" />

            {/* ════ 3. HOTEL PERFORMANCE ════ */}
            <div className="mb-9">
              <SectionHeader icon="🏨" bg="linear-gradient(135deg, #fb923c, #f97316)" title="Hotel Performance" desc="Room occupancy, bookings, and revenue by room type" />
              <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4 mb-7">
                <KpiCard icon="🏠" value={hotel?.summary?.totalRooms ?? 0} label="Total Rooms" accent="linear-gradient(90deg,#64748b,#475569)" />
                <KpiCard icon="🔴" value={hotel?.summary?.occupiedRooms ?? 0} label="Occupied" accent="linear-gradient(90deg,#ef4444,#dc2626)" />
                <KpiCard icon="🟢" value={hotel?.summary?.availableRooms ?? 0} label="Available" accent="linear-gradient(90deg,#34d399,#059669)" />
                <KpiCard
                  icon="📊"
                  value={`${hotel?.summary?.occupancyRate ?? 0}%`}
                  label="Occupancy Rate"
                  accent="linear-gradient(90deg,#fb923c,#f97316)"
                  sub={
                    <div>
                      <div className="bg-[#1e293b] rounded-full h-2 overflow-hidden mt-2">
                        <div className="h-full rounded-full bg-gradient-to-r from-[#818cf8] to-[#c084fc] transition-[width] duration-[600ms] ease-[cubic-bezier(0.4,0,0.2,1)]" style={{ width: `${hotel?.summary?.occupancyRate ?? 0}%` }} />
                      </div>
                    </div>
                  }
                />
                <KpiCard icon="💵" value={fmt(hotel?.summary?.totalRevenue)} label="Hotel Revenue" accent="linear-gradient(90deg,#c084fc,#a855f7)" />
                <KpiCard icon="🛎️" value={hotel?.summary?.totalStays ?? 0} label="Checkouts" accent="linear-gradient(90deg,#60a5fa,#3b82f6)" />
              </div>

              <div className="grid grid-cols-[repeat(auto-fit,minmax(420px,1fr))] gap-[18px]">
                <div className="bg-[#141720] border border-[#1e293b] rounded-[14px] p-5">
                  <p className="text-[0.85rem] font-semibold text-[#94a3b8] mb-4 uppercase tracking-[0.05em]">Check-ins Per Day</p>
                  {hotel?.staysPerDay?.length ? (
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={hotel.staysPerDay}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="checkIns" name="Check-ins" fill="#fb923c" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-10 text-[#475569] gap-2"><span className="text-[2rem]">🛎️</span><p>No check-in data</p></div>
                  )}
                </div>

                <div className="bg-[#141720] border border-[#1e293b] rounded-[14px] p-5">
                  <p className="text-[0.85rem] font-semibold text-[#94a3b8] mb-4 uppercase tracking-[0.05em]">Revenue by Room Type</p>
                  {hotel?.revenueByRoomType?.length ? (
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={hotel.revenueByRoomType}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="type" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="revenue" name="Revenue" radius={[4, 4, 0, 0]}>
                          {hotel.revenueByRoomType.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-10 text-[#475569] gap-2"><span className="text-[2rem]">🛏️</span><p>No revenue by room type</p></div>
                  )}
                </div>

                <div className="bg-[#141720] border border-[#1e293b] rounded-[14px] p-5">
                  <p className="text-[0.85rem] font-semibold text-[#94a3b8] mb-4 uppercase tracking-[0.05em]">Room Status Distribution</p>
                  {hotel?.roomStatusPie?.length ? (
                    <ResponsiveContainer width="100%" height={220}>
                      <PieChart margin={{ top: 10, right: 80, bottom: 10, left: 80 }}>
                        <Pie data={hotel.roomStatusPie} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={50} innerRadius={30} label={({ status, count }) => `${status}: ${count}`} fontSize={10}>
                          {hotel.roomStatusPie.map((entry, i) => {
                            const colors = { Available: '#34d399', Occupied: '#ef4444', Cleaning: '#facc15', Maintenance: '#fb923c', Reserved: '#818cf8' };
                            return <Cell key={i} fill={colors[entry.status] || PALETTE[i]} />;
                          })}
                        </Pie>
                        <Tooltip />
                        <Legend iconType="circle" wrapperStyle={{ fontSize: 10, color: '#94a3b8', bottom: -10 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-10 text-[#475569] gap-2"><span className="text-[2rem]">🥧</span><p>No rooms data</p></div>
                  )}
                </div>
              </div>
            </div>

            <div className="h-px bg-gradient-to-r from-transparent via-[#1e293b] to-transparent my-2 mb-9" />

            {/* ════ 4. INVENTORY INSIGHTS ════ */}
            <div className="mb-9">
              <SectionHeader icon="📦" bg="linear-gradient(135deg, #facc15, #f59e0b)" title="Inventory Insights" desc="Stock levels, top consumed ingredients, and waste tracking" />
              <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4 mb-7">
                <KpiCard icon="🧂" value={inventory?.summary?.totalIngredients ?? 0} label="Total Ingredients" accent="linear-gradient(90deg,#94a3b8,#64748b)" />
                <KpiCard icon="⚠️" value={inventory?.summary?.lowStockCount ?? 0} label="Low Stock Alerts" accent="linear-gradient(90deg,#ef4444,#dc2626)" />
                <KpiCard icon="🗑️" value={`${inventory?.summary?.totalWaste ?? 0}`} label="Waste (30 days)" sub={`${inventory?.summary?.wasteEvents ?? 0} events`} accent="linear-gradient(90deg,#fb923c,#f97316)" />
                <KpiCard icon="📊" value={`${inventory?.summary?.totalInventoryValue ?? 0}`} label="Total Stock Units" accent="linear-gradient(90deg,#facc15,#f59e0b)" />
              </div>

              <div className="grid grid-cols-[repeat(auto-fit,minmax(420px,1fr))] gap-[18px]">
                <div className="bg-[#141720] border border-[#1e293b] rounded-[14px] p-5">
                  <p className="text-[0.85rem] font-semibold text-[#94a3b8] mb-4 uppercase tracking-[0.05em]">Top Consumed Ingredients (30 Days)</p>
                  {inventory?.topConsumed?.length ? (
                    <ResponsiveContainer width="100%" height={240}>
                      <BarChart data={inventory.topConsumed} layout="vertical" margin={{ left: 20, right: 30, top: 10, bottom: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                        <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <YAxis type="category" dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} width={150} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="totalConsumed" name="Consumed" radius={[0, 6, 6, 0]}>
                          {inventory.topConsumed.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-10 text-[#475569] gap-2"><span className="text-[2rem]">🧪</span><p>No consumption data</p></div>
                  )}
                </div>

                <div className="bg-[#141720] border border-[#1e293b] rounded-[14px] p-5">
                  <p className="text-[0.85rem] font-semibold text-[#94a3b8] mb-4 uppercase tracking-[0.05em]">Current Stock Levels (Top 12)</p>
                  {inventory?.stockDistribution?.length ? (
                    <ResponsiveContainer width="100%" height={240}>
                      <BarChart data={inventory.stockDistribution}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 9 }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" height={50} />
                        <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="stock" name="Stock" radius={[4, 4, 0, 0]}>
                          {inventory.stockDistribution.map((entry, i) => <Cell key={i} fill={entry.isLow ? '#ef4444' : '#facc15'} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-10 text-[#475569] gap-2"><span className="text-[2rem]">📦</span><p>No stock data</p></div>
                  )}
                </div>

                <div className="bg-[#141720] border border-[#1e293b] rounded-[14px] p-5">
                  <h4 className="text-[0.8rem] font-semibold text-[#94a3b8] uppercase tracking-[0.05em] m-0 mb-4">⚠️ Low Stock Alerts</h4>
                  {inventory?.lowStockItems?.length ? inventory.lowStockItems.map((item, i) => (
                    <div className="flex items-center gap-3 py-[10px] border-b border-[#1e293b] last:border-b-0" key={i}>
                      <div className="w-[26px] h-[26px] rounded-lg bg-gradient-to-br from-[#f59e0b] to-[#ef4444] flex items-center justify-center text-[0.7rem] font-bold text-white shrink-0">{i + 1}</div>
                      <div className="flex-1">
                        <div className="text-[0.85rem] font-semibold text-[#e2e8f0]">{item.name}</div>
                        <div className="text-[0.72rem] text-[#64748b] mt-px">Min: {item.minStockLevel} {item.unit}</div>
                      </div>
                      <div>
                        <span className="text-[0.85rem] font-bold text-[#ef4444]">{item.currentStock} {item.unit}</span>
                      </div>
                    </div>
                  )) : (
                    <div className="flex flex-col items-center justify-center p-10 text-[#475569] gap-2"><span className="text-[2rem]">✅</span><p>All stock levels healthy</p></div>
                  )}
                </div>
              </div>
            </div>

            <div className="h-px bg-gradient-to-r from-transparent via-[#1e293b] to-transparent my-2 mb-9" />

            {/* ════ 5. OPERATIONAL METRICS ════ */}
            <div className="mb-9">
              <SectionHeader icon="⚙️" bg="linear-gradient(135deg, #60a5fa, #3b82f6)" title="Operational Metrics" desc="Efficiency and performance indicators" />
              <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4 mb-7">
                <KpiCard icon="⏱️" value={`${restaurant?.summary?.avgPrepTime ?? 0} min`} label="Avg. Prep Time" accent="linear-gradient(90deg,#fb923c,#f97316)" />
                <KpiCard icon="🍽️" value={restaurant?.summary?.completedOrders ?? 0} label="Orders Fulfilled" accent="linear-gradient(90deg,#34d399,#059669)" />
                <KpiCard icon="🏨" value={`${hotel?.summary?.occupancyRate ?? 0}%`} label="Hotel Occupancy" accent="linear-gradient(90deg,#818cf8,#c084fc)" />
                <KpiCard icon="❌" value={restaurant?.summary?.cancelledOrders ?? 0} label="Order Cancellations" accent="linear-gradient(90deg,#ef4444,#dc2626)" />
              </div>

              <div className="grid grid-cols-[repeat(auto-fit,minmax(420px,1fr))] gap-[18px]">
                {/* Health Check Cards */}
                {[
                  { title: 'Restaurant Health Check', rows: [
                    { label: 'Completion Rate', value: restaurant?.summary?.totalOrders > 0 ? `${Math.round((restaurant.summary.completedOrders / restaurant.summary.totalOrders) * 100)}%` : 'N/A', ok: true },
                    { label: 'Cancellation Rate', value: restaurant?.summary?.totalOrders > 0 ? `${Math.round((restaurant.summary.cancelledOrders / restaurant.summary.totalOrders) * 100)}%` : 'N/A', ok: (restaurant?.summary?.cancelledOrders || 0) < 5 },
                    { label: 'Avg. Prep Time', value: `${restaurant?.summary?.avgPrepTime ?? 0} min`, ok: (restaurant?.summary?.avgPrepTime || 0) < 20 },
                    { label: 'Orders in Period', value: restaurant?.summary?.totalOrders ?? 0, ok: true },
                  ]},
                  { title: 'Hotel Health Check', rows: [
                    { label: 'Occupancy Rate', value: `${hotel?.summary?.occupancyRate ?? 0}%`, ok: (hotel?.summary?.occupancyRate || 0) > 50 },
                    { label: 'Rooms Available', value: hotel?.summary?.availableRooms ?? 0, ok: true },
                    { label: 'Rooms Occupied', value: hotel?.summary?.occupiedRooms ?? 0, ok: true },
                    { label: 'Revenue (Period)', value: fmt(hotel?.summary?.totalRevenue), ok: true },
                  ]},
                  { title: 'Inventory Health Check', rows: [
                    { label: 'Low Stock Items', value: inventory?.summary?.lowStockCount ?? 0, ok: (inventory?.summary?.lowStockCount || 0) === 0 },
                    { label: 'Total Ingredients', value: inventory?.summary?.totalIngredients ?? 0, ok: true },
                    { label: 'Waste Events (30d)', value: inventory?.summary?.wasteEvents ?? 0, ok: (inventory?.summary?.wasteEvents || 0) < 10 },
                    { label: 'Waste Quantity (30d)', value: `${inventory?.summary?.totalWaste ?? 0} units`, ok: (inventory?.summary?.totalWaste || 0) < 50 },
                  ]},
                ].map((card, ci) => (
                  <div key={ci} className="bg-[#141720] border border-[#1e293b] rounded-[14px] p-5">
                    <h4 className="text-[0.8rem] font-semibold text-[#94a3b8] uppercase tracking-[0.05em] m-0 mb-4">{card.title}</h4>
                    {card.rows.map((row, i) => (
                      <div className="flex items-center gap-3 py-[10px] border-b border-[#1e293b] last:border-b-0" key={i}>
                        <div className="flex-1">
                          <div className="text-[0.85rem] font-semibold text-[#e2e8f0]">{row.label}</div>
                        </div>
                        <div className="flex gap-2 items-center">
                          <span className="text-[0.85rem] font-bold text-[#e2e8f0]">{row.value}</span>
                          <span className={`text-[0.7rem] font-semibold px-2 py-[2px] rounded-full border ${row.ok ? 'bg-[rgba(16,185,129,0.15)] text-[#10b981] border-[rgba(16,185,129,0.3)]' : 'bg-[rgba(239,68,68,0.15)] text-[#ef4444] border-[rgba(239,68,68,0.3)]'}`}>{row.ok ? '✓ OK' : '⚠ Review'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

          </>
        )}
      </div>
    </div>
  );
};

export default Analytics;
