import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import api from '../api';

const CheckoutPage = () => {
  const { stayId } = useParams();
  const navigate = useNavigate();
  const [billing, setBilling] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('Cash');

  useEffect(() => {
    const fetchBilling = async () => {
      try {
        const { data } = await api.get(`/hotel/billing/${stayId}`);
        setBilling(data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchBilling();
  }, [stayId]);

  const handleCheckout = async () => {
    try {
      await api.post('/hotel/checkout', { stayId, paymentMethod, amountPaid: billing.grandTotal });
      alert('Checkout completed! Room status updated to Cleaning.');
      navigate('/hotel/rooms');
    } catch (error) {
      console.error(error);
      alert('Checkout failed');
    }
  };

  if (!billing) return <div className="flex items-center justify-center h-screen bg-[#0d1117] text-[#c9d1d9]">Loading billing details...</div>;

  return (
    <div className="flex w-screen h-screen bg-[#0d1117] text-[#c9d1d9]">
      <Sidebar />
      <div className="flex-1 p-12 max-w-[900px] mx-auto">
        <header className="mb-8 border-b border-[#30363d] pb-6">
          <h2 className="text-[2.5rem] text-white m-0 mb-2">Guest Checkout</h2>
          <p>Final Invoice for {billing.stay.guestId.name} - Room {billing.stay.roomId.roomNumber}</p>
        </header>

        <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-8 shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
          <div className="mb-8 border-b border-[#30363d] pb-6">
            <h3 className="text-[1.1rem] text-[#58a6ff] m-0 mb-4 uppercase">🏨 Room Charges</h3>
            <div className="flex justify-between mb-[0.8rem] text-base">
              <span>Room Type: {billing.stay.roomId.type}</span>
              <span>₹{billing.stay.roomId.pricePerNight} / Night</span>
            </div>
            <div className="flex justify-between mt-4 font-bold text-white border-t border-dashed border-[#30363d] pt-[0.8rem]">
              <span>Subtotal (Duration: Calculated)</span>
              <span>₹{billing.roomCost.toFixed(2)}</span>
            </div>
          </div>

          <div className="mb-8 border-b border-[#30363d] pb-6">
            <h3 className="text-[1.1rem] text-[#58a6ff] m-0 mb-4 uppercase">🍴 Restaurant & Room Service</h3>
            {billing.orders.length > 0 ? (
              billing.orders.map(order => (
                <div key={order._id} className="flex justify-between mb-[0.8rem] text-base">
                  <span>Order #{order._id.slice(-6)}</span>
                  <span>₹{order.total.toFixed(2)}</span>
                </div>
              ))
            ) : (
              <p className="text-[#8b949e]">No restaurant charges found.</p>
            )}
            <div className="flex justify-between mt-4 font-bold text-white border-t border-dashed border-[#30363d] pt-[0.8rem]">
              <span>Restaurant Total</span>
              <span>₹{billing.orderTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="bg-[rgba(35,134,54,0.1)] p-6 rounded-lg border border-[rgba(35,134,54,0.3)]">
            <div className="flex justify-between">
              <span className="text-2xl font-bold text-white">Grand Total</span>
              <span className="text-[2rem] font-bold text-[#3fb950]">₹{billing.grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-end gap-8">
           <div className="flex-1">
             <label className="block mb-2 text-[#8b949e]">Payment Method</label>
             <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} className="w-full bg-[#0d1117] border border-[#30363d] text-white p-[0.8rem] rounded-lg text-base">
               <option value="Cash">Cash</option>
               <option value="Card">Card</option>
               <option value="UPI">UPI</option>
             </select>
           </div>
           <button className="flex-[2] bg-[#1f6feb] text-white border-none p-4 rounded-lg font-bold text-[1.1rem] cursor-pointer shadow-[0_4px_15px_rgba(31,111,235,0.3)] hover:bg-[#388bfd]" onClick={handleCheckout}>
             Complete Checkout & Print Receipt
           </button>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
