import React, { useState } from 'react';
import { X, RotateCcw, AlertTriangle, CheckCircle2, PackageCheck } from 'lucide-react';
import { apiFetch } from '../../services/apiClient';
import { useNotification } from '../../context/NotificationContext';

export default function ReturnModal({ invoice, onClose, onSuccess }) {
  const { showToast } = useNotification();
  const [returnReason, setReturnReason] = useState('Broken during transit');
  const [actionTaken, setActionTaken] = useState('CREDIT_NOTE');
  const [remarks, setRemarks] = useState('');
  const [loading, setLoading] = useState(false);

  // Initialize state for return items
  const [items, setItems] = useState(
    (invoice.items || []).map(item => ({
      product_id: item.product_id,
      product_name: item.product_name,
      size: item.size,
      original_qty: item.quantity,
      return_qty: 0,
      condition_state: 'BROKEN', // 'GOOD', 'BROKEN', 'DAMAGED'
      item_price: Number(item.rate)
    }))
  );

  const handleQtyChange = (idx, qty) => {
    const val = Math.max(0, Math.min(items[idx].original_qty, parseInt(qty) || 0));
    setItems(prev => {
      const next = [...prev];
      next[idx].return_qty = val;
      return next;
    });
  };

  const handleConditionChange = (idx, condition) => {
    setItems(prev => {
      const next = [...prev];
      next[idx].condition_state = condition;
      return next;
    });
  };

  const activeReturns = items.filter(i => i.return_qty > 0);
  const totalReturnQty = activeReturns.reduce((sum, i) => sum + i.return_qty, 0);
  const totalRefundValue = activeReturns.reduce((sum, i) => sum + (i.return_qty * i.item_price), 0);

  const goodStockQty = activeReturns.filter(i => i.condition_state === 'GOOD').reduce((sum, i) => sum + i.return_qty, 0);
  const brokenStockQty = activeReturns.filter(i => i.condition_state !== 'GOOD').reduce((sum, i) => sum + i.return_qty, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (activeReturns.length === 0) {
      showToast('Please select at least 1 item to return.', 'warning');
      return;
    }

    setLoading(true);
    const res = await apiFetch('returns/create.php', {
      method: 'POST',
      body: {
        invoice_id: invoice.invoice.id,
        return_reason: returnReason,
        action_taken: actionTaken,
        remarks,
        items: activeReturns
      }
    });
    setLoading(false);

    if (res.success) {
      showToast(res.message || 'Sales Return recorded successfully', 'success');
      onSuccess?.();
      onClose?.();
    } else {
      showToast(res.message || 'Failed to record return', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="p-5 bg-[#2C221E] text-amber-50 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-amber-900/50 text-amber-300 border border-amber-700/50">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-amber-100">Process Sales Return & Inspection</h2>
              <p className="text-xs text-amber-400/80">Invoice #{invoice.invoice.invoice_number} · Customer: {invoice.invoice.customer_name}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-amber-300 hover:text-white rounded-xl hover:bg-amber-900/40">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6 flex-1 overflow-y-auto">
          {/* Item Return Table */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
              Select Return Quantities & Item Condition State
            </label>
            <div className="border border-gray-200 rounded-xl overflow-hidden shadow-xs">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-gray-100 border-b font-bold text-gray-700 uppercase">
                    <th className="p-3">Product</th>
                    <th className="p-3 text-center">Orig Qty</th>
                    <th className="p-3 text-center">Return Qty</th>
                    <th className="p-3">Inspection Condition</th>
                    <th className="p-3 text-right">Refund Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {items.map((item, idx) => (
                    <tr key={idx} className="hover:bg-amber-50/40">
                      <td className="p-3 font-semibold text-gray-900">
                        {item.product_name} <span className="text-gray-500 font-normal">({item.size || 'Std'})</span>
                      </td>
                      <td className="p-3 text-center font-bold text-gray-600">{item.original_qty}</td>
                      <td className="p-3 text-center">
                        <input
                          type="number"
                          min="0"
                          max={item.original_qty}
                          value={item.return_qty}
                          onChange={(e) => handleQtyChange(idx, e.target.value)}
                          className="w-16 text-center border-2 border-gray-300 focus:border-[#C85A32] rounded-lg py-1 font-bold text-sm"
                        />
                      </td>
                      <td className="p-3">
                        <select
                          value={item.condition_state}
                          onChange={(e) => handleConditionChange(idx, e.target.value)}
                          disabled={item.return_qty === 0}
                          className={`w-full border rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                            item.condition_state === 'GOOD' ? 'bg-emerald-50 border-emerald-300 text-emerald-800' :
                            'bg-rose-50 border-rose-300 text-rose-800'
                          }`}
                        >
                          <option value="GOOD">Condition: GOOD (Restores Saleable Stock)</option>
                          <option value="BROKEN">Condition: BROKEN (Adds to Damaged Stock)</option>
                          <option value="DAMAGED">Condition: DAMAGED (Adds to Damaged Stock)</option>
                        </select>
                      </td>
                      <td className="p-3 text-right font-bold text-gray-900">
                        ₹{(item.return_qty * item.item_price).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Stock Impact Live Breakdown Card */}
          <div className="bg-[#FDF8F5] p-4 rounded-xl border border-amber-200 grid grid-cols-3 gap-4 text-center">
            <div className="bg-white p-3 rounded-lg border border-amber-100 shadow-xs">
              <p className="text-[11px] font-bold text-gray-500 uppercase">Total Returned Qty</p>
              <p className="text-xl font-black text-gray-900">{totalReturnQty}</p>
            </div>
            <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-200">
              <p className="text-[11px] font-bold text-emerald-800 uppercase">Restored Saleable Stock</p>
              <p className="text-xl font-black text-emerald-700">+{goodStockQty}</p>
            </div>
            <div className="bg-rose-50 p-3 rounded-lg border border-rose-200">
              <p className="text-[11px] font-bold text-rose-800 uppercase">Damaged Stock Increase</p>
              <p className="text-xl font-black text-rose-700">+{brokenStockQty}</p>
            </div>
          </div>

          {/* Return Reason & Action */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Return Reason</label>
              <select
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs font-semibold focus:border-[#C85A32]"
              >
                <option value="Broken during transit">Broken during transit</option>
                <option value="Customer damaged">Customer damaged</option>
                <option value="Manufacturing defect">Manufacturing defect</option>
                <option value="Wrong product delivered">Wrong product delivered</option>
                <option value="Wrong quantity delivered">Wrong quantity delivered</option>
                <option value="Customer cancellation">Customer cancellation</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Refund / Action Required</label>
              <select
                value={actionTaken}
                onChange={(e) => setActionTaken(e.target.value)}
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs font-semibold focus:border-[#C85A32]"
              >
                <option value="CREDIT_NOTE">Issue Credit Note (₹{totalRefundValue.toFixed(2)})</option>
                <option value="REFUND">Cash / Online Refund (₹{totalRefundValue.toFixed(2)})</option>
                <option value="REPLACEMENT">Item Replacement</option>
                <option value="NO_ACTION">No Action</option>
              </select>
            </div>
          </div>

          {/* Submit Controls */}
          <div className="pt-4 border-t flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-[#B3391B]">Total Refund Value: ₹{totalRefundValue.toFixed(2)}</p>
            </div>
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-gray-100 text-gray-700 font-semibold rounded-xl text-xs hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || activeReturns.length === 0}
                className="px-5 py-2 bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white font-bold rounded-xl text-xs shadow-md hover:brightness-110 disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Confirm Return & Update Stock'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
