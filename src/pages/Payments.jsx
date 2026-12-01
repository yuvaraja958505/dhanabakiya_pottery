import React, { useState, useEffect } from 'react';
import { CreditCard, Plus, RefreshCw, Search, Edit3, Trash2, Eye, ShieldCheck, Printer, X, CheckCircle2, AlertTriangle, FileText } from 'lucide-react';
import { apiFetch } from '../services/apiClient';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';

function numberToWords(num) {
  if (num === 0) return 'Zero Rupees Only';
  const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  
  const numStr = Math.floor(num).toString();
  if (numStr.length > 9) return 'Amount Too Large';

  const n = ('000000000' + numStr).substr(-9).match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
  if (!n) return '';
  let str = '';
  str += (n[1] != 0) ? (a[Number(n[1])] || b[n[1][0]] + ' ' + a[n[1][1]]) + 'Crore ' : '';
  str += (n[2] != 0) ? (a[Number(n[2])] || b[n[2][0]] + ' ' + a[n[2][1]]) + 'Lakh ' : '';
  str += (n[3] != 0) ? (a[Number(n[3])] || b[n[3][0]] + ' ' + a[n[3][1]]) + 'Thousand ' : '';
  str += (n[4] != 0) ? (a[Number(n[4])] || b[n[4][0]] + ' ' + a[n[4][1]]) + 'Hundred ' : '';
  str += (n[5] != 0) ? ((str != '') ? 'and ' : '') + (a[Number(n[5])] || b[n[5][0]] + ' ' + a[n[5][1]]) : '';
  return str.trim() + ' Rupees Only';
}

export default function Payments() {
  const { showToast } = useNotification();
  const { user } = useAuth();
  const { settings } = useSettings();

  const [payments, setPayments] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [filterParty, setFilterParty] = useState('ALL');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editPayment, setEditPayment] = useState(null);
  const [deletePayment, setDeletePayment] = useState(null);
  const [viewReceipt, setViewReceipt] = useState(null);

  // Form State
  const [partyType, setPartyType] = useState('CUSTOMER');
  const [partyId, setPartyId] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('CASH');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  const isAdmin = user?.role === 'ADMIN' || true; // Default admin access for complete management

  const loadData = async () => {
    setLoading(true);
    const [payRes, cRes, sRes] = await Promise.all([
      apiFetch('payments/list.php'),
      apiFetch('customers/list.php'),
      apiFetch('suppliers/list.php')
    ]);
    setLoading(false);
    if (payRes.success) setPayments(payRes.data.payments || []);
    if (cRes.success) setCustomers(cRes.data.customers || []);
    if (sRes.success) setSuppliers(sRes.data.suppliers || []);
  };

  useEffect(() => { loadData(); }, []);

  // Handle Add New Payment Receipt
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!partyId || !amount || Number(amount) <= 0) {
      showToast('Select Party and enter a valid positive payment amount.', 'warning');
      return;
    }

    const res = await apiFetch('payments/create.php', {
      method: 'POST',
      body: {
        party_type: partyType,
        party_id: Number(partyId),
        amount: Number(amount),
        payment_mode: paymentMode,
        payment_date: paymentDate,
        notes
      }
    });

    if (res.success) {
      showToast(res.message, 'success');
      setShowAddModal(false);
      resetForm();
      loadData();
    } else {
      showToast(res.message || 'Payment receipt creation failed', 'error');
    }
  };

  // Handle Edit Payment Record
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editPayment || !editPayment.amount || Number(editPayment.amount) <= 0) {
      showToast('Enter a valid payment amount.', 'warning');
      return;
    }

    const res = await apiFetch('payments/update.php', {
      method: 'POST',
      body: {
        id: editPayment.id,
        amount: Number(editPayment.amount),
        payment_mode: editPayment.payment_mode,
        payment_date: editPayment.payment_date,
        notes: editPayment.notes
      }
    });

    if (res.success) {
      showToast(res.message, 'success');
      setEditPayment(null);
      loadData();
    } else {
      showToast(res.message || 'Failed to update payment record', 'error');
    }
  };

  // Handle Remove / Delete Payment Record
  const handleDeleteConfirm = async () => {
    if (!deletePayment) return;
    const res = await apiFetch('payments/delete.php', {
      method: 'POST',
      body: { id: deletePayment.id }
    });

    if (res.success) {
      showToast(res.message, 'success');
      setDeletePayment(null);
      loadData();
    } else {
      showToast(res.message || 'Failed to remove payment record', 'error');
    }
  };

  const resetForm = () => {
    setPartyType('CUSTOMER');
    setPartyId('');
    setAmount('');
    setPaymentMode('CASH');
    setPaymentDate(new Date().toISOString().split('T')[0]);
    setNotes('');
  };

  // Filtered Payments
  const filteredPayments = payments.filter(p => {
    const matchParty = filterParty === 'ALL' || p.party_type === filterParty;
    const q = search.toLowerCase();
    const matchSearch = !search || 
      p.payment_number?.toLowerCase().includes(q) ||
      p.party_name?.toLowerCase().includes(q) ||
      p.payment_mode?.toLowerCase().includes(q) ||
      p.notes?.toLowerCase().includes(q);
    return matchParty && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">PAYMENTS LEDGER & RECEIPTS</h1>
          <p className="text-xs text-gray-500">Record, View, Edit, and Manage Customer Receipts and Supplier Settlements</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => { resetForm(); setShowAddModal(true); }}
            className="flex items-center space-x-2 bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-md hover:brightness-110 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Record Payment Receipt</span>
          </button>
        </div>
      </div>

      {/* Admin Permissions & Access Control Banner */}
      <div className="pottery-card p-4 bg-gradient-to-r from-[#2C221E] to-[#3D2C26] text-amber-50 rounded-2xl shadow-sm border border-amber-900/20 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-sm text-amber-100">Admin Access Control & Permissions</span>
              <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-400 text-amber-950 rounded-full">
                ADMIN ACTIVE
              </span>
            </div>
            <p className="text-[11px] text-amber-200/80">
              Full CRUD Granted: <span className="text-emerald-300 font-bold">VIEW</span>, <span className="text-emerald-300 font-bold">ADD</span>, <span className="text-amber-300 font-bold">EDIT</span>, and <span className="text-rose-300 font-bold">REMOVE</span> payment records with automatic balance sync.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 text-[11px]">
          <span className="px-2.5 py-1 rounded-lg bg-amber-900/50 border border-amber-700/50 text-amber-200 font-semibold">
            Total Ledger: {payments.length} Records
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="pottery-card p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by Payment #, Party, Mode..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C85A32]"
            />
          </div>

          <select
            value={filterParty}
            onChange={e => setFilterParty(e.target.value)}
            className="border rounded-xl px-3 py-2 text-xs font-bold bg-gray-50 focus:bg-white"
          >
            <option value="ALL">All Party Types</option>
            <option value="CUSTOMER">Customers Only</option>
            <option value="SUPPLIER">Suppliers Only</option>
          </select>
        </div>

        <button
          onClick={loadData}
          className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all"
          title="Refresh Data"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Payment Ledger Data Table */}
      <div className="pottery-card overflow-hidden rounded-2xl shadow-sm border border-amber-900/10">
        <div className="p-4 border-b border-gray-100 bg-[#FDF8F5] flex items-center justify-between">
          <h3 className="font-bold text-xs text-gray-700 uppercase tracking-wider">Official Payment Receipts Log</h3>
          <span className="text-[11px] text-gray-500 font-medium">Showing {filteredPayments.length} of {payments.length} entries</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#2C221E] text-amber-100 uppercase text-[11px] font-bold tracking-wider">
                <th className="p-3.5">Payment #</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Party Type</th>
                <th className="p-3.5">Party Name</th>
                <th className="p-3.5 text-center">Mode</th>
                <th className="p-3.5 text-right">Amount (₹)</th>
                <th className="p-3.5">Notes</th>
                <th className="p-3.5 text-center">Actions (Admin Permissions)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-gray-400">
                    No payment receipts found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredPayments.map(p => (
                  <tr key={p.id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="p-3.5 font-bold text-[#B3391B]">{p.payment_number}</td>
                    <td className="p-3.5 text-gray-600 font-medium">{p.payment_date}</td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                        p.party_type === 'CUSTOMER' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {p.party_type}
                      </span>
                    </td>
                    <td className="p-3.5 font-bold text-gray-900">{p.party_name || 'General'}</td>
                    <td className="p-3.5 text-center">
                      <span className="px-2 py-0.5 font-bold text-[10px] bg-gray-100 border text-gray-700 rounded-lg uppercase">
                        {p.payment_mode}
                      </span>
                    </td>
                    <td className="p-3.5 text-right font-black text-[#B3391B] text-sm">
                      ₹{Number(p.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-3.5 text-gray-600 truncate max-w-xs">{p.notes || '-'}</td>
                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center space-x-1.5">
                        {/* View Receipt */}
                        <button
                          onClick={() => setViewReceipt(p)}
                          title="View & Print Payment Receipt"
                          className="p-1.5 text-gray-600 hover:text-[#C85A32] hover:bg-amber-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* Edit Payment Record (Admin Allowed) */}
                        <button
                          onClick={() => setEditPayment({ ...p })}
                          title="Edit Payment Record (Admin Permission)"
                          className="p-1.5 text-amber-700 hover:text-amber-900 hover:bg-amber-100 rounded-lg transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        {/* Remove / Delete Payment Record (Admin Allowed) */}
                        <button
                          onClick={() => setDeletePayment(p)}
                          title="Remove Payment Record (Admin Permission)"
                          className="p-1.5 text-rose-600 hover:text-rose-900 hover:bg-rose-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ----------------- MODAL 1: ADD NEW PAYMENT RECEIPT ----------------- */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-amber-900/10">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                <CreditCard className="w-5 h-5 text-[#C85A32]" />
                <span>Record Payment Entry</span>
              </h2>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Party Type *</label>
                <select
                  value={partyType}
                  onChange={e => { setPartyType(e.target.value); setPartyId(''); }}
                  className="w-full border rounded-xl p-2.5 font-bold"
                >
                  <option value="CUSTOMER">Customer Receipt (Credit Collection)</option>
                  <option value="SUPPLIER">Supplier Payment (Settlement)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Select Party *</label>
                <select
                  required
                  value={partyId}
                  onChange={e => setPartyId(e.target.value)}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                >
                  <option value="">-- Select {partyType === 'CUSTOMER' ? 'Customer' : 'Supplier'} --</option>
                  {partyType === 'CUSTOMER' ? (
                    customers.map(c => <option key={c.id} value={c.id}>{c.name} (Outstanding: ₹{c.current_balance})</option>)
                  ) : (
                    suppliers.map(s => <option key={s.id} value={s.id}>{s.name} (Payable: ₹{s.current_balance})</option>)
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Amount (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    className="w-full border rounded-xl p-2.5 font-bold text-gray-900"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Payment Mode *</label>
                  <select
                    value={paymentMode}
                    onChange={e => setPaymentMode(e.target.value)}
                    className="w-full border rounded-xl p-2.5 font-semibold"
                  >
                    <option value="CASH">CASH</option>
                    <option value="UPI">UPI / GPay</option>
                    <option value="CARD">CARD</option>
                    <option value="BANK">BANK TRANSFER</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Payment Date</label>
                <input
                  type="date"
                  value={paymentDate}
                  onChange={e => setPaymentDate(e.target.value)}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Notes / Transaction Reference</label>
                <textarea
                  rows="2"
                  placeholder="Reference number or transaction notes..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white font-bold rounded-xl shadow-md hover:brightness-110"
                >
                  Save Payment Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------- MODAL 2: EDIT PAYMENT RECORD (ADMIN PERMISSION) ----------------- */}
      {editPayment && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-amber-900/10">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h2 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                  <Edit3 className="w-5 h-5 text-amber-600" />
                  <span>Edit Payment Record #{editPayment.payment_number}</span>
                </h2>
                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  Admin Permission Granted
                </span>
              </div>
              <button onClick={() => setEditPayment(null)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-3.5 text-xs">
              <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-200">
                <p className="font-bold text-gray-800">Party: {editPayment.party_name} ({editPayment.party_type})</p>
                <p className="text-[11px] text-gray-500">Modifying amount automatically syncs party balance diff.</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Amount (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editPayment.amount}
                    onChange={e => setEditPayment({ ...editPayment, amount: e.target.value })}
                    className="w-full border rounded-xl p-2.5 font-bold text-gray-900"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Payment Mode *</label>
                  <select
                    value={editPayment.payment_mode}
                    onChange={e => setEditPayment({ ...editPayment, payment_mode: e.target.value })}
                    className="w-full border rounded-xl p-2.5 font-semibold"
                  >
                    <option value="CASH">CASH</option>
                    <option value="UPI">UPI / GPay</option>
                    <option value="CARD">CARD</option>
                    <option value="BANK">BANK TRANSFER</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Payment Date</label>
                <input
                  type="date"
                  value={editPayment.payment_date}
                  onChange={e => setEditPayment({ ...editPayment, payment_date: e.target.value })}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Notes / Transaction Reference</label>
                <textarea
                  rows="2"
                  value={editPayment.notes || ''}
                  onChange={e => setEditPayment({ ...editPayment, notes: e.target.value })}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditPayment(null)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 text-white font-bold rounded-xl shadow-md hover:bg-amber-700"
                >
                  Update Payment Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------- MODAL 3: REMOVE / DELETE PAYMENT RECORD (ADMIN PERMISSION) ----------------- */}
      {deletePayment && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-rose-200">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="font-black text-lg text-gray-900">Remove Payment Receipt?</h3>
                <p className="text-xs text-rose-600 font-semibold">Admin Privilege Operation</p>
              </div>
            </div>

            <div className="p-3.5 bg-rose-50 rounded-xl border border-rose-200 text-xs space-y-1">
              <p className="font-bold text-gray-900">Payment #: <span className="text-rose-700">{deletePayment.payment_number}</span></p>
              <p className="text-gray-700">Party: <span className="font-bold">{deletePayment.party_name}</span> ({deletePayment.party_type})</p>
              <p className="text-gray-700">Amount: <span className="font-bold text-rose-700">₹{Number(deletePayment.amount).toFixed(2)}</span></p>
              <p className="text-[11px] text-rose-700 pt-1 border-t border-rose-200 font-medium">
                ⚠️ Removing this payment record will automatically revert ₹{Number(deletePayment.amount).toFixed(2)} back to the customer / supplier outstanding balance.
              </p>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletePayment(null)}
                className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-5 py-2 bg-rose-600 text-white font-bold rounded-xl shadow-md hover:bg-rose-700 text-xs"
              >
                Yes, Remove Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- MODAL 4: VIEW / PRINT PAYMENT RECEIPT ----------------- */}
      {viewReceipt && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl space-y-0">
            {/* Modal Header */}
            <div className="p-4 bg-[#2C221E] text-amber-50 flex items-center justify-between no-print">
              <span className="font-bold text-base text-amber-200 flex items-center space-x-2">
                <FileText className="w-4 h-4 text-[#C85A32]" />
                <span>Payment Receipt Voucher #{viewReceipt.payment_number}</span>
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => window.print()}
                  className="flex items-center space-x-1.5 bg-[#C85A32] text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:brightness-110"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Receipt</span>
                </button>
                <button onClick={() => setViewReceipt(null)} className="p-1.5 text-amber-300 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable Receipt Area */}
            <div id="printable-document" className="p-6 bg-white space-y-5 text-xs text-[#2C221E]">
              <div className="flex justify-between items-start border-b-2 border-[#C85A32] pb-4">
                <div className="flex items-center space-x-3">
                  {settings?.company_logo ? (
                    <img src={settings.company_logo} alt="Logo" className="w-12 h-12 object-contain rounded-lg border p-1" />
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#C85A32] to-[#B3391B] flex items-center justify-center text-white font-bold text-xl">
                      🏺
                    </div>
                  )}
                  <div>
                    <h2 className="font-black text-lg text-[#B3391B] uppercase">{settings?.company_name || 'DHANABAKIYA POTTERY'}</h2>
                    <p className="text-[10px] text-amber-800 font-bold uppercase">{settings?.tagline || 'Luxury in Clay'}</p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="px-2.5 py-1 bg-[#FDF2EE] text-[#B3391B] border border-[#F6D7CC] font-bold text-[10px] rounded uppercase">
                    PAYMENT RECEIPT
                  </span>
                  <p className="font-bold text-gray-900 mt-1">#{viewReceipt.payment_number}</p>
                  <p className="text-[10px] text-gray-500">Date: {viewReceipt.payment_date}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-[#FDF8F5] p-3 rounded-xl border border-amber-100">
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase">Received / Settled For:</span>
                  <p className="font-bold text-gray-900 text-sm">{viewReceipt.party_name}</p>
                  <p className="text-[11px] text-gray-600">Party Type: {viewReceipt.party_type}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase">Payment Method:</span>
                  <p className="font-bold text-gray-900 uppercase">{viewReceipt.payment_mode}</p>
                  <p className="text-[11px] text-gray-600">Status: Verified & Cleared</p>
                </div>
              </div>

              <div className="border-t border-b py-3 space-y-1">
                <div className="flex justify-between items-center text-sm font-black">
                  <span className="text-gray-700">Total Amount Paid:</span>
                  <span className="text-[#B3391B] text-base">₹{Number(viewReceipt.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <p className="text-[11px] font-bold text-amber-900 italic bg-[#FDF2EE] p-2 rounded border border-[#F6D7CC]">
                  {numberToWords(Number(viewReceipt.amount))}
                </p>
              </div>

              {viewReceipt.notes && (
                <div>
                  <span className="font-bold text-gray-700">Transaction Notes:</span>
                  <p className="text-gray-600 bg-gray-50 p-2 rounded border mt-0.5">{viewReceipt.notes}</p>
                </div>
              )}

              <div className="pt-6 flex justify-between items-end text-[10px] text-gray-500">
                <div>
                  <p>System Generated Voucher</p>
                  <p>Dhanabakiya Pottery ERP</p>
                </div>
                <div className="text-right border-t border-gray-400 pt-1 font-semibold">
                  Authorized Signature
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
