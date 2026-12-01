import React, { useState, useEffect } from 'react';
import { FolderTree, Plus, Search, RefreshCw, Edit3, Trash2, X, AlertTriangle, Layers, Tag, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../services/apiClient';
import { useNotification } from '../context/NotificationContext';

export default function Categories() {
  const { showToast } = useNotification();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [editCategory, setEditCategory] = useState(null);
  const [deleteCategory, setDeleteCategory] = useState(null);

  // Add Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('ACTIVE');

  const loadCategories = async () => {
    setLoading(true);
    const res = await apiFetch('categories/list.php');
    setLoading(false);
    if (res.success) setCategories(res.data.categories || []);
  };

  useEffect(() => { loadCategories(); }, []);

  const resetForm = () => {
    setName('');
    setDescription('');
    setStatus('ACTIVE');
  };

  // 1. ADD CATEGORY
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Category Name is required.', 'warning');
      return;
    }

    const res = await apiFetch('categories/create.php', {
      method: 'POST',
      body: { name: name.trim(), description: description.trim(), status }
    });

    if (res.success) {
      showToast(`Category '${name}' created successfully!`, 'success');
      setShowAddModal(false);
      resetForm();
      loadCategories();
    } else {
      showToast(res.message || 'Failed to create category', 'error');
    }
  };

  // 2. EDIT CATEGORY (Correct spelling, rename, edit description, modify status)
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editCategory || !editCategory.name.trim()) {
      showToast('Category Name is required.', 'warning');
      return;
    }

    const res = await apiFetch('categories/update.php', {
      method: 'POST',
      body: {
        id: editCategory.id,
        name: editCategory.name.trim(),
        description: editCategory.description || '',
        status: editCategory.status || 'ACTIVE'
      }
    });

    if (res.success) {
      showToast(res.message || 'Category details updated successfully!', 'success');
      setEditCategory(null);
      loadCategories();
    } else {
      showToast(res.message || 'Failed to update category', 'error');
    }
  };

  // 3. REMOVE CATEGORY
  const handleDeleteConfirm = async () => {
    if (!deleteCategory) return;

    const res = await apiFetch('categories/delete.php', {
      method: 'POST',
      body: { id: deleteCategory.id }
    });

    if (res.success) {
      showToast(res.message || 'Category removed successfully!', 'success');
      setDeleteCategory(null);
      loadCategories();
    } else {
      showToast(res.message || 'Failed to remove category', 'error');
    }
  };

  // Filtered Categories
  const filteredCategories = categories.filter(c => {
    const q = search.toLowerCase();
    return !search ||
      c.name?.toLowerCase().includes(q) ||
      c.description?.toLowerCase().includes(q);
  });

  const totalProducts = categories.reduce((sum, c) => sum + Number(c.product_count || 0), 0);
  const activeCount = categories.filter(c => c.status === 'ACTIVE' || !c.status).length;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">PRODUCT CATEGORIES MANAGEMENT</h1>
          <p className="text-xs text-gray-500">Add, Edit, and Remove Categories. Modify Category Names, Descriptions, and Correct Spelling Mistakes anytime.</p>
        </div>

        <button
          onClick={() => { resetForm(); setShowAddModal(true); }}
          className="flex items-center space-x-2 bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-md hover:brightness-110 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Category</span>
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="pottery-card p-5 border-l-4 border-l-[#C85A32] flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Categories</p>
            <h3 className="text-2xl font-black text-gray-900 mt-1">{categories.length} Categories</h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#FDF2EE] flex items-center justify-center text-[#C85A32]">
            <FolderTree className="w-6 h-6" />
          </div>
        </div>

        <div className="pottery-card p-5 border-l-4 border-l-emerald-600 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Active Status</p>
            <h3 className="text-2xl font-black text-gray-900 mt-1">{activeCount} Active</h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="pottery-card p-5 border-l-4 border-l-amber-600 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Mapped Catalog Products</p>
            <h3 className="text-2xl font-black text-gray-900 mt-1">{totalProducts} Products</h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
            <Layers className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="pottery-card p-4 flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search category name or description..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C85A32]"
          />
        </div>

        <button
          onClick={loadCategories}
          className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-xl transition-all"
          title="Refresh Data"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Categories Data Table */}
      <div className="pottery-card overflow-hidden rounded-2xl shadow-sm border border-amber-900/10">
        <div className="p-4 border-b border-gray-100 bg-[#FDF8F5] flex items-center justify-between">
          <h3 className="font-bold text-xs text-gray-700 uppercase tracking-wider">Product Categories List</h3>
          <span className="text-[11px] text-gray-500 font-medium">Showing {filteredCategories.length} of {categories.length} entries</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#2C221E] text-amber-100 uppercase text-[11px] font-bold tracking-wider">
                <th className="p-3.5">ID</th>
                <th className="p-3.5">Category Name</th>
                <th className="p-3.5">Description</th>
                <th className="p-3.5 text-center">Mapped Products</th>
                <th className="p-3.5 text-center">Status</th>
                <th className="p-3.5 text-center">Actions (Add, Edit, Remove)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredCategories.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-gray-400">
                    No categories found matching your search.
                  </td>
                </tr>
              ) : (
                filteredCategories.map(c => (
                  <tr key={c.id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="p-3.5 font-bold text-gray-500">#{c.id}</td>
                    <td className="p-3.5 font-bold text-[#B3391B] text-sm">
                      <span className="inline-block px-3 py-1 bg-amber-50 border border-amber-200 text-[#B3391B] font-bold rounded-lg">
                        {c.name}
                      </span>
                    </td>
                    <td className="p-3.5 text-gray-600 font-medium max-w-xs truncate">{c.description || '-'}</td>
                    <td className="p-3.5 text-center font-bold text-gray-800">
                      <span className="px-2 py-0.5 bg-gray-100 border rounded font-semibold text-[11px]">
                        {c.product_count || 0} Products
                      </span>
                    </td>
                    <td className="p-3.5 text-center">
                      <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] ${
                        c.status === 'INACTIVE' ? 'bg-gray-100 text-gray-600 border' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {c.status || 'ACTIVE'}
                      </span>
                    </td>
                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center space-x-1.5">
                        {/* Edit Category */}
                        <button
                          onClick={() => setEditCategory({ ...c })}
                          title="Edit Category Details & Spelling"
                          className="p-1.5 text-amber-700 hover:text-amber-900 hover:bg-amber-100 rounded-lg transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        {/* Remove Category */}
                        <button
                          onClick={() => setDeleteCategory(c)}
                          title="Remove Category"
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

      {/* ----------------- MODAL 1: ADD CATEGORY ----------------- */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-amber-900/10">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                <FolderTree className="w-5 h-5 text-[#C85A32]" />
                <span>Add New Category</span>
              </h2>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cooking Pottery, Tea & Coffee Sets..."
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full border rounded-xl p-2.5 font-bold text-gray-900"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Description / Notes</label>
                <textarea
                  rows="2"
                  placeholder="Category description or items listed..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                ></textarea>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Status</label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value)}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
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
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------- MODAL 2: EDIT CATEGORY (Full flexibility) ----------------- */}
      {editCategory && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-amber-900/10">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h2 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                  <Edit3 className="w-5 h-5 text-amber-600" />
                  <span>Edit Category Details #{editCategory.id}</span>
                </h2>
                <p className="text-[11px] text-gray-500">Correct spelling errors, rename, clear, or update info anytime.</p>
              </div>
              <button onClick={() => setEditCategory(null)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  value={editCategory.name}
                  onChange={e => setEditCategory({ ...editCategory, name: e.target.value })}
                  className="w-full border rounded-xl p-2.5 font-bold text-gray-900"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Description / Notes</label>
                <textarea
                  rows="2"
                  value={editCategory.description || ''}
                  onChange={e => setEditCategory({ ...editCategory, description: e.target.value })}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                ></textarea>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Status</label>
                <select
                  value={editCategory.status || 'ACTIVE'}
                  onChange={e => setEditCategory({ ...editCategory, status: e.target.value })}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setEditCategory(null)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 text-white font-bold rounded-xl shadow-md hover:bg-amber-700"
                >
                  Update Category Info
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------- MODAL 3: REMOVE CATEGORY ----------------- */}
      {deleteCategory && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-rose-200">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="font-black text-lg text-gray-900">Remove Category?</h3>
                <p className="text-xs text-rose-600 font-semibold">Confirm Deletion</p>
              </div>
            </div>

            <div className="p-3.5 bg-rose-50 rounded-xl border border-rose-200 text-xs space-y-1">
              <p className="font-bold text-gray-900">Category Name: <span className="text-rose-700">{deleteCategory.name}</span></p>
              <p className="text-gray-700">Mapped Products: <span className="font-bold">{deleteCategory.product_count || 0} Products</span></p>
              <p className="text-[11px] text-rose-700 pt-1 border-t border-rose-200 font-medium">
                ⚠️ Removing this category will unlink mapped products (sets their category to Unassigned).
              </p>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteCategory(null)}
                className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-5 py-2 bg-rose-600 text-white font-bold rounded-xl shadow-md hover:bg-rose-700 text-xs"
              >
                Yes, Remove Category
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
