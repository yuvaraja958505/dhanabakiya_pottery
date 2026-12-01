import React, { useState, useEffect } from 'react';
import { Settings2, Plus, RefreshCw } from 'lucide-react';
import { apiFetch } from '../services/apiClient';
import { useNotification } from '../context/NotificationContext';

export default function StockAdjustments() {
  const { showToast } = useNotification();
  const [products, setProducts] = useState([]);
  const [productId, setProductId] = useState('');
  const [adjustmentType, setAdjustmentType] = useState('ADD');
  const [quantity, setQuantity] = useState(1);
  const [remarks, setRemarks] = useState('Physical Audit Count Reconciliation');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    apiFetch('products/list.php').then(res => {
      if (res.success) setProducts(res.data.products || []);
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!productId || quantity <= 0) {
      showToast('Select product and valid quantity.', 'warning');
      return;
    }

    setLoading(true);
    const res = await apiFetch('stock/adjust.php', {
      method: 'POST',
      body: { product_id: productId, adjustment_type: adjustmentType, quantity: Number(quantity), remarks }
    });
    setLoading(false);

    if (res.success) {
      showToast(res.message, 'success');
      setQuantity(1);
    } else {
      showToast(res.message || 'Stock adjustment failed', 'error');
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">MANUAL STOCK ADJUSTMENT</h1>
        <p className="text-xs text-gray-500">Reconcile Stock Balances from Physical Audits with Full Audit Trail</p>
      </div>

      <div className="pottery-card p-6">
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-gray-700">Select Target Product *</label>
            <select required value={productId} onChange={e => setProductId(e.target.value)} className="w-full border rounded-lg p-2 font-semibold mt-1">
              <option value="">-- Select Product --</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name} (Current Stock: {p.current_stock})</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-gray-700">Adjustment Type *</label>
              <select value={adjustmentType} onChange={e => setAdjustmentType(e.target.value)} className="w-full border rounded-lg p-2 font-bold mt-1">
                <option value="ADD">ADD Stock (+)</option>
                <option value="REMOVE">REMOVE Stock (-)</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-gray-700">Quantity *</label>
              <input type="number" min="1" value={quantity} onChange={e => setQuantity(e.target.value)} className="w-full border rounded-lg p-2 font-bold mt-1" />
            </div>
          </div>

          <div>
            <label className="font-bold text-gray-700">Audit Remarks / Rationale</label>
            <textarea rows="2" value={remarks} onChange={e => setRemarks(e.target.value)} className="w-full border rounded-lg p-2 font-semibold mt-1"></textarea>
          </div>

          <button type="submit" disabled={loading} className="w-full bg-[#C85A32] text-white font-bold py-2.5 rounded-xl shadow-md hover:brightness-110">
            {loading ? 'Executing...' : 'Apply Stock Adjustment'}
          </button>
        </form>
      </div>
    </div>
  );
}
