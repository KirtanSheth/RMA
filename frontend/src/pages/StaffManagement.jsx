import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../api';
import { toast } from 'react-hot-toast';

const StaffManagement = () => {
  const [activeTab, setActiveTab] = useState('attendance');
  const [staff, setStaff] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);

  // New Shift Modal
  const [showShiftModal, setShowShiftModal] = useState(false);
  const [shiftData, setShiftData] = useState({ staffId: '', date: '', startTime: '', endTime: '', role: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [staffRes, attRes, shiftsRes] = await Promise.all([
        api.get('/staff'),
        api.get('/staff/attendance'),
        api.get('/staff/shifts')
      ]);
      setStaff(staffRes.data);
      setAttendance(attRes.data);
      setShifts(shiftsRes.data);
    } catch (err) {
      toast.error('Failed to load staff data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleClockIn = async (staffId) => {
    try {
      await api.post('/staff/attendance/clock-in', { staffId });
      toast.success('Clocked in successfully');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error clocking in');
    }
  };

  const handleClockOut = async (staffId) => {
    try {
      await api.post('/staff/attendance/clock-out', { staffId });
      toast.success('Clocked out successfully');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error clocking out');
    }
  };

  const handleCreateShift = async (e) => {
    e.preventDefault();
    try {
      await api.post('/staff/shifts', shiftData);
      toast.success('Shift created');
      setShowShiftModal(false);
      fetchData();
    } catch (err) {
      toast.error('Failed to create shift');
    }
  };

  const tabBtnCls = (tab) => `bg-transparent border border-[#30363d] text-[#8b949e] px-6 py-3 rounded-lg cursor-pointer font-semibold transition-all duration-200 hover:text-white ${activeTab === tab ? 'bg-[#1f6feb] !text-white !border-[#1f6feb] shadow-lg' : ''}`;

  if (loading) {
    return (
      <div className="flex w-screen h-screen bg-[#0d1117] text-[#c9d1d9]">
        <Sidebar />
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="w-12 h-12 border-4 border-[#30363d] border-t-[#58a6ff] rounded-full animate-spin mb-4"></div>
          <h2 className="text-[#8b949e]">Loading Staff Data...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-screen h-screen bg-[#0d1117] text-[#c9d1d9] text-left">
      <Sidebar />
      <div className="flex-1 p-10 overflow-y-auto">
        <header className="mb-10 border-b border-[#30363d] pb-6 flex justify-between items-end">
          <div>
            <h2 className="text-[2.2rem] m-0 mb-6 text-white font-['Outfit',sans-serif]">Staff Management</h2>
            <div className="flex gap-4">
              <button className={tabBtnCls('attendance')} onClick={() => setActiveTab('attendance')}>⏱️ Attendance</button>
              <button className={tabBtnCls('shifts')} onClick={() => setActiveTab('shifts')}>📅 Shift Scheduling</button>
            </div>
          </div>
          {activeTab === 'shifts' && (
            <button className="bg-[#238636] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#2ea043]" onClick={() => setShowShiftModal(true)}>
              + Assign Shift
            </button>
          )}
        </header>

        {activeTab === 'attendance' && (
          <div className="bg-[#161b22] rounded-xl overflow-hidden shadow-lg border border-[#30363d]">
             <table className="w-full border-collapse">
              <thead>
                <tr className="bg-[#21262d]">
                  <th className="p-4 text-left text-[#8b949e] font-semibold text-sm uppercase">Staff Name</th>
                  <th className="p-4 text-left text-[#8b949e] font-semibold text-sm uppercase">Role</th>
                  <th className="p-4 text-left text-[#8b949e] font-semibold text-sm uppercase">Clock In</th>
                  <th className="p-4 text-left text-[#8b949e] font-semibold text-sm uppercase">Clock Out</th>
                  <th className="p-4 text-left text-[#8b949e] font-semibold text-sm uppercase">Quick Action</th>
                </tr>
              </thead>
              <tbody>
                {staff.map(user => {
                  const todayAtt = attendance.find(a => a.staffId?._id === user._id && new Date(a.date).toDateString() === new Date().toDateString());
                  return (
                    <tr key={user._id} className="border-t border-[#30363d] hover:bg-[#1c2128]">
                      <td className="p-4 font-semibold text-white">{user.name}</td>
                      <td className="p-4 text-[#8b949e] capitalize">{user.role.replace('_', ' ')}</td>
                      <td className="p-4 text-[#3fb950] font-medium">{todayAtt?.clockIn ? new Date(todayAtt.clockIn).toLocaleTimeString() : '--'}</td>
                      <td className="p-4 text-[#f85149] font-medium">{todayAtt?.clockOut ? new Date(todayAtt.clockOut).toLocaleTimeString() : '--'}</td>
                      <td className="p-4">
                        {!todayAtt?.clockIn ? (
                          <button onClick={() => handleClockIn(user._id)} className="bg-[#238636] text-white px-4 py-2 rounded font-semibold text-sm hover:bg-[#2ea043]">Clock In</button>
                        ) : !todayAtt?.clockOut ? (
                          <button onClick={() => handleClockOut(user._id)} className="bg-[#da3633] text-white px-4 py-2 rounded font-semibold text-sm hover:bg-[#f85149]">Clock Out</button>
                        ) : (
                          <span className="text-[#8b949e] italic">Completed</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'shifts' && (
          <div className="bg-[#161b22] rounded-xl overflow-hidden shadow-lg border border-[#30363d]">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-[#21262d]">
                  <th className="p-4 text-left text-[#8b949e] font-semibold text-sm uppercase">Date</th>
                  <th className="p-4 text-left text-[#8b949e] font-semibold text-sm uppercase">Staff Member</th>
                  <th className="p-4 text-left text-[#8b949e] font-semibold text-sm uppercase">Assigned Role</th>
                  <th className="p-4 text-left text-[#8b949e] font-semibold text-sm uppercase">Time</th>
                </tr>
              </thead>
              <tbody>
                {shifts.map(s => (
                  <tr key={s._id} className="border-t border-[#30363d] hover:bg-[#1c2128]">
                    <td className="p-4 font-medium text-[#c9d1d9]">{new Date(s.date).toLocaleDateString()}</td>
                    <td className="p-4 font-semibold text-white">{s.staffId?.name}</td>
                    <td className="p-4 text-[#58a6ff] capitalize">{s.role}</td>
                    <td className="p-4">{s.startTime} - {s.endTime}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showShiftModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100]">
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-8 w-[400px]">
            <h3 className="text-xl text-white font-semibold mb-6 m-0">Assign Shift</h3>
            <form onSubmit={handleCreateShift} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm text-[#8b949e] mb-1">Staff Member</label>
                <select required value={shiftData.staffId} onChange={e => setShiftData({...shiftData, staffId: e.target.value})} className="w-full bg-[#0d1117] border border-[#30363d] text-white p-3 rounded-lg focus:border-[#58a6ff] outline-none">
                  <option value="">Select Staff...</option>
                  {staff.map(u => <option key={u._id} value={u._id}>{u.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-[#8b949e] mb-1">Date</label>
                <input required type="date" value={shiftData.date} onChange={e => setShiftData({...shiftData, date: e.target.value})} className="w-full bg-[#0d1117] border border-[#30363d] text-[#8b949e] p-3 rounded-lg focus:border-[#58a6ff] outline-none" />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm text-[#8b949e] mb-1">Start Time</label>
                  <input required type="time" value={shiftData.startTime} onChange={e => setShiftData({...shiftData, startTime: e.target.value})} className="w-full bg-[#0d1117] border border-[#30363d] text-[#8b949e] p-3 rounded-lg focus:border-[#58a6ff] outline-none" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm text-[#8b949e] mb-1">End Time</label>
                  <input required type="time" value={shiftData.endTime} onChange={e => setShiftData({...shiftData, endTime: e.target.value})} className="w-full bg-[#0d1117] border border-[#30363d] text-[#8b949e] p-3 rounded-lg focus:border-[#58a6ff] outline-none" />
                </div>
              </div>
              <div>
                 <label className="block text-sm text-[#8b949e] mb-1">Role for this shift</label>
                 <input required type="text" value={shiftData.role} onChange={e => setShiftData({...shiftData, role: e.target.value})} className="w-full bg-[#0d1117] border border-[#30363d] text-white p-3 rounded-lg focus:border-[#58a6ff] outline-none" placeholder="e.g. Waiter" />
              </div>
              <div className="flex gap-4 mt-4">
                <button type="button" onClick={() => setShowShiftModal(false)} className="flex-1 bg-transparent border border-[#30363d] text-[#c9d1d9] p-3 rounded-lg hover:bg-[#21262d]">Cancel</button>
                <button type="submit" className="flex-1 bg-[#238636] text-white border-none p-3 rounded-lg font-semibold hover:bg-[#2ea043]">Assign Shift</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffManagement;
