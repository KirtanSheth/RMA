import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../api';
import { toast } from 'react-hot-toast';

const MOCK_CATEGORIES = ['All', 'Starters', 'Main Course', 'Drinks', 'Desserts'];

const POS = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Data retrieved from Backend
  const [menu, setMenu] = useState([]);
  const [tables, setTables] = useState([]);
  const [rooms, setRooms] = useState([]);
  
  // UI State
  const [selectedTable, setSelectedTable] = useState(null);
  const [selectedStay, setSelectedStay] = useState(null);
  const [orderItems, setOrderItems] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [sending, setSending] = useState(false);

  const handleDiscountChange = (val) => {
    // Bug 4: Reject negative values
    let numericVal = Math.max(0, Number(val));
    // Bug 5: Cap at subtotal
    const currentSubtotal = orderItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
    if (numericVal > currentSubtotal) {
      numericVal = currentSubtotal;
    }
    setDiscount(numericVal);
  };
  
  // Payment Modal
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Cash');

  // Load Data
  const fetchData = async () => {
    try {
      const [{ data: menuData }, { data: tablesData }, { data: roomsData }] = await Promise.all([
        api.get('/menu'),
        api.get('/tables'),
        api.get('/hotel/rooms')
      ]);
      setMenu(menuData);
      setTables(tablesData);
      setRooms(roomsData);
    } catch (err) {
      console.error('Failed to load data:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter Menu
  const filteredMenu = menu.filter(item => {
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Table Selection & Order Loading
  const handleSelectTable = async (table) => {
    setSelectedTable(table);
    setSelectedStay(null);
    setDiscount(0);
    
    if (table.activeOrderId) {
      setOrderItems(table.activeOrderId.items.map(item => ({
        id: item._id,
        menuId: item.menuItem,
        name: item.name,
        price: item.price,
        qty: item.quantity,
        kitchenStatus: item.kitchenStatus
      })));
      setDiscount(table.activeOrderId.discount || 0);
    } else {
      setOrderItems([]);
    }
  };

  const handleSelectRoom = async (room) => {
    if (room.status !== 'Occupied') return toast.error("Select an occupied room for billing.");
    try {
      const { data: stay } = await api.get(`/hotel/rooms/${room._id}/stay`);
      setSelectedStay(stay);
      setSelectedTable(null);
      setDiscount(0);

      const { data: orders } = await api.get(`/orders/stay/${stay._id}`);
      const combinedItems = [];
      orders.forEach(order => {
        if (order.status !== 'Cancelled') {
          order.items.forEach(item => {
            combinedItems.push({
              id: item._id,
              menuId: item.menuItem,
              name: item.name,
              price: item.price,
              qty: item.quantity,
              kitchenStatus: item.kitchenStatus
            });
          });
        }
      });
      setOrderItems(combinedItems);
    } catch (err) {
      toast.error("Failed to fetch room stay details");
    }
  };

  // Add Item
  const handleAddItem = (menuItem) => {
    if (!selectedTable && !selectedStay) return toast.error("Please select a table or room first.");
    
    setOrderItems((prev) => {
      const existingIdx = prev.findIndex((i) => i.menuId === menuItem._id && (!i.kitchenStatus || i.kitchenStatus === 'Pending'));

      if (existingIdx >= 0) {
        const copy = [...prev];
        copy[existingIdx].qty += 1;
        return copy;
      }
      
      return [...prev, {
        id: Math.random().toString(),
        menuId: menuItem._id,
        name: menuItem.name,
        price: menuItem.price,
        qty: 1,
        kitchenStatus: 'Pending'
      }];
    });
  };

  // Update Qty
  const handleUpdateQty = (localId, delta) => {
    setOrderItems((prev) => prev.map((item) => {
      if (item.kitchenStatus === 'Preparing' || item.kitchenStatus === 'Ready' || item.kitchenStatus === 'Completed') return item;
      
      const matchId = item.id || item._id;
      if (matchId === localId) {
        const newQty = item.qty + delta;
        return newQty > 0 ? { ...item, qty: newQty } : item;
      }
      return item;
    }));
  };

  // Remove Item
  const handleRemoveItem = (localId) => {
    setOrderItems((prev) => prev.filter((item) => {
      const matchId = item.id || item._id;
      if (matchId === localId && (item.kitchenStatus === 'Preparing' || item.kitchenStatus === 'Ready' || item.kitchenStatus === 'Completed')) {
        toast.error("Cannot remove items already sent to kitchen. Must be voided by manager.");
        return true; 
      }
      return matchId !== localId;
    }));
  };

  // Calculations
  const subtotal = orderItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
  const taxableAmount = Math.max(0, subtotal - discount);
  const tax = taxableAmount * 0.08; 
  const total = taxableAmount + tax;

  // SEND TO KITCHEN
  const handleSendToKitchen = async () => {
    if (!selectedTable && !selectedStay) return;
    setSending(true);
    try {
      const payloadItems = orderItems
        .filter(item => !item.kitchenStatus || item.kitchenStatus === 'Pending')
        .map(item => ({
          menuItem: item.menuId,
          name: item.name,
          quantity: item.qty,
          price: item.price
        }));

      if (payloadItems.length === 0) {
        toast.error("No new items to send to kitchen.");
        return;
      }

      await api.post('/orders/kitchen', {
        tableId: selectedTable?._id,
        stayId: selectedStay?._id,
        items: payloadItems,
        subtotal: payloadItems.reduce((a, b) => a + (b.price * b.quantity), 0),
        tax: payloadItems.reduce((a, b) => a + (b.price * b.quantity), 0) * 0.08,
        total: (payloadItems.reduce((a, b) => a + (b.price * b.quantity), 0) * 1.08)
      });
      
      toast.success(selectedStay ? "Room Service Order sent to Kitchen!" : "Order sent to Kitchen!");
      
      if (selectedStay) {
        const roomObj = rooms.find(r => r._id === (typeof selectedStay.roomId === 'object' ? selectedStay.roomId._id : selectedStay.roomId));
        if (roomObj) await handleSelectRoom(roomObj);
      } else {
        setOrderItems(prev => prev.map(item => 
          (item.kitchenStatus === 'Pending' || !item.kitchenStatus)
            ? { ...item, kitchenStatus: 'Preparing' }
            : item
        ));
      }

      await fetchData();
      
      // Reset POS after successfully sending to kitchen (Improvement)
      setOrderItems([]);
      setDiscount(0);
      setSelectedTable(null);
      setSelectedStay(null);
    } catch (err) {
      console.error(err);
      const errorMsg = err.response?.data?.message || "Failed to send order.";
      toast.error(`⚠️ ${errorMsg}`);
    } finally {
      setSending(false);
    }
  };

  // COMPLETE PAYMENT
  const handleCompletePayment = async () => {
    if (!selectedTable || !selectedTable.activeOrderId) return;
    try {
      await api.post('/orders/pay', {
        tableId: selectedTable._id,
        method: paymentMethod,
        amount: total,
      });
      toast.success("Payment Successful!");
      setShowPaymentModal(false);
      await fetchData();
      setSelectedTable(null);
      setOrderItems([]);
    } catch (err) {
      console.error(err);
      toast.error("Payment failed.");
    }
  };

  const getTableStatusClasses = (status) => {
    const base = 'aspect-square flex items-center justify-center rounded-lg cursor-pointer font-bold border-2';
    switch (status.toLowerCase()) {
      case 'available': return `${base} bg-[rgba(46,160,67,0.15)] text-[#3fb950] border-[rgba(46,160,67,0.4)]`;
      case 'occupied': return `${base} bg-[rgba(248,81,73,0.15)] text-[#ff7b72] border-[rgba(248,81,73,0.4)]`;
      case 'reserved': return `${base} bg-[rgba(210,153,34,0.15)] text-[#e3b341] border-[rgba(210,153,34,0.4)]`;
      default: return `${base} border-transparent`;
    }
  };

  return (
    <div className="flex w-screen h-screen overflow-hidden text-left">
      <Sidebar />
      <div className="flex-1 flex bg-[#0d1117] p-4 gap-4 min-w-0 overflow-hidden">
        
        {/* LEFT PANEL */}
        <div className="flex-[5] bg-[#161b22] border border-[#30363d] rounded-xl flex flex-col overflow-hidden min-w-0 p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="m-0 text-2xl">Menu</h2>
            <input 
              type="text" 
              placeholder="Search items..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[#0d1117] border border-[#30363d] text-[#c9d1d9] px-4 py-2 rounded-lg w-[200px] focus:outline-none focus:border-[#58a6ff]"
            />
          </div>
          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {MOCK_CATEGORIES.map(cat => (
              <button 
                key={cat} 
                className={`px-4 py-2 rounded-[20px] cursor-pointer whitespace-nowrap transition-all duration-200 border ${activeCategory === cat ? 'bg-[rgba(88,166,255,0.1)] text-[#58a6ff] border-[#58a6ff]' : 'bg-[#21262d] border-[#30363d] text-[#8b949e] hover:bg-[#30363d] hover:text-[#c9d1d9]'}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-4 overflow-y-auto flex-1 pr-2 scrollbar-thin scrollbar-thumb-[#30363d]">
            {filteredMenu.map(item => (
              <div key={item._id} className="group bg-[#0d1117] border border-[#30363d] rounded-[10px] p-4 cursor-pointer relative transition-transform duration-100 min-h-[100px] flex flex-col justify-center active:scale-95" onClick={() => handleAddItem(item)}>
                <h4 className="m-0 mb-2 text-base text-[#c9d1d9]">{item.name}</h4>
                <p className="m-0 font-semibold text-[#58a6ff]">₹{item.price.toFixed(2)}</p>
                <div className="absolute inset-0 bg-[rgba(88,166,255,0.2)] text-[#58a6ff] flex items-center justify-center font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-[10px]">+ Add</div>
              </div>
            ))}
          </div>
        </div>

        {/* CENTER PANEL */}
        <div className="flex-[3] bg-[#161b22] border border-[#30363d] rounded-xl flex flex-col overflow-hidden min-w-0 p-4">
          <div className="flex justify-between items-center mb-4 pb-4 border-b border-[#30363d]">
            <h2 className="m-0 text-[1.2rem] text-white">Current Order</h2>
            {selectedTable && <span className="text-[#58a6ff]">Table {selectedTable.number}</span>}
            {selectedStay && <span className="text-[#ff7b72]">Room {selectedStay.roomId?.roomNumber} - {selectedStay.guestId?.name}</span>}
          </div>
          <div className="flex-1 overflow-y-auto flex flex-col gap-2">
            {!selectedTable && !selectedStay ? (
                <div className="m-auto text-[#8b949e] italic">Select a table or room to begin</div>
            ) : orderItems.filter(i => !i.kitchenStatus || i.kitchenStatus === 'Pending').length === 0 ? (
              <div className="m-auto text-[#8b949e] italic">Add items to order</div>
            ) : (
              orderItems
                .filter(item => !item.kitchenStatus || item.kitchenStatus === 'Pending')
                .map((item) => (
                <div key={item.id} className="bg-[#0d1117] p-3 rounded-lg border border-[#30363d]">
                  <div className="flex justify-between mb-2">
                    <span className="font-semibold">
                      {item.name} 
                      <small className="ml-2 text-[#e3b341]">
                        [⏳ Pending]
                      </small>
                    </span>
                    <span className="text-[#8b949e]">₹{(item.price * item.qty).toFixed(2)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="bg-[#21262d] border border-[#30363d] text-[#c9d1d9] w-7 h-7 rounded-[5px] cursor-pointer flex items-center justify-center hover:bg-[#30363d]" onClick={() => handleUpdateQty(item.id || item._id, -1)} disabled={item.kitchenStatus && item.kitchenStatus !== 'Pending'}>-</button>
                    <span className="w-[30px] text-center">{item.qty}</span>
                    <button className="bg-[#21262d] border border-[#30363d] text-[#c9d1d9] w-7 h-7 rounded-[5px] cursor-pointer flex items-center justify-center hover:bg-[#30363d]" onClick={() => handleUpdateQty(item.id || item._id, 1)} disabled={item.kitchenStatus && item.kitchenStatus !== 'Pending'}>+</button>
                    <button className="bg-[#21262d] border border-[#30363d] text-[#f85149] w-7 h-7 rounded-[5px] cursor-pointer flex items-center justify-center ml-auto hover:bg-[rgba(248,81,73,0.1)]" onClick={() => handleRemoveItem(item.id || item._id)}>×</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="flex-[3] bg-[#161b22] border border-[#30363d] rounded-xl flex flex-col overflow-hidden min-w-0 min-h-0">
          <div className="p-4 border-b border-[#30363d] flex-1 min-h-0 overflow-y-auto">
            <div>
              <h3>Table Map</h3>
              <div className="grid grid-cols-5 gap-2">
                {tables.map(t => (
                  <div 
                    key={t._id} 
                    className={`${getTableStatusClasses(t.status)} ${selectedTable?._id === t._id ? 'border-[#58a6ff] shadow-[0_0_10px_rgba(88,166,255,0.5)]' : ''}`}
                    onClick={() => handleSelectTable(t)}
                  >
                    <span className="font-bold">T{t.number}</span>
                  </div>
                ))}
              </div>

              <h3 className="mt-8">Room Map</h3>
              <div className="grid grid-cols-5 gap-2">
                {rooms.map(r => (
                  <div 
                    key={r._id} 
                    className={`${getTableStatusClasses(r.status)} ${selectedStay?.roomId?._id === r._id ? 'border-[#58a6ff] shadow-[0_0_10px_rgba(88,166,255,0.5)]' : ''}`}
                    onClick={() => handleSelectRoom(r)}
                  >
                    <span className="font-bold">R{r.roomNumber}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="p-4 flex flex-col flex-shrink-0 border-t border-[#30363d] bg-[#161b22] shadow-[0_-8px_24px_rgba(0,0,0,0.2)]">
            <div className="flex justify-between mb-2 text-[#8b949e]">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between mb-2 text-[#8b949e]">
              <span>Tax (8%)</span>
              <span>₹{tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between mb-2 text-[#8b949e] items-center">
              <span>Discount</span>
              <input type="number" value={discount} onChange={(e) => handleDiscountChange(e.target.value)} className="w-[60px] bg-[#0d1117] border border-[#30363d] text-[#c9d1d9] px-2 py-[0.2rem] rounded text-right" />
            </div>
            <div className="flex justify-between mt-4 pt-4 border-t border-dashed border-[#30363d] text-2xl font-bold text-white">
              <span>Total</span>
              <span>₹{total > 0 ? total.toFixed(2) : '0.00'}</span>
            </div>

            <div className="flex flex-col gap-2 mt-6">
              <button 
                className="p-4 rounded-lg font-bold text-base cursor-pointer border-none transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed bg-[#238636] text-white flex items-center justify-center gap-2" 
                onClick={handleSendToKitchen} 
                disabled={sending || orderItems.filter(i => !i.kitchenStatus || i.kitchenStatus === 'Pending').length === 0}
              >
                {sending && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>}
                {selectedStay ? 'Send & Charge to Room' : 'Send to Kitchen'}
              </button>
              {selectedStay ? (
                <button className="p-4 rounded-lg font-bold text-base cursor-not-allowed border-none bg-[#30363d] text-[#8b949e] opacity-50" disabled title="Room Service is paid at Hotel Checkout.">
                  Billed at Checkout
                </button>
              ) : (
                <button className="p-5 rounded-lg font-bold text-lg cursor-pointer border-none transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-br from-[#58a6ff] to-[#1f6feb] text-white" onClick={() => setShowPaymentModal(true)} disabled={orderItems.length === 0 || !selectedTable?.activeOrderId}>
                  Complete Payment
                </button>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[1000] backdrop-blur-[4px]" onClick={() => setShowPaymentModal(false)}>
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-8 w-[400px] text-[#c9d1d9] text-center shadow-[0_10px_30px_rgba(0,0,0,0.5)]" onClick={e => e.stopPropagation()}>
            <h2 className="mt-0">Complete Payment - Table {selectedTable?.number}</h2>
            <div className="text-2xl my-6 bg-[rgba(88,166,255,0.1)] p-4 rounded-lg border border-[rgba(88,166,255,0.3)]">
              Amount Due: <span className="font-bold text-white text-[2rem] block">₹{total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between gap-4 mb-8">
              {['Cash', 'Card', 'UPI'].map(m => (
                <button 
                  key={m} 
                  className={`flex-1 p-4 rounded-lg cursor-pointer font-bold border ${paymentMethod === m ? 'bg-[rgba(46,160,67,0.2)] border-[#2ea043] text-[#3fb950]' : 'bg-[#0d1117] border-[#30363d] text-[#c9d1d9]'}`}
                  onClick={() => setPaymentMethod(m)}
                >{m}</button>
              ))}
            </div>
            <button className="w-full bg-gradient-to-br from-[#2ea043] to-[#238636] text-white border-none p-5 rounded-lg text-xl font-bold cursor-pointer transition-transform duration-100 active:scale-[0.98]" onClick={handleCompletePayment}>
              Confirm {paymentMethod} Payment
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default POS;
