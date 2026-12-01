import React, { useState, useEffect } from 'react';
import { ReceiptIndianRupee, Plus, RefreshCw, Search, Edit3, Trash2, Eye, X, CheckCircle2, AlertTriangle, FileText, Tag, Calendar, CreditCard } from 'lucide-react';
import { apiFetch } from '../services/apiClient';
import { useNotification } from '../context/NotificationContext';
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

export default function Expenses() {
  const { showToast } = useNotification();
  const { settings } = useSettings();

  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editExpense, setEditExpense] = useState(null);
  const [deleteExpense, setDeleteExpense] = useState(null);
  const [viewVoucher, setViewVoucher] = useState(null);

  // Form State
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMode, setPaymentMode] = useState('CASH');
  const [description, setDescription] = useState('');

  const loadExpenses = async () => {
    setLoading(true);
    const res = await apiFetch('expenses/list.php');
    setLoading(false);
    if (res.success) {
      setExpenses(res.data.expenses || []);
      setCategories(res.data.categories || []);
    }
  };

  useEffect(() => { loadExpenses(); }, []);

  const totalExpenseAmount = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

  // Reset Add Form
  const resetForm = () => {
    setCategoryId('');
    setAmount('');
    setDate(new Date().toISOString().split('T')[0]);
    setPaymentMode('CASH');
    setDescription('');
  };

  // 1. ADD EXPENSE
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!categoryId || !amount || Number(amount) <= 0) {
      showToast('Select Category and enter a valid positive expense amount.', 'warning');
      return;
    }

    const res = await apiFetch('expenses/create.php', {
      method: 'POST',
      body: {
        category_id: Number(categoryId),
        amount: Number(amount),
        date,
        payment_mode: paymentMode,
        description
      }
    });

    if (res.success) {
      showToast(res.message || 'Expense recorded successfully!', 'success');
      setShowAddModal(false);
      resetForm();
      loadExpenses();
    } else {
      showToast(res.message || 'Failed to record expense', 'error');
    }
  };

  // 2. EDIT EXPENSE
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editExpense || !editExpense.category_id || !editExpense.amount || Number(editExpense.amount) <= 0) {
      showToast('Select Category and enter a valid positive amount.', 'warning');
      return;
    }

    const res = await apiFetch('expenses/update.php', {
      method: 'POST',
      body: {
        id: editExpense.id,
        category_id: Number(editExpense.category_id),
        amount: Number(editExpense.amount),
        date: editExpense.date,
        payment_mode: editExpense.payment_mode,
        description: editExpense.description
      }
    });

    if (res.success) {
      showToast(res.message || 'Expense updated successfully!', 'success');
      setEditExpense(null);
      loadExpenses();
    } else {
      showToast(res.message || 'Failed to update expense', 'error');
    }
  };

  // 3. REMOVE EXPENSE
  const handleDeleteConfirm = async () => {
    if (!deleteExpense) return;

    const res = await apiFetch('expenses/delete.php', {
      method: 'POST',
      body: { id: deleteExpense.id }
    });

    if (res.success) {
      showToast(res.message || 'Expense removed successfully!', 'success');
      setDeleteExpense(null);
      loadExpenses();
    } else {
      showToast(res.message || 'Failed to remove expense', 'error');
    }
  };

  // Filtered Expenses
  const filteredExpenses = expenses.filter(e => {
    const matchCategory = filterCategory === 'ALL' || String(e.category_id) === String(filterCategory);
    const q = search.toLowerCase();
    const matchSearch = !search ||
      e.expense_number?.toLowerCase().includes(q) ||
      e.category_name?.toLowerCase().includes(q) ||
      e.description?.toLowerCase().includes(q) ||
      e.payment_mode?.toLowerCase().includes(q);
    return matchCategory && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">OPERATIONAL EXPENSES MANAGEMENT</h1>
          <p className="text-xs text-gray-500">Log, Edit, Remove, and Track Electricity, Kiln Fuel, Freight, Straw Packaging, and Salaries</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => { resetForm(); setShowAddModal(true); }}
            className="flex items-center space-x-2 bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-md hover:brightness-110 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Record New Expense</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="pottery-card p-5 border-l-4 border-l-[#C85A32] flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Operational Expenses</p>
            <h3 className="text-2xl font-black text-gray-900 mt-1">
              ₹{totalExpenseAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#FDF2EE] flex items-center justify-center text-[#C85A32]">
            <ReceiptIndianRupee className="w-6 h-6" />
          </div>
        </div>

        <div className="pottery-card p-5 border-l-4 border-l-amber-600 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Recorded Entries</p>
            <h3 className="text-2xl font-black text-gray-900 mt-1">{expenses.length} Records</h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
            <Tag className="w-6 h-6" />
          </div>
        </div>

        <div className="pottery-card p-5 border-l-4 border-l-emerald-600 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Average Expense / Entry</p>
            <h3 className="text-2xl font-black text-gray-900 mt-1">
              ₹{expenses.length > 0 ? (totalExpenseAmount / expenses.length).toFixed(2) : '0.00'}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <Calendar className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="pottery-card p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by Expense #, Category, Mode, Description..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C85A32]"
            />
          </div>

          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            className="border rounded-xl px-3 py-2 text-xs font-bold bg-gray-50 focus:bg-white"
          >
            <option value="ALL">All Categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <button
          onClick={loadExpenses}
          className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all"
          title="Refresh Data"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Expense Records Data Table */}
      <div className="pottery-card overflow-hidden rounded-2xl shadow-sm border border-amber-900/10">
        <div className="p-4 border-b border-gray-100 bg-[#FDF8F5] flex items-center justify-between">
          <h3 className="font-bold text-xs text-gray-700 uppercase tracking-wider">Operational Expense Log</h3>
          <span className="text-[11px] text-gray-500 font-medium">Showing {filteredExpenses.length} of {expenses.length} entries</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#2C221E] text-amber-100 uppercase text-[11px] font-bold tracking-wider">
                <th className="p-3.5">Expense #</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5 text-right">Amount (₹)</th>
                <th className="p-3.5 text-center">Payment Mode</th>
                <th className="p-3.5">Description</th>
                <th className="p-3.5 text-center">Actions (Add, Edit, Remove)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-gray-400">
                    No expense records found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map(e => (
                  <tr key={e.id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="p-3.5 font-bold text-[#B3391B]">{e.expense_number}</td>
                    <td className="p-3.5 text-gray-600 font-medium">{e.date}</td>
                    <td className="p-3.5 font-bold text-gray-900">
                      <span className="inline-block px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-200 rounded-lg text-[11px]">
                        {e.category_name}
                      </span>
                    </td>
                    <td className="p-3.5 text-right font-black text-[#B3391B] text-sm">
                      ₹{Number(e.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-3.5 text-center">
                      <span className="px-2.5 py-1 bg-gray-100 border text-gray-800 rounded-lg font-bold text-[10px] uppercase">
                        {e.payment_mode}
                      </span>
                    </td>
                    <td className="p-3.5 text-gray-600 truncate max-w-xs">{e.description || '-'}</td>
                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center space-x-1.5">
                        {/* View Voucher */}
                        <button
                          onClick={() => setViewVoucher(e)}
                          title="View & Print Voucher"
                          className="p-1.5 text-gray-600 hover:text-[#C85A32] hover:bg-amber-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* Edit Expense Record */}
                        <button
                          onClick={() => setEditExpense({ ...e })}
                          title="Edit Expense Record"
                          className="p-1.5 text-amber-700 hover:text-amber-900 hover:bg-amber-100 rounded-lg transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        {/* Remove Expense Record */}
                        <button
                          onClick={() => setDeleteExpense(e)}
                          title="Remove Expense Record"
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

      {/* ----------------- MODAL 1: ADD EXPENSE RECORD ----------------- */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-amber-900/10">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                <ReceiptIndianRupee className="w-5 h-5 text-[#C85A32]" />
                <span>Log New Expense</span>
              </h2>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Expense Category *</label>
                <select
                  required
                  value={categoryId}
                  onChange={e => setCategoryId(e.target.value)}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                >
                  <option value="">-- Choose Category --</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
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
                <label className="font-bold text-gray-700 block mb-1">Expense Date *</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Description / Particulars</label>
                <textarea
                  rows="2"
                  placeholder="Details e.g. Kiln wood fuel shipment, Electricity bill..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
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
                  Save Expense Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------- MODAL 2: EDIT EXPENSE RECORD ----------------- */}
      {editExpense && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-amber-900/10">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                <Edit3 className="w-5 h-5 text-amber-600" />
                <span>Edit Expense #{editExpense.expense_number}</span>
              </h2>
              <button onClick={() => setEditExpense(null)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Expense Category *</label>
                <select
                  required
                  value={editExpense.category_id}
                  onChange={e => setEditExpense({ ...editExpense, category_id: e.target.value })}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                >
                  <option value="">-- Choose Category --</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Amount (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editExpense.amount}
                    onChange={e => setEditExpense({ ...editExpense, amount: e.target.value })}
                    className="w-full border rounded-xl p-2.5 font-bold text-gray-900"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Payment Mode *</label>
                  <select
                    value={editExpense.payment_mode}
                    onChange={e => setEditExpense({ ...editExpense, payment_mode: e.target.value })}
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
                <label className="font-bold text-gray-700 block mb-1">Expense Date *</label>
                <input
                  type="date"
                  required
                  value={editExpense.date}
                  onChange={e => setEditExpense({ ...editExpense, date: e.target.value })}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Description / Particulars</label>
                <textarea
                  rows="2"
                  value={editExpense.description || ''}
                  onChange={e => setEditExpense({ ...editExpense, description: e.target.value })}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditExpense(null)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 text-white font-bold rounded-xl shadow-md hover:bg-amber-700"
                >
                  Update Expense Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------- MODAL 3: REMOVE EXPENSE RECORD ----------------- */}
      {deleteExpense && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-rose-200">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="font-black text-lg text-gray-900">Remove Expense Record?</h3>
                <p className="text-xs text-rose-600 font-semibold">Confirm Deletion</p>
              </div>
            </div>

            <div className="p-3.5 bg-rose-50 rounded-xl border border-rose-200 text-xs space-y-1">
              <p className="font-bold text-gray-900">Expense #: <span className="text-rose-700">{deleteExpense.expense_number}</span></p>
              <p className="text-gray-700">Category: <span className="font-bold">{deleteExpense.category_name}</span></p>
              <p className="text-gray-700">Amount: <span className="font-bold text-rose-700">₹{Number(deleteExpense.amount).toFixed(2)}</span></p>
              <p className="text-[11px] text-rose-700 pt-1 border-t border-rose-200 font-medium">
                ⚠️ Removing this expense entry will recalculate total operational expense calculations.
              </p>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteExpense(null)}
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

      {/* ----------------- MODAL 4: VIEW EXPENSE VOUCHER ----------------- */}
      {viewVoucher && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl space-y-0">
            {/* Modal Header */}
            <div className="p-4 bg-[#2C221E] text-amber-50 flex items-center justify-between no-print">
              <span className="font-bold text-base text-amber-200 flex items-center space-x-2">
                <FileText className="w-4 h-4 text-[#C85A32]" />
                <span>Expense Voucher #{viewVoucher.expense_number}</span>
              </span>
              <div className="flex items-center space-x-2">
                <button onClick={() => setViewVoucher(null)} className="p-1.5 text-amber-300 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Voucher Body */}
            <div className="p-6 bg-white space-y-5 text-xs text-[#2C221E]">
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
                    <p className="text-[10px] text-amber-800 font-bold uppercase">OPERATIONAL EXPENSE VOUCHER</p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-bold text-gray-900">#{viewVoucher.expense_number}</p>
                  <p className="text-[10px] text-gray-500">Date: {viewVoucher.date}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-[#FDF8F5] p-3 rounded-xl border border-amber-100">
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase">Expense Category:</span>
                  <p className="font-bold text-gray-900 text-sm">{viewVoucher.category_name}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase">Payment Mode:</span>
                  <p className="font-bold text-gray-900 uppercase">{viewVoucher.payment_mode}</p>
                </div>
              </div>

              <div className="border-t border-b py-3 space-y-1">
                <div className="flex justify-between items-center text-sm font-black">
                  <span className="text-gray-700">Amount Paid:</span>
                  <span className="text-[#B3391B] text-base">₹{Number(viewVoucher.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                </div>
                <p className="text-[11px] font-bold text-amber-900 italic bg-[#FDF2EE] p-2 rounded border border-[#F6D7CC]">
                  {numberToWords(Number(viewVoucher.amount))}
                </p>
              </div>

              {viewVoucher.description && (
                <div>
                  <span className="font-bold text-gray-700">Particulars / Description:</span>
                  <p className="text-gray-600 bg-gray-50 p-2 rounded border mt-0.5">{viewVoucher.description}</p>
                </div>
              )}

              <div className="pt-4 flex justify-between items-end text-[10px] text-gray-500">
                <div>
                  <p>Dhanabakiya Pottery ERP</p>
                </div>
                <div className="text-right border-t border-gray-400 pt-1 font-semibold">
                  Authorized Signatory
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
