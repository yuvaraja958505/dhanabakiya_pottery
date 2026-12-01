import React, { useState, useEffect } from 'react';
import { Warehouse, History, Filter, RefreshCw } from 'lucide-react';
import { apiFetch } from '../services/apiClient';

export default function StockManagement() {
  const [stockList, setStockList] = useState([]);
  const [ledger, setLedger] = useState([]);
  const [activeTab, setActiveTab] = useState('SUMMARY'); // 'SUMMARY' or 'LEDGER'
  const [filterType, setFilterType] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    const [sRes, lRes] = await Promise.all([
      apiFetch('stock/list.php'),
      apiFetch(`stock/ledger.php?transaction_type=${filterType}`)
    ]);
    setLoading(false);

    if (sRes.success) setStockList(sRes.data.stock || []);
    if (lRes.success) setLedger(lRes.data.transactions || []);
  };

  useEffect(() => { loadData(); }, [filterType]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">INVENTORY LEDGER & STOCK CONTROL</h1>
          <p className="text-xs text-gray-500">Real-time Stock Inventory Valuation & Immutable Transaction Ledger</p>
        </div>

        <div className="flex space-x-2 bg-white p-1 rounded-xl border border-gray-200 shadow-xs">
          <button
            onClick={() => setActiveTab('SUMMARY')}
            className={`px-4 py-1.5 font-bold text-xs rounded-lg transition-all ${
              activeTab === 'SUMMARY' ? 'bg-[#2C221E] text-amber-100' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Current Stock Levels
          </button>
          <button
            onClick={() => setActiveTab('LEDGER')}
            className={`px-4 py-1.5 font-bold text-xs rounded-lg transition-all ${
              activeTab === 'LEDGER' ? 'bg-[#2C221E] text-amber-100' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Transaction History Ledger
          </button>
        </div>
      </div>

      {activeTab === 'SUMMARY' ? (
        <div className="pottery-card overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-[#FDF8F5] flex items-center justify-between">
            <h3 className="font-bold text-xs text-gray-700 uppercase tracking-wider">Current Stock Inventory</h3>
            <button onClick={loadData} className="p-2 text-gray-500 hover:text-gray-900"><RefreshCw className="w-4 h-4" /></button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gray-100 text-gray-700 uppercase font-bold border-b">
                  <th className="p-3">Code</th>
                  <th className="p-3">Product Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3 text-right">Cost Price</th>
                  <th className="p-3 text-center">Available Saleable Stock</th>
                  <th className="p-3 text-center">Damaged Stock</th>
                  <th className="p-3 text-right">Total Inventory Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stockList.map(s => (
                  <tr key={s.id} className="hover:bg-amber-50/40">
                    <td className="p-3 font-bold text-[#B3391B]">{s.product_code}</td>
                    <td className="p-3 font-bold text-gray-900">{s.name}</td>
                    <td className="p-3 text-gray-600">{s.category_name || '-'}</td>
                    <td className="p-3 text-right font-medium">₹{Number(s.purchase_price).toFixed(2)}</td>
                    <td className="p-3 text-center">
                      <span className={`px-2.5 py-1 rounded font-black text-xs ${
                        s.current_stock > s.min_stock ? 'bg-emerald-100 text-emerald-800' :
                        s.current_stock > 0 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {s.current_stock}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-0.5 rounded font-bold text-xs ${s.damaged_stock > 0 ? 'bg-rose-100 text-rose-900' : 'text-gray-400'}`}>
                        {s.damaged_stock}
                      </span>
                    </td>
                    <td className="p-3 text-right font-black text-gray-900">
                      ₹{(s.current_stock * Number(s.purchase_price)).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="pottery-card overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-[#FDF8F5] flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="font-bold text-xs text-gray-700 uppercase">Filter Transaction Type:</span>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="border rounded-lg px-2.5 py-1 text-xs font-semibold"
              >
                <option value="">All Transactions</option>
                <option value="OPENING_STOCK">OPENING_STOCK</option>
                <option value="PURCHASE">PURCHASE</option>
                <option value="SALE">SALE</option>
                <option value="SALES_RETURN">SALES_RETURN</option>
                <option value="DAMAGE">DAMAGE</option>
                <option value="BROKEN">BROKEN</option>
                <option value="ADJUSTMENT">ADJUSTMENT</option>
              </select>
            </div>
            <button onClick={loadData} className="p-2 text-gray-500 hover:text-gray-900"><RefreshCw className="w-4 h-4" /></button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gray-100 text-gray-700 uppercase font-bold border-b">
                  <th className="p-3">ID</th>
                  <th className="p-3">Date / Time</th>
                  <th className="p-3">Product Name</th>
                  <th className="p-3 text-center">Type</th>
                  <th className="p-3 text-center">Qty In (+)</th>
                  <th className="p-3 text-center">Qty Out (-)</th>
                  <th className="p-3 text-center">Balance After</th>
                  <th className="p-3">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {ledger.map(l => (
                  <tr key={l.id} className="hover:bg-amber-50/40">
                    <td className="p-3 font-bold text-gray-500">#{l.id}</td>
                    <td className="p-3 text-gray-500 font-medium">{l.created_at}</td>
                    <td className="p-3 font-bold text-gray-900">{l.product_name}</td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-0.5 rounded font-extrabold text-[10px] ${
                        l.transaction_type === 'PURCHASE' ? 'bg-emerald-100 text-emerald-800' :
                        l.transaction_type === 'SALE' ? 'bg-blue-100 text-blue-800' :
                        l.transaction_type === 'SALES_RETURN' ? 'bg-purple-100 text-purple-800' :
                        'bg-rose-100 text-rose-800'
                      }`}>
                        {l.transaction_type}
                      </span>
                    </td>
                    <td className="p-3 text-center font-bold text-emerald-700">{l.quantity_in > 0 ? `+${l.quantity_in}` : '-'}</td>
                    <td className="p-3 text-center font-bold text-rose-700">{l.quantity_out > 0 ? `-${l.quantity_out}` : '-'}</td>
                    <td className="p-3 text-center font-black text-gray-900">{l.balance_after}</td>
                    <td className="p-3 text-gray-500 truncate max-w-xs">{l.remarks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
