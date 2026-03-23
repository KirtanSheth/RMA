import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import BookingModal from '../components/BookingModal';
import api from '../api';
import { toast } from 'react-hot-toast';

const dotColors = { available: 'bg-[#3fb950]', reserved: 'bg-[#d29922]', occupied: 'bg-[#f85149]', cleaning: 'bg-[#58a6ff]', maintenance: 'bg-[#8b949e]' };
const borderColors = { available: 'border-l-[#3fb950]', reserved: 'border-l-[#d29922]', occupied: 'border-l-[#f85149]', cleaning: 'border-l-[#58a6ff]', maintenance: 'border-l-[#8b949e]' };
const pillStyles = {
  available: 'bg-[rgba(63,185,80,0.15)] text-[#3fb950]',
  reserved: 'bg-[rgba(210,153,34,0.15)] text-[#d29922]',
  occupied: 'bg-[rgba(248,81,73,0.15)] text-[#f85149]',
  cleaning: 'bg-[rgba(88,166,255,0.15)] text-[#58a6ff]',
  maintenance: 'bg-[rgba(48,54,61,0.15)] text-[#8b949e]',
};

const RoomDashboard = () => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [showBooking, setShowBooking] = useState(false);
  const [bookingMode, setBookingMode] = useState('Reserve');

  const fetchRooms = async () => {
    try {
      const { data } = await api.get('/hotel/rooms');
      const roomsWithStays = await Promise.all(data.map(async room => {
        if (room.status === 'Occupied') {
          try {
            const { data: stays } = await api.get('/hotel/rooms/' + room._id + '/stay');
            return { ...room, stayId: stays._id, guestName: stays.guestId.name };
          } catch (e) { return room; }
        }
        if (room.status === 'Reserved') {
          try {
             const { data: reservations } = await api.get('/hotel/reservations');
             const res = reservations.find(r => r.roomId === room._id && r.status === 'Confirmed');
             return { ...room, guestName: res?.guestId?.name, reservationId: res?._id, guestId: res?.guestId?._id, expectedCheckOut: res?.checkOutDate };
          } catch (e) { return room; }
        }
        return room;
      }));
      setRooms(roomsWithStays);
    } catch (error) {
      console.error('Error fetching rooms', error);
    }
  };

  useEffect(() => { fetchRooms(); }, []);

  const handleStatusUpdate = async (roomId, newStatus) => {
    try {
      await api.put(`/hotel/rooms/${roomId}/status`, { status: newStatus });
      fetchRooms();
      toast.success('Status updated!');
    } catch (error) { toast.error("Failed to update room status"); }
  };

  const handleConfirmArrival = async (room) => {
    try {
      if (!room.reservationId || !room.guestId) {
        toast.error("Reservation details not found. Check in manually.");
        setSelectedRoom(room); setBookingMode('CheckIn'); setShowBooking(true);
        return;
      }
      await api.post('/hotel/checkin', {
        reservationId: room.reservationId, roomId: room._id, guestId: room.guestId, expectedCheckOut: room.expectedCheckOut
      });
      fetchRooms();
      toast.success('Guest Checked-In Successfully!');
    } catch (error) { toast.error(error.response?.data?.message || 'Failed to confirm arrival'); }
  };

  const status = (s) => s.toLowerCase();

  return (
    <div className="flex w-screen h-screen bg-[#0d1117] text-[#c9d1d9]">
      <Sidebar />
      <div className="flex-1 p-10 overflow-y-auto">
        <header className="flex justify-between items-center border-b border-[#30363d] pb-6 mb-8">
          <h2 className="text-[2rem] m-0 text-white font-['Outfit',sans-serif]">Room Status Dashboard</h2>
          <div className="flex gap-6 font-bold text-[0.9rem]">
            {['Available', 'Reserved', 'Occupied', 'Cleaning', 'Maintenance'].map(s => (
              <div key={s} className="flex items-center gap-2">
                <span className={`w-[10px] h-[10px] rounded-full ${dotColors[s.toLowerCase()]}`}></span> {s}
              </div>
            ))}
          </div>
        </header>

        <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-6">
          {rooms.map(room => (
            <div 
              key={room._id} 
              className={`bg-[#161b22] border border-[#30363d] rounded-xl p-6 relative transition-all duration-200 cursor-pointer hover:-translate-y-[5px] hover:border-[#8b949e] border-l-[5px] ${borderColors[status(room.status)] || ''}`}
              onClick={() => { setSelectedRoom(room); setBookingMode('Reserve'); setShowBooking(true); }}
            >
              <span className={`absolute top-4 right-4 px-[0.6rem] py-[0.3rem] rounded-[20px] text-[0.75rem] font-bold uppercase ${pillStyles[status(room.status)] || ''}`}>{room.status}</span>
              <span className="text-2xl font-bold text-white mb-2 block">No. {room.roomNumber}</span>
              <span className="text-[0.9rem] text-[#8b949e] uppercase tracking-[1px]">{room.type}</span>
              
              <div className="mt-6 flex flex-col gap-2">
                <div className="flex justify-between text-[0.95rem]">
                  <span>Floor:</span>
                  <span>{room.floor}</span>
                </div>
                {(room.status === 'Occupied' || room.status === 'Reserved') && room.guestName && (
                  <div className="flex justify-between text-[0.95rem]">
                    <span>Guest:</span>
                    <span className="text-white font-bold">{room.guestName}</span>
                  </div>
                )}
                
                <div className="grid grid-cols-2 gap-2 mt-4" onClick={(e) => e.stopPropagation()}>
                  {room.status === 'Available' && (
                    <>
                      <button className="w-full bg-[#238636] text-white border-none p-[0.6rem] rounded-md font-bold cursor-pointer text-[0.85rem] transition-colors hover:bg-[#2ea043]" onClick={() => { setSelectedRoom(room); setBookingMode('CheckIn'); setShowBooking(true); }}>Check-In</button>
                      <button className="w-full bg-[#30363d] text-[#8b949e] border-none p-[0.6rem] rounded-md font-bold cursor-pointer text-[0.85rem] transition-colors hover:bg-[#8b949e] hover:text-white" onClick={() => handleStatusUpdate(room._id, 'Maintenance')}>Mark Maint.</button>
                    </>
                  )}
                  {room.status === 'Reserved' && (
                    <>
                      <button className="w-full bg-[#238636] text-white border-none p-[0.6rem] rounded-md font-bold cursor-pointer text-[0.85rem] transition-colors hover:bg-[#2ea043]" onClick={() => handleConfirmArrival(room)}>Confirm Arrival</button>
                      <button className="w-full bg-[rgba(248,81,73,0.1)] text-[#f85149] border border-[rgba(248,81,73,0.4)] p-[0.6rem] rounded-md font-bold cursor-pointer text-[0.85rem] transition-colors hover:bg-[#f85149] hover:text-white" onClick={() => handleStatusUpdate(room._id, 'Available')}>Cancel</button>
                    </>
                  )}
                  {room.status === 'Occupied' && (
                    <button className="w-full col-span-2 bg-[#f85149] text-white border-none p-[0.6rem] rounded-md font-bold cursor-pointer text-[0.85rem] transition-colors hover:bg-[#ff7b72]" onClick={() => navigate(`/hotel/checkout/${room.stayId}`)}>Checkout</button>
                  )}
                  {(room.status === 'Cleaning' || room.status === 'Maintenance') && (
                    <button className="w-full col-span-2 bg-[#21262d] text-white border border-[#30363d] p-[0.6rem] rounded-md font-bold cursor-pointer text-[0.85rem] transition-colors hover:bg-[#30363d]" onClick={() => handleStatusUpdate(room._id, 'Available')}>Mark Ready</button>
                  )}
                </div>
              </div>

              <div className="mt-4 text-[1.2rem] font-bold text-[#58a6ff] text-right">
                ₹{room.pricePerNight} / Night
              </div>
            </div>
          ))}
        </div>

        {showBooking && (
          <BookingModal 
            room={selectedRoom} 
            initialMode={bookingMode}
            onClose={() => setShowBooking(false)} 
            onRefresh={fetchRooms}
          />
        )}
      </div>
    </div>
  );
};

export default RoomDashboard;
