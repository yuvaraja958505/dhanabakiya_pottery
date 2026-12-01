import React, { useState, useEffect } from 'react';
import { Truck, Plus, Search, RefreshCw, Edit3, Trash2, X, AlertTriangle } from 'lucide-react';
import { apiFetch } from '../services/apiClient';
import { useNotification } from '../context/NotificationContext';

export default function Suppliers() {
  const { showToast } = useNotification();
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Modals
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteSupplier, setDeleteSupplier] = useState(null);

  const [formData, setFormData] = useState({
    name: '', company: '', mobile: '', whatsapp: '', email: '', address: '', gstin: '', opening_balance: 0
  });

  const loadSuppliers = async () => {
    setLoading(true);
    const res = await apiFetch(`suppliers/list.php?search=${encodeURIComponent(search)}`);
    setLoading(false);
    if (res.success) setSuppliers(res.data.suppliers || []);
  };

  useEffect(() => { loadSuppliers(); }, [search]);

  const resetForm = () => {
    setFormData({ name: '', company: '', mobile: '', whatsapp: '', email: '', address: '', gstin: '', opening_balance: 0 });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = editingId ? 'suppliers/update.php' : 'suppliers/create.php';
    const payload = editingId ? { ...formData, id: editingId } : formData;

    const res = await apiFetch(endpoint, { method: 'POST', body: payload });
    if (res.success) {
      showToast(`Supplier ${editingId ? 'updated' : 'registered'} successfully!`, 'success');
      setShowModal(false);
      resetForm();
      loadSuppliers();
    } else {
      showToast(res.message || 'Operation failed', 'error');
    }
  };

  const handleEdit = (supp) => {
    setEditingId(supp.id);
    setFormData({
      name: supp.name,
      company: supp.company || '',
      mobile: supp.mobile,
      whatsapp: supp.whatsapp || supp.mobile,
      email: supp.email || '',
      address: supp.address || '',
      gstin: supp.gstin || '',
      opening_balance: supp.opening_balance || 0
    });
    setShowModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteSupplier) return;
    const res = await apiFetch('suppliers/delete.php', {
      method: 'POST',
      body: { id: deleteSupplier.id }
    });

    if (res.success) {
      showToast(res.message || 'Supplier removed successfully!', 'success');
      setDeleteSupplier(null);
      loadSuppliers();
    } else {
      showToast(res.message || 'Failed to remove supplier', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">SUPPLIER DIRECTORY</h1>
          <p className="text-xs text-gray-500">Manage Clay Artisans, Kiln Guilds, Edit & Correct Info, and Outstanding Balances</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowModal(true); }}
          className="flex items-center space-x-2 bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-md hover:brightness-110 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Supplier</span>
        </button>
      </div>

      <div className="pottery-card overflow-hidden rounded-2xl shadow-sm border border-amber-900/10">
        <div className="p-4 border-b border-gray-100 bg-[#FDF8F5] flex items-center justify-between">
          <div className="relative max-w-xs w-full">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Supplier Name, Mobile..."
              className="w-full pl-9 pr-4 py-1.5 border border-gray-200 rounded-xl text-xs font-semibold focus:border-[#C85A32]"
            />
          </div>
          <button onClick={loadSuppliers} className="p-2 text-gray-500 hover:text-gray-900"><RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /></button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#2C221E] text-amber-100 uppercase font-bold text-[11px] tracking-wider">
                <th className="p-3.5">Code</th>
                <th className="p-3.5">Supplier Name</th>
                <th className="p-3.5">Company / Guild</th>
                <th className="p-3.5">Mobile</th>
                <th className="p-3.5">Address</th>
                <th className="p-3.5 text-right">Current Payable</th>
                <th className="p-3.5 text-center">Actions (Edit / Remove)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {suppliers.map(s => (
                <tr key={s.id} className="hover:bg-amber-50/40 transition-colors">
                  <td className="p-3.5 font-bold text-[#B3391B]">{s.supplier_code}</td>
                  <td className="p-3.5 font-bold text-gray-900">{s.name}</td>
                  <td className="p-3.5 text-gray-600">{s.company || '-'}</td>
                  <td className="p-3.5 text-gray-600 font-semibold">{s.mobile}</td>
                  <td className="p-3.5 text-gray-500 max-w-xs truncate">{s.address || '-'}</td>
                  <td className="p-3.5 text-right font-black text-rose-700">₹{Number(s.current_balance).toFixed(2)}</td>
                  <td className="p-3.5 text-center">
                    <div className="flex items-center justify-center space-x-1.5">
                      <button onClick={() => handleEdit(s)} title="Edit & Correct Details" className="p-1.5 text-amber-700 hover:text-amber-900 hover:bg-amber-100 rounded-lg transition-colors">
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button onClick={() => setDeleteSupplier(s)} title="Remove Supplier" className="p-1.5 text-rose-600 hover:text-rose-900 hover:bg-rose-50 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: ADD / EDIT SUPPLIER */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-amber-900/10">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-black text-gray-900">{editingId ? 'Edit Supplier Details' : 'Register New Supplier'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700">Supplier / Guild Name *</label>
                <input type="text" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full border rounded-xl px-3 py-2 font-bold mt-1" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-gray-700">Mobile *</label>
                  <input type="text" required value={formData.mobile} onChange={e => setFormData({ ...formData, mobile: e.target.value })} className="w-full border rounded-xl px-3 py-2 font-semibold mt-1" />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Company / Guild</label>
                  <input type="text" value={formData.company} onChange={e => setFormData({ ...formData, company: e.target.value })} className="w-full border rounded-xl px-3 py-2 font-semibold mt-1" />
                </div>
              </div>
              <div>
                <label className="font-bold text-gray-700">Address</label>
                <textarea rows="2" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} className="w-full border rounded-xl px-3 py-2 font-semibold mt-1"></textarea>
              </div>
              <div className="flex justify-end space-x-2 pt-3 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-[#C85A32] text-white font-bold rounded-xl shadow-md hover:brightness-110">{editingId ? 'Update Supplier' : 'Register Supplier'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: REMOVE SUPPLIER */}
      {deleteSupplier && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-rose-200">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="font-black text-lg text-gray-900">Remove Supplier?</h3>
                <p className="text-xs text-rose-600 font-semibold">Confirm Deletion</p>
              </div>
            </div>

            <div className="p-3.5 bg-rose-50 rounded-xl border border-rose-200 text-xs space-y-1">
              <p className="font-bold text-gray-900">Supplier: <span className="text-rose-700">{deleteSupplier.name}</span></p>
              <p className="text-gray-700">Mobile: <span className="font-bold">{deleteSupplier.mobile}</span></p>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button type="button" onClick={() => setDeleteSupplier(null)} className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50 text-xs">Cancel</button>
              <button type="button" onClick={handleDeleteConfirm} className="px-5 py-2 bg-rose-600 text-white font-bold rounded-xl shadow-md hover:bg-rose-700 text-xs">Yes, Remove Supplier</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
