import React, { useState, useEffect } from 'react';
import { Sliders, Plus, Search, RefreshCw, Edit3, Trash2, X, AlertTriangle, Layers, Tag } from 'lucide-react';
import { apiFetch } from '../services/apiClient';
import { useNotification } from '../context/NotificationContext';

export default function Variants() {
  const { showToast } = useNotification();
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editVariant, setEditVariant] = useState(null);
  const [deleteVariant, setDeleteVariant] = useState(null);

  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const loadVariants = async () => {
    setLoading(true);
    const res = await apiFetch('variants/list.php');
    setLoading(false);
    if (res.success) setVariants(res.data.variants || []);
  };

  useEffect(() => { loadVariants(); }, []);

  const resetForm = () => {
    setName('');
    setDescription('');
  };

  // 1. ADD VARIANT
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Variant / Size Name is required.', 'warning');
      return;
    }

    const res = await apiFetch('variants/create.php', {
      method: 'POST',
      body: { name: name.trim(), description: description.trim() }
    });

    if (res.success) {
      showToast(`Size / Variant '${name}' created successfully!`, 'success');
      setShowAddModal(false);
      resetForm();
      loadVariants();
    } else {
      showToast(res.message || 'Failed to create variant', 'error');
    }
  };

  // 2. EDIT VARIANT
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editVariant || !editVariant.name.trim()) {
      showToast('Variant / Size Name is required.', 'warning');
      return;
    }

    const res = await apiFetch('variants/update.php', {
      method: 'POST',
      body: {
        id: editVariant.id,
        name: editVariant.name.trim(),
        description: editVariant.description || ''
      }
    });

    if (res.success) {
      showToast(res.message || 'Variant updated successfully!', 'success');
      setEditVariant(null);
      loadVariants();
    } else {
      showToast(res.message || 'Failed to update variant', 'error');
    }
  };

  // 3. REMOVE VARIANT
  const handleDeleteConfirm = async () => {
    if (!deleteVariant) return;

    const res = await apiFetch('variants/delete.php', {
      method: 'POST',
      body: { id: deleteVariant.id }
    });

    if (res.success) {
      showToast(res.message || 'Variant removed successfully!', 'success');
      setDeleteVariant(null);
      loadVariants();
    } else {
      showToast(res.message || 'Failed to remove variant', 'error');
    }
  };

  // Filtered Variants
  const filteredVariants = variants.filter(v => {
    const q = search.toLowerCase();
    return !search ||
      v.name?.toLowerCase().includes(q) ||
      v.description?.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">POTTERY SIZES & VARIANTS</h1>
          <p className="text-xs text-gray-500">Configure Dimensions, Capacities, and Weights (e.g., 1/2 KG, 1 KG, 1 1/4 KG, 2 KG, Small, Medium, Large)</p>
        </div>

        <button
          onClick={() => { resetForm(); setShowAddModal(true); }}
          className="flex items-center space-x-2 bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-md hover:brightness-110 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Size / Variant</span>
        </button>
      </div>

      {/* Summary KPI Card & Quick Presets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="pottery-card p-5 border-l-4 border-l-[#C85A32] flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Active Sizes</p>
            <h3 className="text-2xl font-black text-gray-900 mt-1">{variants.length} Variants</h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#FDF2EE] flex items-center justify-center text-[#C85A32]">
            <Sliders className="w-6 h-6" />
          </div>
        </div>

        <div className="pottery-card p-5 md:col-span-2 bg-[#FDF8F5] border border-amber-900/10 flex flex-col justify-center space-y-2">
          <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider flex items-center space-x-1">
            <Tag className="w-3.5 h-3.5 text-[#C85A32]" />
            <span>Common Pottery Capacity Standards</span>
          </span>
          <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
            <span className="px-2.5 py-1 bg-white border border-amber-200 text-amber-900 rounded-lg shadow-2xs">1/2 KG</span>
            <span className="px-2.5 py-1 bg-white border border-amber-200 text-amber-900 rounded-lg shadow-2xs">1 KG</span>
            <span className="px-2.5 py-1 bg-white border border-amber-200 text-amber-900 rounded-lg shadow-2xs">1 1/4 KG</span>
            <span className="px-2.5 py-1 bg-white border border-amber-200 text-amber-900 rounded-lg shadow-2xs">2 KG</span>
            <span className="px-2.5 py-1 bg-white border border-amber-200 text-amber-900 rounded-lg shadow-2xs">5 Litre</span>
            <span className="px-2.5 py-1 bg-white border border-amber-200 text-amber-900 rounded-lg shadow-2xs">Small</span>
            <span className="px-2.5 py-1 bg-white border border-amber-200 text-amber-900 rounded-lg shadow-2xs">Medium</span>
            <span className="px-2.5 py-1 bg-white border border-amber-200 text-amber-900 rounded-lg shadow-2xs">Large</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="pottery-card p-4 flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search variant name or description..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C85A32]"
          />
        </div>

        <button
          onClick={loadVariants}
          className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all"
          title="Refresh Data"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Variants Data Table */}
      <div className="pottery-card overflow-hidden rounded-2xl shadow-sm border border-amber-900/10">
        <div className="p-4 border-b border-gray-100 bg-[#FDF8F5] flex items-center justify-between">
          <h3 className="font-bold text-xs text-gray-700 uppercase tracking-wider">Pottery Size & Variant Catalogue</h3>
          <span className="text-[11px] text-gray-500 font-medium">Showing {filteredVariants.length} of {variants.length} entries</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#2C221E] text-amber-100 uppercase text-[11px] font-bold tracking-wider">
                <th className="p-3.5">ID</th>
                <th className="p-3.5">Variant / Size Name</th>
                <th className="p-3.5">Description / Specifications</th>
                <th className="p-3.5 text-center">Actions (Add, Edit, Remove)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredVariants.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-8 text-center text-gray-400">
                    No size/variant records found matching your search.
                  </td>
                </tr>
              ) : (
                filteredVariants.map(v => (
                  <tr key={v.id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="p-3.5 font-bold text-gray-500">#{v.id}</td>
                    <td className="p-3.5 font-bold text-[#B3391B] text-sm">
                      <span className="inline-block px-3 py-1 bg-amber-50 border border-amber-200 text-[#B3391B] font-bold rounded-lg">
                        {v.name}
                      </span>
                    </td>
                    <td className="p-3.5 text-gray-600 font-medium">{v.description || '-'}</td>
                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center space-x-1.5">
                        {/* Edit Variant */}
                        <button
                          onClick={() => setEditVariant({ ...v })}
                          title="Edit Variant"
                          className="p-1.5 text-amber-700 hover:text-amber-900 hover:bg-amber-100 rounded-lg transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        {/* Remove Variant */}
                        <button
                          onClick={() => setDeleteVariant(v)}
                          title="Remove Variant"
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

      {/* ----------------- MODAL 1: ADD VARIANT ----------------- */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-amber-900/10">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                <Sliders className="w-5 h-5 text-[#C85A32]" />
                <span>Add New Size / Variant</span>
              </h2>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Variant Name (e.g., 1 1/4 KG, 2 KG, Large) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 1 1/4 KG"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full border rounded-xl p-2.5 font-bold text-gray-900"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Description / Notes</label>
                <textarea
                  rows="2"
                  placeholder="Capacity details, weight range, usage..."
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
                  Save Variant
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------- MODAL 2: EDIT VARIANT ----------------- */}
      {editVariant && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-amber-900/10">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                <Edit3 className="w-5 h-5 text-amber-600" />
                <span>Edit Size / Variant #{editVariant.id}</span>
              </h2>
              <button onClick={() => setEditVariant(null)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Variant Name *</label>
                <input
                  type="text"
                  required
                  value={editVariant.name}
                  onChange={e => setEditVariant({ ...editVariant, name: e.target.value })}
                  className="w-full border rounded-xl p-2.5 font-bold text-gray-900"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Description / Notes</label>
                <textarea
                  rows="2"
                  value={editVariant.description || ''}
                  onChange={e => setEditVariant({ ...editVariant, description: e.target.value })}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditVariant(null)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 text-white font-bold rounded-xl shadow-md hover:bg-amber-700"
                >
                  Update Variant
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------- MODAL 3: REMOVE VARIANT ----------------- */}
      {deleteVariant && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-rose-200">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="font-black text-lg text-gray-900">Remove Size / Variant?</h3>
                <p className="text-xs text-rose-600 font-semibold">Confirm Deletion</p>
              </div>
            </div>

            <div className="p-3.5 bg-rose-50 rounded-xl border border-rose-200 text-xs space-y-1">
              <p className="font-bold text-gray-900">Variant Name: <span className="text-rose-700">{deleteVariant.name}</span></p>
              <p className="text-gray-700">Description: {deleteVariant.description || '-'}</p>
              <p className="text-[11px] text-rose-700 pt-1 border-t border-rose-200 font-medium">
                ⚠️ Removing this variant will remove it from future product size selections.
              </p>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteVariant(null)}
                className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-5 py-2 bg-rose-600 text-white font-bold rounded-xl shadow-md hover:bg-rose-700 text-xs"
              >
                Yes, Remove Variant
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
