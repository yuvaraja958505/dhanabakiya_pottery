import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, Plus, RefreshCw } from 'lucide-react';
import { apiFetch } from '../services/apiClient';
import { useNotification } from '../context/NotificationContext';

export default function StockTransfer() {
  const { showToast } = useNotification();
  const [transfers, setTransfers] = useState([]);
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);

  const [fromLoc, setFromLoc] = useState('1');
  const [toLoc, setToLoc] = useState('2');
  const [remarks, setRemarks] = useState('Inter-store pottery dispatch');
  const [items, setItems] = useState([{ product_id: '', quantity: 10 }]);

  const loadData = async () => {
    const [tRes, pRes] = await Promise.all([
      apiFetch('stock/transfers.php'),
      apiFetch('products/list.php')
    ]);
    if (tRes.success) setTransfers(tRes.data.transfers || []);
    if (pRes.success) setProducts(pRes.data.products || []);
  };

  useEffect(() => { loadData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (fromLoc === toLoc || items.filter(i => i.product_id).length === 0) {
      showToast('Source and Target stores must differ.', 'warning');
      return;
    }

    const res = await apiFetch('stock/transfers.php', {
      method: 'POST',
      body: {
        from_location_id: Number(fromLoc),
        to_location_id: Number(toLoc),
        remarks,
        items: items.filter(i => i.product_id)
      }
    });

    if (res.success) {
      showToast(res.message, 'success');
      setShowModal(false);
      loadData();
    } else {
      showToast(res.message || 'Transfer failed', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">INTER-STORE STOCK TRANSFER</h1>
          <p className="text-xs text-gray-500">Transfer Pottery Stock Between Showrooms, Warehouses & Branches</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center space-x-2 bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-md hover:brightness-110">
          <Plus className="w-4 h-4" />
          <span>New Stock Transfer</span>
        </button>
      </div>

      <div className="pottery-card overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-[#FDF8F5] flex items-center justify-between">
          <h3 className="font-bold text-xs text-gray-700 uppercase">Transfer Log</h3>
          <button onClick={loadData} className="p-2 text-gray-500 hover:text-gray-900"><RefreshCw className="w-4 h-4" /></button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-100 text-gray-700 uppercase font-bold border-b">
                <th className="p-3">Transfer No</th>
                <th className="p-3">Date</th>
                <th className="p-3">From Location</th>
                <th className="p-3">To Location</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {transfers.map(t => (
                <tr key={t.id} className="hover:bg-amber-50/40">
                  <td className="p-3 font-bold text-[#B3391B]">{t.transfer_number}</td>
                  <td className="p-3 text-gray-500">{t.transfer_date}</td>
                  <td className="p-3 font-bold text-gray-900">{t.from_location || 'Main Store'}</td>
                  <td className="p-3 font-bold text-[#C85A32]">{t.to_location || 'Warehouse'}</td>
                  <td className="p-3 text-center">
                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold text-[10px]">{t.status}</span>
                  </td>
                  <td className="p-3 text-gray-600 truncate max-w-xs">{t.remarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4">
            <h2 className="text-lg font-black text-gray-900">Initiate Stock Transfer</h2>
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-gray-700">From Store</label>
                  <select value={fromLoc} onChange={e => setFromLoc(e.target.value)} className="w-full border rounded-lg p-2 font-semibold mt-1">
                    <option value="1">Main Store (Manamadurai)</option>
                    <option value="2">Central Warehouse</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">To Store</label>
                  <select value={toLoc} onChange={e => setToLoc(e.target.value)} className="w-full border rounded-lg p-2 font-semibold mt-1">
                    <option value="2">Central Warehouse</option>
                    <option value="1">Main Store (Manamadurai)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700">Select Product to Transfer</label>
                <select value={items[0].product_id} onChange={e => setItems([{ ...items[0], product_id: e.target.value }])} className="w-full border rounded-lg p-2 font-semibold mt-1">
                  <option value="">-- Choose Product --</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.current_stock})</option>)}
                </select>
              </div>

              <div>
                <label className="font-bold text-gray-700">Transfer Quantity</label>
                <input type="number" min="1" value={items[0].quantity} onChange={e => setItems([{ ...items[0], quantity: Number(e.target.value) }])} className="w-full border rounded-lg p-2 font-bold mt-1" />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-xl font-bold">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-[#C85A32] text-white font-bold rounded-xl shadow-md">Execute Transfer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
