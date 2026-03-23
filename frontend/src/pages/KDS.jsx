import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../api';

const KDS = () => {
  const [tickets, setTickets] = useState([]);

  const fetchTickets = async () => {
    try {
      const { data } = await api.get('/kitchen/tickets');
      setTickets(data);
    } catch (error) {
      console.error('Error fetching tickets', error);
    }
  };

  useEffect(() => {
    fetchTickets();
    const interval = setInterval(fetchTickets, 5000);
    return () => clearInterval(interval);
  }, []);

  const updateStatus = async (ticketIds, status) => {
    const ids = Array.isArray(ticketIds) ? ticketIds : [ticketIds];
    try {
      await Promise.all(ids.map(id => api.put('/kitchen/tickets/status', { ticketId: id, status })));
      fetchTickets();
    } catch (error) {
      console.error('Error updating status', error);
      alert('Failed to update status');
    }
  };

  const getStatusClasses = (status) => {
    switch(status) {
      case 'Pending': return 'bg-[rgba(210,153,34,0.15)] !border-[rgba(210,153,34,0.6)] text-[#e3b341]';
      case 'Cooking': return 'bg-[rgba(88,166,255,0.15)] !border-[rgba(88,166,255,0.6)] text-[#58a6ff]';
      case 'Ready': return 'bg-[rgba(46,160,67,0.15)] !border-[rgba(46,160,67,0.6)] text-[#3fb950]';
      default: return '';
    }
  };

  const getLegendDot = (status) => {
    switch(status) {
      case 'Pending': return 'bg-[rgba(210,153,34,0.6)]';
      case 'Cooking': return 'bg-[rgba(88,166,255,0.6)]';
      case 'Ready': return 'bg-[rgba(46,160,67,0.6)]';
      default: return '';
    }
  };

  const getElapsedTime = (createdAt) => {
    const date = new Date(createdAt);
    const start = date.getTime();
    const now = new Date().getTime();
    const diffMs = Math.max(0, now - start);
    const diffMin = Math.floor(diffMs / 60000);
    
    if (diffMin < 1) return 'Just now';
    if (diffMin < 60) return `${diffMin} min ago`;
    
    // For orders older than 1 hour, show absolute timestamp
    return date.toLocaleString([], { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  // Group tickets by Table/Room
  const groupTickets = () => {
    const groups = {};
    
    tickets.forEach(ticket => {
      const key = ticket.tableId ? `table-${ticket.tableId._id}` : (ticket.stayId ? `stay-${ticket.stayId._id}` : `order-${ticket._id}`);
      if (!groups[key]) {
        groups[key] = {
          ...ticket,
          items: [],
          status: ticket.status,
          createdAt: ticket.createdAt, // Keep the earliest one for the timer
          ids: [ticket._id]
        };
      } else {
        // Use the most "advanced" status if grouped (Pending < Cooking < Ready)
        const statusOrder = { 'Pending': 1, 'Cooking': 2, 'Ready': 3 };
        if (statusOrder[ticket.status] > statusOrder[groups[key].status]) {
          groups[key].status = ticket.status;
        }
        // Use earliest timestamp
        if (new Date(ticket.createdAt) < new Date(groups[key].createdAt)) {
          groups[key].createdAt = ticket.createdAt;
        }
        groups[key].ids.push(ticket._id);
      }
      
      // Consolidate items
      ticket.items.forEach(newItem => {
        const existingItem = groups[key].items.find(i => i.name === newItem.name && i.notes === newItem.notes);
        if (existingItem) {
          existingItem.quantity += newItem.quantity;
        } else {
          groups[key].items.push({ ...newItem });
        }
      });
    });
    
    return Object.values(groups);
  };

  const groupedTickets = groupTickets();

  const handleClearAllServed = async () => {
    const readyTickets = tickets.filter(t => t.status === 'Ready');
    if (readyTickets.length === 0) return;
    
    if (window.confirm(`Clear all ${readyTickets.length} served orders?`)) {
      const ids = readyTickets.map(t => t._id);
      await updateStatus(ids, 'Served');
    }
  };

  return (
    <div className="flex w-screen h-screen bg-[#0d1117] text-left">
      <Sidebar />
      <div className="flex-1 p-8 overflow-y-auto flex flex-col">
        <header className="flex justify-between items-center border-b border-[#30363d] pb-6 mb-8">
          <h2 className="m-0 text-[2rem] text-white">Kitchen Display System (KDS)</h2>
          <div className="flex gap-6 items-center">
            <div className="flex gap-6 text-[#8b949e] font-bold">
              <span><span className={`inline-block w-3 h-3 rounded-full mr-[5px] ${getLegendDot('Pending')}`}></span> Pending</span>
              <span><span className={`inline-block w-3 h-3 rounded-full mr-[5px] ${getLegendDot('Cooking')}`}></span> Cooking</span>
              <span><span className={`inline-block w-3 h-3 rounded-full mr-[5px] ${getLegendDot('Ready')}`}></span> Ready</span>
            </div>
            <button 
              className="bg-[rgba(46,160,67,0.15)] text-[#3fb950] border border-[rgba(46,160,67,0.3)] px-4 py-2 rounded-md font-bold cursor-pointer hover:bg-[rgba(46,160,67,0.25)] transition-all"
              onClick={handleClearAllServed}
            >
              🧹 Clear All Served
            </button>
          </div>
        </header>

        <div className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-6">
          {groupedTickets.length === 0 ? (
            <div className="col-span-full text-center text-2xl text-[#8b949e] py-16">No active orders in kitchen.</div>
          ) : (
            groupedTickets.map(ticket => (
              <div key={ticket._id} className={`bg-[#161b22] border-2 border-[#30363d] rounded-xl flex flex-col overflow-hidden shadow-[0_4px_12px_rgba(0,0,0,0.2)] ${getStatusClasses(ticket.status)}`}>
                <div className="p-4 flex justify-between items-start border-b border-white/10">
                  <div>
                    <h3 className="m-0 text-2xl text-white">
                      {ticket.tableId 
                        ? `Table ${ticket.tableId.number}` 
                        : (ticket.stayId?.roomId 
                            ? `Room ${ticket.stayId.roomId.roomNumber}` 
                            : 'Order')}
                    </h3>
                    <span className="text-[0.9rem] opacity-80">#{ticket._id.toString().slice(-4).toUpperCase()}</span>
                  </div>
                  <div className="font-bold bg-black/30 px-[0.6rem] py-[0.3rem] rounded-[20px] text-[0.9rem]">{getElapsedTime(ticket.createdAt)}</div>
                </div>

                <div className="p-4 flex-1 flex flex-col gap-[0.8rem]">
                  {ticket.items.map((item, idx) => (
                    <div key={idx} className="flex gap-4 items-start text-[1.1rem]">
                      <span className="font-bold text-white min-w-[30px]">{item.quantity}x</span>
                      <div className="flex flex-col text-[#c9d1d9]">
                        <span className="font-semibold">{item.name}</span>
                        {item.notes && <span className="text-[0.9rem] text-[#f85149] italic mt-[0.2rem]">Note: {item.notes}</span>}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 border-t border-white/10">
                  {ticket.status === 'Pending' && (
                    <button className="w-full p-4 border-none rounded-lg text-[1.1rem] font-bold cursor-pointer text-white transition-all duration-200 active:scale-[0.98] bg-[#1f6feb] hover:bg-[#388bfd]" onClick={() => updateStatus(ticket.ids, 'Cooking')}>
                      Start Cooking
                    </button>
                  )}
                  {ticket.status === 'Cooking' && (
                    <button className="w-full p-4 border-none rounded-lg text-[1.1rem] font-bold cursor-pointer text-white transition-all duration-200 active:scale-[0.98] bg-[#238636] hover:bg-[#2ea043]" onClick={() => updateStatus(ticket.ids, 'Ready')}>
                      Mark Ready
                    </button>
                  )}
                  {ticket.status === 'Ready' && (
                    <button className="w-full p-4 border border-[#30363d] rounded-lg text-[1.1rem] font-bold cursor-pointer text-[#c9d1d9] transition-all duration-200 active:scale-[0.98] bg-[#21262d] hover:bg-[#30363d]" onClick={() => {
                      if (window.confirm('Mark this order as served?')) {
                        updateStatus(ticket.ids, 'Served');
                      }
                    }}>
                      Clear (Served)
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default KDS;
