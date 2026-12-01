import React, { useState, useEffect } from 'react';
import { RotateCcw, Search, RefreshCw, Edit3, X } from 'lucide-react';
import { apiFetch } from '../services/apiClient';
import { useNotification } from '../context/NotificationContext';

export default function SalesReturns() {
  const { showToast } = useNotification();
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editReturn, setEditReturn] = useState(null);

  const loadReturns = async () => {
    setLoading(true);
    const res = await apiFetch('returns/list.php');
    setLoading(false);
    if (res.success) setReturns(res.data.returns || []);
  };

  useEffect(() => { loadReturns(); }, []);

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editReturn) return;

    const res = await apiFetch('returns/update.php', {
      method: 'POST',
      body: {
        id: editReturn.id,
        return_reason: editReturn.return_reason,
        action_taken: editReturn.action_taken
      }
    });

    if (res.success) {
      showToast(res.message || 'Sales Return updated successfully!', 'success');
      setEditReturn(null);
      loadReturns();
    } else {
      showToast(res.message || 'Failed to update sales return', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">SALES RETURNS & INSPECTION LOG</h1>
          <p className="text-xs text-gray-500">Customer Returns with Good Condition vs Broken Item Classification & Edit Support</p>
        </div>
        <button onClick={loadReturns} className="p-2 text-gray-500 hover:text-gray-900"><RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /></button>
      </div>

      <div className="pottery-card overflow-hidden rounded-2xl shadow-sm border border-amber-900/10">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#2C221E] text-amber-100 uppercase font-bold text-[11px] tracking-wider">
                <th className="p-3.5">Return No</th>
                <th className="p-3.5">Invoice No</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Customer</th>
                <th className="p-3.5 text-center">Returned Qty</th>
                <th className="p-3.5 text-right">Refund Amount</th>
                <th className="p-3.5">Reason</th>
                <th className="p-3.5 text-center">Action Taken</th>
                <th className="p-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {returns.map(r => (
                <tr key={r.id} className="hover:bg-amber-50/40 transition-colors">
                  <td className="p-3.5 font-bold text-[#B3391B]">{r.return_number}</td>
                  <td className="p-3.5 font-bold text-gray-900">{r.invoice_number}</td>
                  <td className="p-3.5 text-gray-600 font-medium">{r.return_date}</td>
                  <td className="p-3.5 font-bold text-gray-900">{r.customer_name || 'Walk-in'}</td>
                  <td className="p-3.5 text-center font-black text-gray-900">{r.total_returned_qty} pcs</td>
                  <td className="p-3.5 text-right font-black text-rose-700">₹{Number(r.total_refund_amount).toFixed(2)}</td>
                  <td className="p-3.5 text-gray-600 truncate max-w-xs">{r.return_reason}</td>
                  <td className="p-3.5 text-center">
                    <span className="px-2.5 py-1 bg-purple-100 text-purple-800 rounded-full font-bold text-[10px]">
                      {r.action_taken}
                    </span>
                  </td>
                  <td className="p-3.5 text-center">
                    <button
                      onClick={() => setEditReturn({ ...r })}
                      title="Edit Return Info & Reason"
                      className="p-1.5 text-amber-700 hover:text-amber-900 hover:bg-amber-100 rounded-lg transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* EDIT RETURN MODAL */}
      {editReturn && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-amber-900/10">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                <Edit3 className="w-5 h-5 text-amber-600" />
                <span>Edit Return Record #{editReturn.return_number}</span>
              </h2>
              <button onClick={() => setEditReturn(null)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-3.5 text-xs">
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                <p className="font-bold text-gray-900">Invoice: {editReturn.invoice_number}</p>
                <p className="text-gray-600">Customer: {editReturn.customer_name || 'Walk-in'}</p>
                <p className="text-gray-600">Refund Amount: ₹{Number(editReturn.total_refund_amount).toFixed(2)}</p>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Return Reason / Notes</label>
                <textarea
                  rows="3"
                  value={editReturn.return_reason || ''}
                  onChange={e => setEditReturn({ ...editReturn, return_reason: e.target.value })}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                ></textarea>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Action Taken / Stock Status</label>
                <select
                  value={editReturn.action_taken || 'RESTOCK'}
                  onChange={e => setEditReturn({ ...editReturn, action_taken: e.target.value })}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                >
                  <option value="RESTOCK">RESTOCK (Added back to Saleable Inventory)</option>
                  <option value="DAMAGED">DAMAGED (Added to Broken Stock)</option>
                  <option value="DISCARDED">DISCARDED / SCRAPPED</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditReturn(null)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 text-white font-bold rounded-xl shadow-md hover:bg-amber-700"
                >
                  Update Return Details
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
