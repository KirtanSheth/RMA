import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../api';
import { formatFriendlyReason } from '../utils/formatUtils';
import { toast } from 'react-hot-toast';

const Inventory = () => {
  const [activeTab, setActiveTab] = useState('stock');
  const [ingredients, setIngredients] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [history, setHistory] = useState([]);
  const [tables, setTables] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modals
  const [showAddStock, setShowAddStock] = useState(false);
  const [selectedIngredient, setSelectedIngredient] = useState(null);
  const [refillQty, setRefillQty] = useState(0);

  const fetchData = async () => {
    try {
      const [
        { data: ingData }, 
        { data: supData }, 
        { data: histData },
        { data: tablesData },
        { data: roomsData }
      ] = await Promise.all([
        api.get('/inventory/ingredients'),
        api.get('/inventory/suppliers'),
        api.get('/inventory/history'),
        api.get('/tables'),
        api.get('/hotel/rooms')
      ]);
      setIngredients(ingData);
      setSuppliers(supData);
      setHistory(histData);
      setTables(tablesData);
      setRooms(roomsData);
    } catch (error) {
      console.error('Error fetching inventory data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRefill = async () => {
    if (!selectedIngredient || refillQty <= 0) return;
    try {
      await api.put(`/inventory/ingredients/${selectedIngredient._id}/stock`, {
        quantity: Number(refillQty),
        actionType: 'Refill',
        reason: 'Manual stock refill'
      });
      setShowAddStock(false);
      setRefillQty(0);
      fetchData();
      toast.success('Stock updated successfully!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to update stock');
    }
  };

  const getStockStatus = (item) => {
    if (item.currentStock <= 0) return { label: 'Out of Stock', pillCls: 'bg-[rgba(248,81,73,0.15)] text-[#f85149] border border-[rgba(248,81,73,0.3)]' };
    if (item.currentStock <= item.minStockLevel) return { label: 'Low Stock', pillCls: 'bg-[rgba(210,153,34,0.15)] text-[#d29922] border border-[rgba(210,153,34,0.3)]' };
    return { label: 'Normal', pillCls: 'bg-[rgba(46,160,67,0.15)] text-[#3fb950] border border-[rgba(46,160,67,0.3)]' };
  };

  const tabBtnCls = (tab) => `bg-transparent border border-[#30363d] text-[#8b949e] px-6 py-[0.8rem] rounded-lg cursor-pointer font-semibold transition-all duration-200 hover:border-[#8b949e] hover:text-white ${activeTab === tab ? 'bg-[#1f6feb] !text-white !border-[#1f6feb] shadow-[0_0_15px_rgba(31,111,235,0.3)]' : ''}`;

  if (loading) {
    return (
      <div className="flex w-screen h-screen bg-[#0d1117] text-[#c9d1d9]">
        <Sidebar />
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="w-12 h-12 border-4 border-[#30363d] border-t-[#58a6ff] rounded-full animate-spin mb-4"></div>
          <h2 className="text-[#8b949e]">Loading Inventory...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-screen h-screen bg-[#0d1117] text-[#c9d1d9] text-left">
      <Sidebar />
      <div className="flex-1 p-10 overflow-y-auto flex flex-col">
        <header className="mb-10 border-b border-[#30363d] pb-6">
          <h2 className="text-[2.2rem] m-0 mb-6 text-white font-['Outfit',sans-serif]">Inventory Management</h2>
          <div className="flex gap-4">
            <button className={tabBtnCls('stock')} onClick={() => setActiveTab('stock')}>📊 Stock View</button>
            <button className={tabBtnCls('suppliers')} onClick={() => setActiveTab('suppliers')}>🚚 Suppliers</button>
            <button className={tabBtnCls('history')} onClick={() => setActiveTab('history')}>📜 Change Logs</button>
          </div>
        </header>

        <main>
          {activeTab === 'stock' && (
            <div>
              <table className="w-full border-collapse bg-[#161b22] rounded-xl overflow-hidden shadow-[0_4px_15px_rgba(0,0,0,0.2)]">
                <thead>
                  <tr>
                    <th className="bg-[#21262d] p-[1.2rem] text-left font-semibold text-[#8b949e] uppercase text-[0.85rem] tracking-[0.5px]">Ingredient</th>
                    <th className="bg-[#21262d] p-[1.2rem] text-left font-semibold text-[#8b949e] uppercase text-[0.85rem] tracking-[0.5px]">Current Stock</th>
                    <th className="bg-[#21262d] p-[1.2rem] text-left font-semibold text-[#8b949e] uppercase text-[0.85rem] tracking-[0.5px]">Unit</th>
                    <th className="bg-[#21262d] p-[1.2rem] text-left font-semibold text-[#8b949e] uppercase text-[0.85rem] tracking-[0.5px]">Min Level</th>
                    <th className="bg-[#21262d] p-[1.2rem] text-left font-semibold text-[#8b949e] uppercase text-[0.85rem] tracking-[0.5px]">Supplier</th>
                    <th className="bg-[#21262d] p-[1.2rem] text-left font-semibold text-[#8b949e] uppercase text-[0.85rem] tracking-[0.5px]">Status</th>
                    <th className="bg-[#21262d] p-[1.2rem] text-left font-semibold text-[#8b949e] uppercase text-[0.85rem] tracking-[0.5px]">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {ingredients.map(item => {
                    const status = getStockStatus(item);
                    return (
                      <tr key={item._id}>
                        <td className="p-[1.2rem] border-b border-[#30363d] font-semibold text-white">{item.name}</td>
                        <td className={`p-[1.2rem] border-b border-[#30363d] ${item.currentStock <= 0 ? 'text-[#f85149]' : ''}`}>{item.currentStock.toFixed(2)}</td>
                        <td className="p-[1.2rem] border-b border-[#30363d]">{item.unit}</td>
                        <td className="p-[1.2rem] border-b border-[#30363d]">{item.minStockLevel}</td>
                        <td className="p-[1.2rem] border-b border-[#30363d]">{item.supplierId?.name || 'N/A'}</td>
                        <td className="p-[1.2rem] border-b border-[#30363d]"><span className={`px-[0.8rem] py-[0.3rem] rounded-[20px] text-[0.8rem] font-bold ${status.pillCls}`}>{status.label}</span></td>
                        <td className="p-[1.2rem] border-b border-[#30363d]">
                          <button className="bg-transparent border border-[#30363d] text-[#58a6ff] px-4 py-2 rounded-md cursor-pointer font-semibold hover:bg-[#58a6ff] hover:text-white" onClick={() => { setSelectedIngredient(item); setShowAddStock(true); }}>
                            Refill
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'suppliers' && (
            <div>
               <table className="w-full border-collapse bg-[#161b22] rounded-xl overflow-hidden shadow-[0_4px_15px_rgba(0,0,0,0.2)]">
                <thead>
                  <tr>
                    <th className="bg-[#21262d] p-[1.2rem] text-left font-semibold text-[#8b949e] uppercase text-[0.85rem] tracking-[0.5px]">Supplier Name</th>
                    <th className="bg-[#21262d] p-[1.2rem] text-left font-semibold text-[#8b949e] uppercase text-[0.85rem] tracking-[0.5px]">Contact</th>
                    <th className="bg-[#21262d] p-[1.2rem] text-left font-semibold text-[#8b949e] uppercase text-[0.85rem] tracking-[0.5px]">Address</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliers.map(sup => (
                    <tr key={sup._id}>
                      <td className="p-[1.2rem] border-b border-[#30363d] font-semibold text-white">{sup.name}</td>
                      <td className="p-[1.2rem] border-b border-[#30363d]">{sup.contact}</td>
                      <td className="p-[1.2rem] border-b border-[#30363d]">{sup.address}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'history' && (
            <div>
               <table className="w-full border-collapse bg-[#161b22] rounded-xl overflow-hidden shadow-[0_4px_15px_rgba(0,0,0,0.2)]">
                <thead>
                  <tr>
                    <th className="bg-[#21262d] p-[1.2rem] text-left font-semibold text-[#8b949e] uppercase text-[0.85rem] tracking-[0.5px]">Date</th>
                    <th className="bg-[#21262d] p-[1.2rem] text-left font-semibold text-[#8b949e] uppercase text-[0.85rem] tracking-[0.5px]">Ingredient</th>
                    <th className="bg-[#21262d] p-[1.2rem] text-left font-semibold text-[#8b949e] uppercase text-[0.85rem] tracking-[0.5px]">Change</th>
                    <th className="bg-[#21262d] p-[1.2rem] text-left font-semibold text-[#8b949e] uppercase text-[0.85rem] tracking-[0.5px]">Type</th>
                    <th className="bg-[#21262d] p-[1.2rem] text-left font-semibold text-[#8b949e] uppercase text-[0.85rem] tracking-[0.5px]">Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map(log => (
                    <tr key={log._id}>
                      <td className="p-[1.2rem] border-b border-[#30363d]">{new Date(log.createdAt).toLocaleString()}</td>
                      <td className="p-[1.2rem] border-b border-[#30363d]">{log.ingredientId?.name}</td>
                      <td className={`p-[1.2rem] border-b border-[#30363d] ${log.quantityChange < 0 ? 'text-[#f85149]' : 'text-[#3fb950]'}`}>
                        {log.quantityChange > 0 ? '+' : ''}{log.quantityChange.toFixed(2)} {log.ingredientId?.unit}
                      </td>
                      <td className="p-[1.2rem] border-b border-[#30363d]">{log.actionType}</td>
                      <td className="p-[1.2rem] border-b border-[#30363d] text-[#8b949e]">{formatFriendlyReason(log.reason, tables, rooms)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      {/* Refill Modal */}
      {showAddStock && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-[4px] flex items-center justify-center z-[1000]">
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-8 w-[400px] shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
            <h3>Refill {selectedIngredient?.name}</h3>
            <p>Current stock: {selectedIngredient?.currentStock} {selectedIngredient?.unit}</p>
            <div className="flex flex-col gap-4 mt-6">
              <label>Add Quantity ({selectedIngredient?.unit})</label>
              <input type="number" value={refillQty} onChange={(e) => setRefillQty(e.target.value)} className="bg-[#0d1117] border border-[#30363d] text-white p-[0.8rem] rounded-md" />
              <div className="flex gap-4 mt-4">
                 <button className="flex-1 bg-transparent border border-[#30363d] text-[#8b949e] p-[0.8rem] rounded-md cursor-pointer" onClick={() => setShowAddStock(false)}>Cancel</button>
                 <button className="flex-[2] bg-[#238636] text-white border-none p-[0.8rem] rounded-md font-semibold cursor-pointer hover:bg-[#2ea043]" onClick={handleRefill}>Confirm Refill</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
