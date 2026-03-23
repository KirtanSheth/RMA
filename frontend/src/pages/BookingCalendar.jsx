import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import BookingModal from '../components/BookingModal';
import api from '../api';

const BookingCalendar = () => {
  const [reservations, setReservations] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showBooking, setShowBooking] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [preSelectedDate, setPreSelectedDate] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);

  const fetchData = async () => {
    try {
      const [{ data: resData }, { data: roomData }] = await Promise.all([
        api.get('/hotel/reservations'),
        api.get('/hotel/rooms')
      ]);
      setReservations(resData);
      setRooms(roomData);
    } catch (error) {
      console.error('Error fetching calendar data', error);
    }
  };

  useEffect(() => { fetchData(); }, [currentMonth]);

  const daysInMonth = (month, year) => new Date(year, month + 1, 0).getDate();
  const month = currentMonth.getMonth();
  const year = currentMonth.getFullYear();
  const daysCount = daysInMonth(month, year);
  const daysArray = Array.from({ length: daysCount }, (_, i) => i + 1);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <div className="flex w-screen h-screen bg-[#0d1117]">
      <Sidebar />
      <div className="flex-1 px-6 py-4 overflow-hidden flex flex-col min-w-0">
        <header className="flex justify-between items-center mb-4 flex-wrap gap-2">
          <div className="flex items-center gap-8">
            <h2 className="text-[1.4rem] text-white m-0">Hotel Booking</h2>
            <div className="flex items-center gap-4 bg-[#161b22] px-4 py-2 rounded-lg border border-[#30363d]">
              <button className="bg-transparent border-none text-[#8b949e] text-[1.2rem] cursor-pointer" onClick={() => setCurrentMonth(new Date(year, month - 1))}>&lt;</button>
              <span className="font-bold text-white min-w-[150px] text-center">{currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}</span>
              <button className="bg-transparent border-none text-[#8b949e] text-[1.2rem] cursor-pointer" onClick={() => setCurrentMonth(new Date(year, month + 1))}>&gt;</button>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="bg-[#238636] text-white border-none px-[1.2rem] py-[0.6rem] rounded-md font-semibold cursor-pointer transition-colors hover:bg-[#2ea043]" onClick={() => { setSelectedRoom(null); setShowBooking(true); }}>
              + New Booking
            </button>
            <div className="flex gap-4">
              <span className="px-[0.8rem] py-[0.3rem] rounded text-[0.8rem] font-bold bg-[#d29922] text-white">Confirmed</span>
              <span className="px-[0.8rem] py-[0.3rem] rounded text-[0.8rem] font-bold bg-[#f85149] text-white">Checked-In</span>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto bg-[#161b22] border border-[#30363d] rounded-xl">
          <table className="w-full border-collapse table-fixed">
            <thead>
              <tr>
                <th className="border border-[#30363d] p-[0.3rem] text-center text-[0.8rem] w-[180px] sticky left-0 bg-[#21262d] z-10 !text-left text-[#58a6ff] font-bold">Room / Date</th>
                {daysArray.map(day => (
                  <th key={day} className="border border-[#30363d] p-[0.3rem] text-center text-[0.75rem] w-8 min-w-[32px] bg-[#21262d] text-[#8b949e]">{day}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rooms.map(room => (
                <tr key={room._id}>
                  <td className="border border-[#30363d] p-[0.3rem] bg-[#161b22] sticky left-0 z-[5] text-white text-[0.9rem]">{room.roomNumber} ({room.type})</td>
                  {daysArray.map(day => {
                    const date = new Date(year, month, day);
                    date.setHours(0, 0, 0, 0);
                    const isPast = date < today;
                    const booking = reservations.find(res => {
                      const start = new Date(res.checkInDate);
                      const end = new Date(res.checkOutDate);
                      return res.roomId === room._id && date >= start && date < end;
                    });

                    const isBooked = !!booking;
                    const statusCls = booking ? booking.status.toLowerCase().replace('-', '') : '';
                    
                    return (
                      <td 
                        key={day} 
                        className={`border border-[#30363d] p-[0.3rem] text-center text-[0.8rem] h-8 ${isPast ? 'bg-[#0a0e14] opacity-40 cursor-default' : isBooked ? 'bg-[#0d1117] cursor-pointer relative hover:bg-[#1c2430]' : 'bg-[#0d1117] cursor-pointer hover:bg-[#161b22]'}`}
                        onClick={() => {
                          if (booking) {
                            setSelectedBooking({ ...booking, roomNumber: room.roomNumber, roomType: room.type });
                          } else if (!isPast) {
                            setSelectedRoom(room);
                            const formattedDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                            setPreSelectedDate(formattedDate);
                            setShowBooking(true);
                          }
                        }}
                      >
                        {booking && (
                          <div className="flex items-center justify-center w-full h-full">
                            <span className={`text-[14px] leading-none ${statusCls === 'confirmed' ? 'text-[#d29922]' : 'text-[#f85149]'}`}>●</span>
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Booking Detail Popup */}
        {selectedBooking && (
          <div className="fixed inset-0 z-[100] bg-black/40 flex items-center justify-center" onClick={() => setSelectedBooking(null)}>
            <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-6 min-w-[280px] max-w-[340px] shadow-[0_16px_48px_rgba(0,0,0,0.6)] z-[101] relative animate-[popupSlideIn_0.2s_ease-out]" onClick={(e) => e.stopPropagation()}>
              <button className="absolute top-[0.6rem] right-[0.8rem] bg-none border-none text-[#8b949e] text-[1.4rem] cursor-pointer leading-none transition-colors hover:text-white" onClick={() => setSelectedBooking(null)}>×</button>
              <h4 className="m-0 mb-4 text-white text-[1.1rem] flex items-center gap-[0.6rem]">Room {selectedBooking.roomNumber} <span className="bg-[#30363d] text-[#8b949e] px-2 py-[0.15rem] rounded text-[0.7rem] font-semibold uppercase">{selectedBooking.roomType}</span></h4>
              <div className="flex flex-col gap-[0.6rem]">
                {[
                  { label: '👤 Guest', value: selectedBooking.guestId?.name || 'N/A' },
                  { label: '📞 Phone', value: selectedBooking.guestId?.phone || 'N/A' },
                  { label: '📅 Check-In', value: new Date(selectedBooking.checkInDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) },
                  { label: '📅 Check-Out', value: new Date(selectedBooking.checkOutDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) },
                  { label: '👥 Guests', value: selectedBooking.numberOfGuests || 1 },
                ].map((row, i) => (
                  <div key={i} className="flex justify-between items-center py-[0.4rem] border-b border-[#21262d] last:border-b-0">
                    <span className="text-[#8b949e] text-[0.85rem]">{row.label}</span>
                    <span className="text-white font-semibold text-[0.9rem]">{row.value}</span>
                  </div>
                ))}
                <div className="flex justify-between items-center py-[0.4rem]">
                  <span className="text-[#8b949e] text-[0.85rem]">📋 Status</span>
                  <span className={`px-[0.6rem] py-[0.2rem] rounded text-[0.75rem] font-bold ${
                    selectedBooking.status.toLowerCase().replace('-', '') === 'confirmed' 
                      ? 'bg-[rgba(210,153,34,0.2)] text-[#d29922]' 
                      : 'bg-[rgba(248,81,73,0.2)] text-[#f85149]'
                  }`}>{selectedBooking.status}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {showBooking && (
          <BookingModal 
            room={selectedRoom} 
            initialDate={preSelectedDate}
            onClose={() => { setShowBooking(false); setSelectedRoom(null); setPreSelectedDate(''); }} 
            onRefresh={fetchData}
          />
        )}
      </div>
    </div>
  );
};

export default BookingCalendar;
