import React, { useState, useEffect } from 'react';
import { AlertTriangle, Plus, RefreshCw } from 'lucide-react';
import { apiFetch } from '../services/apiClient';
import { useNotification } from '../context/NotificationContext';

export default function DamageManagement() {
  const { showToast } = useNotification();
  const [damages, setDamages] = useState([]);
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);

  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState('Broken during kiln firing / transport handling');

  const loadData = async () => {
    const [dRes, pRes] = await Promise.all([
      apiFetch('damage/list.php'),
      apiFetch('products/list.php')
    ]);

    if (dRes.success) setDamages(dRes.data.damages || []);
    if (pRes.success) setProducts(pRes.data.products || []);
  };

  useEffect(() => { loadData(); }, []);

  const totalDamageLoss = damages.reduce((sum, d) => sum + Number(d.estimated_loss), 0);
  const totalDamagedQty = damages.reduce((sum, d) => sum + Number(d.quantity), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!productId || quantity <= 0) {
      showToast('Select product and valid damaged quantity.', 'warning');
      return;
    }

    const res = await apiFetch('damage/create.php', {
      method: 'POST',
      body: { product_id: productId, quantity: Number(quantity), reason }
    });

    if (res.success) {
      showToast('Damage entry recorded! Moved to Damaged Stock.', 'success');
      setShowModal(false);
      loadData();
    } else {
      showToast(res.message || 'Failed to record damage', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">DAMAGED & BROKEN STOCK MANAGEMENT</h1>
          <p className="text-xs text-gray-500">Track Kiln Breakage, Transit Loss, and Damaged Clay Goods</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center space-x-2 bg-gradient-to-r from-rose-600 to-rose-800 text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-md hover:brightness-110">
          <Plus className="w-4 h-4" />
          <span>Record Store Damage</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="pottery-card p-5 border-l-4 border-l-rose-600 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase">Total Damaged Pottery Qty</p>
            <h3 className="text-2xl font-black text-rose-900 mt-1">{totalDamagedQty} pcs</h3>
          </div>
          <AlertTriangle className="w-8 h-8 text-rose-600" />
        </div>

        <div className="pottery-card p-5 border-l-4 border-l-rose-800 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase">Total Estimated Inventory Loss</p>
            <h3 className="text-2xl font-black text-rose-900 mt-1">₹{totalDamageLoss.toFixed(2)}</h3>
          </div>
          <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full">Loss Cost</span>
        </div>
      </div>

      {/* Table */}
      <div className="pottery-card overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-[#FDF8F5] flex items-center justify-between">
          <h3 className="font-bold text-xs text-gray-700 uppercase">Damage Loss Log</h3>
          <button onClick={loadData} className="p-2 text-gray-500 hover:text-gray-900"><RefreshCw className="w-4 h-4" /></button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-100 text-gray-700 uppercase font-bold border-b">
                <th className="p-3">Damage ID</th>
                <th className="p-3">Date</th>
                <th className="p-3">Product Name</th>
                <th className="p-3 text-center">Damaged Qty</th>
                <th className="p-3 text-right">Estimated Loss</th>
                <th className="p-3">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {damages.map(d => (
                <tr key={d.id} className="hover:bg-amber-50/40">
                  <td className="p-3 font-bold text-[#B3391B]">{d.damage_number}</td>
                  <td className="p-3 text-gray-500">{d.date}</td>
                  <td className="p-3 font-bold text-gray-900">{d.product_name}</td>
                  <td className="p-3 text-center font-black text-rose-700">{d.quantity} pcs</td>
                  <td className="p-3 text-right font-black text-rose-900">₹{Number(d.estimated_loss).toFixed(2)}</td>
                  <td className="p-3 text-gray-600 truncate max-w-xs">{d.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4">
            <h2 className="text-lg font-black text-gray-900">Record Direct Store Damage</h2>
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700">Select Product *</label>
                <select required value={productId} onChange={e => setProductId(e.target.value)} className="w-full border rounded-lg p-2 font-semibold mt-1">
                  <option value="">-- Choose Product --</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} (Available: {p.current_stock})</option>)}
                </select>
              </div>
              <div>
                <label className="font-bold text-gray-700">Damaged Quantity *</label>
                <input type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)} className="w-full border rounded-lg p-2 font-semibold mt-1" />
              </div>
              <div>
                <label className="font-bold text-gray-700">Reason for Damage</label>
                <textarea rows="2" value={reason} onChange={e => setReason(e.target.value)} className="w-full border rounded-lg p-2 font-semibold mt-1"></textarea>
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-xl font-bold">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-rose-700 text-white font-bold rounded-xl shadow-md">Confirm Damage Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
