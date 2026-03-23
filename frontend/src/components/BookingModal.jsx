import React, { useState, useEffect } from 'react';
import api from '../api';
import { toast } from 'react-hot-toast';

const BookingModal = ({ room, initialDate, initialMode = 'Reserve', onClose, onRefresh }) => {
  const [guestData, setGuestData] = useState({ name: '', phone: '', email: '', idProof: '' });
  const [bookingData, setBookingData] = useState({ checkInDate: initialDate || '', checkOutDate: '', numberOfGuests: 1 });
  const [selectedRoomId, setSelectedRoomId] = useState(room?._id || '');
  const [rooms, setRooms] = useState([]);
  const [isCheckIn, setIsCheckIn] = useState(initialMode === 'CheckIn');

  useEffect(() => {
    if (!room) {
      const fetchRooms = async () => {
        const { data } = await api.get('/hotel/rooms');
        setRooms(data);
      };
      fetchRooms();
    }
  }, [room]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isCheckIn) {
        const targetRoomId = room ? room._id : selectedRoomId;
        const { data: guest } = await api.post('/hotel/reservations', {
           guestData, roomId: targetRoomId, checkInDate: new Date(), checkOutDate: bookingData.checkOutDate, numberOfGuests: bookingData.numberOfGuests
        });
        await api.post('/hotel/checkin', {
           reservationId: guest._id, roomId: targetRoomId, guestId: guest.guestId, expectedCheckOut: bookingData.checkOutDate
        });
      } else {
        await api.post('/hotel/reservations', {
          guestData, roomId: selectedRoomId, checkInDate: bookingData.checkInDate, checkOutDate: bookingData.checkOutDate, numberOfGuests: bookingData.numberOfGuests
        });
      }
      toast.success(isCheckIn ? 'Checked-In Successfully!' : 'Reservation Created!');
      onRefresh();
      onClose();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Action failed');
    }
  };

  const inputCls = "w-full bg-[#0d1117] border border-[#30363d] text-white px-[0.8rem] py-[0.6rem] rounded-md mb-[0.6rem] box-border font-[inherit]";

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[1000] p-8">
      <div className="bg-[#161b22] border border-[#30363d] rounded-xl px-8 py-6 w-[500px] max-w-[90vw] max-h-[85vh] overflow-y-auto shadow-[0_10px_40px_rgba(0,0,0,0.6)] text-[#c9d1d9]">
        <div className="flex justify-between items-center mb-[1.2rem] border-b border-[#30363d] pb-[0.8rem]">
          <h3 className="m-0 text-[1.4rem] text-white">
            {room ? `Room ${room.roomNumber}` : 'New Reservation'}
            {isCheckIn && ' - Check-In'}
          </h3>
          <button className="bg-none border-none text-[#8b949e] text-[1.8rem] cursor-pointer" onClick={onClose}>&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-[1.2rem]">
          <div>
            <h4 className="m-0 mb-4 text-[#58a6ff] text-[0.9rem] uppercase tracking-[1px]">Guest Details</h4>
            <input type="text" placeholder="Full Name" required value={guestData.name} onChange={e => setGuestData({...guestData, name: e.target.value})} className={inputCls} />
            <input type="text" placeholder="Phone Number" required value={guestData.phone} onChange={e => setGuestData({...guestData, phone: e.target.value})} className={inputCls} />
            <input type="email" placeholder="Email (Optional)" value={guestData.email} onChange={e => setGuestData({...guestData, email: e.target.value})} className={inputCls} />
            <input type="text" placeholder="ID Proof (Passport/National ID)" value={guestData.idProof} onChange={e => setGuestData({...guestData, idProof: e.target.value})} className={inputCls} />
          </div>

          <div>
            <h4 className="m-0 mb-4 text-[#58a6ff] text-[0.9rem] uppercase tracking-[1px]">Stay Details</h4>
            {!room && (
              <div className="mb-[0.6rem]">
                <label className="block text-[0.85rem] text-[#8b949e] mb-[0.4rem]">Select Room</label>
                <select required value={selectedRoomId} onChange={e => setSelectedRoomId(e.target.value)} className={inputCls}>
                  <option value="">-- Select Room --</option>
                  {rooms.map(r => <option key={r._id} value={r._id}>Room {r.roomNumber} ({r.type})</option>)}
                </select>
              </div>
            )}
            {!isCheckIn && (
              <div className="mb-[0.6rem]">
                <label className="block text-[0.85rem] text-[#8b949e] mb-[0.4rem]">Check-In Date</label>
                <input type="date" required value={bookingData.checkInDate} onChange={e => setBookingData({...bookingData, checkInDate: e.target.value})} className={inputCls} />
              </div>
            )}
            <div className="mb-[0.6rem]">
              <label className="block text-[0.85rem] text-[#8b949e] mb-[0.4rem]">{isCheckIn ? 'Expected Checkout' : 'Check-Out Date'}</label>
              <input type="date" required value={bookingData.checkOutDate} onChange={e => setBookingData({...bookingData, checkOutDate: e.target.value})} className={inputCls} />
            </div>
            <div className="mb-[0.6rem]">
              <label className="block text-[0.85rem] text-[#8b949e] mb-[0.4rem]">Number of Guests</label>
              <input type="number" min="1" required value={bookingData.numberOfGuests} onChange={e => setBookingData({...bookingData, numberOfGuests: e.target.value})} className={inputCls} />
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-4">
            <div className="flex bg-[#0d1117] p-[0.3rem] rounded-lg border border-[#30363d]">
               <button type="button" className={`flex-1 bg-transparent border-none text-[#8b949e] p-[0.6rem] rounded-md cursor-pointer font-bold ${!isCheckIn ? 'bg-[#21262d] !text-white' : ''}`} onClick={() => setIsCheckIn(false)}>Reserve</button>
               <button type="button" className={`flex-1 bg-transparent border-none text-[#8b949e] p-[0.6rem] rounded-md cursor-pointer font-bold ${isCheckIn ? 'bg-[#21262d] !text-white' : ''}`} onClick={() => setIsCheckIn(true)}>Direct Check-In</button>
            </div>
            <button type="submit" className="bg-[#238636] text-white border-none p-[0.8rem] rounded-lg font-bold text-base cursor-pointer transition-colors hover:bg-[#2ea043]">
              {isCheckIn ? 'Confirm Check-In' : 'Save Reservation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;
