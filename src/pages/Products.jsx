import React, { useState, useEffect } from 'react';
import { Package, Plus, Search, RefreshCw, Edit, Trash2, AlertTriangle, X, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../services/apiClient';
import { useNotification } from '../context/NotificationContext';

export default function Products() {
  const { showToast } = useNotification();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [variants, setVariants] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteProduct, setDeleteProduct] = useState(null);

  const [formData, setFormData] = useState({
    product_code: '', sku: '', name: '', name_tamil: '', category_id: '', variant_id: '',
    purchase_price: 0, selling_price: 0, wholesale_price: 0, min_stock: 5, opening_stock: 0, description: ''
  });

  const loadData = async () => {
    const [pRes, cRes, vRes] = await Promise.all([
      apiFetch(`products/list.php?search=${encodeURIComponent(search)}&category_id=${selectedCategory}`),
      apiFetch('categories/list.php'),
      apiFetch('variants/list.php')
    ]);

    if (pRes.success) setProducts(pRes.data.products || []);
    if (cRes.success) setCategories(cRes.data.categories || []);
    if (vRes.success) setVariants(vRes.data.variants || []);
  };

  useEffect(() => { loadData(); }, [search, selectedCategory]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = editingId ? 'products/update.php' : 'products/create.php';
    const payload = editingId ? { ...formData, id: editingId } : formData;

    const res = await apiFetch(endpoint, { method: 'POST', body: payload });
    if (res.success) {
      showToast(`Product ${editingId ? 'updated' : 'created'} successfully!`, 'success');
      setShowModal(false);
      setEditingId(null);
      setFormData({
        product_code: '', sku: '', name: '', name_tamil: '', category_id: '', variant_id: '',
        purchase_price: 0, selling_price: 0, wholesale_price: 0, min_stock: 5, opening_stock: 0, description: ''
      });
      loadData();
    } else {
      showToast(res.message || 'Operation failed', 'error');
    }
  };

  const handleEdit = (prod) => {
    setEditingId(prod.id);
    setFormData({
      product_code: prod.product_code,
      sku: prod.sku || '',
      name: prod.name,
      name_tamil: prod.name_tamil || '',
      category_id: prod.category_id || '',
      variant_id: prod.variant_id || '',
      purchase_price: prod.purchase_price,
      selling_price: prod.selling_price,
      wholesale_price: prod.wholesale_price,
      min_stock: prod.min_stock,
      opening_stock: prod.opening_stock,
      description: prod.description || ''
    });
    setShowModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteProduct) return;
    const res = await apiFetch('products/delete.php', {
      method: 'POST',
      body: { id: deleteProduct.id }
    });

    if (res.success) {
      showToast(res.message || 'Product removed successfully!', 'success');
      setDeleteProduct(null);
      loadData();
    } else {
      showToast(res.message || 'Failed to remove product', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">PRODUCT CATALOG & VARIANTS</h1>
          <p className="text-xs text-gray-500">Manage Product Codes (e.g. DB00001), Names, Tamil Translation, Multiple Sizes/Variants, and Prices</p>
        </div>
        <button
          onClick={() => { setEditingId(null); setFormData({ product_code: '', sku: '', name: '', name_tamil: '', category_id: '', variant_id: '', purchase_price: 0, selling_price: 0, wholesale_price: 0, min_stock: 5, opening_stock: 0, description: '' }); setShowModal(true); }}
          className="flex items-center space-x-2 bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-md hover:brightness-110 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      <div className="pottery-card overflow-hidden rounded-2xl shadow-sm border border-amber-900/10">
        <div className="p-4 border-b border-gray-100 bg-[#FDF8F5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3 flex-1 max-w-md">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Product Code (DB00001), Name, Variant..."
                className="w-full pl-9 pr-4 py-1.5 border border-gray-200 rounded-xl text-xs font-semibold focus:border-[#C85A32]"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-gray-700 focus:border-[#C85A32]"
            >
              <option value="">All Categories</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <button onClick={loadData} className="p-2 text-gray-500 hover:text-gray-900"><RefreshCw className="w-4 h-4" /></button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#2C221E] text-amber-100 uppercase font-bold border-b text-[11px] tracking-wider">
                <th className="p-3.5">Product Code</th>
                <th className="p-3.5">Full Product Name & Size/Variant</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5 text-right">Cost Price</th>
                <th className="p-3.5 text-right">Selling Price</th>
                <th className="p-3.5 text-center">Stock Balance</th>
                <th className="p-3.5 text-center">Damaged</th>
                <th className="p-3.5 text-center">Actions (Edit / Remove)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-amber-50/40 transition-colors">
                  <td className="p-3.5 font-bold text-[#B3391B]">
                    <span className="px-2.5 py-1 bg-amber-50 border border-amber-200 rounded-lg text-[#B3391B] font-bold">
                      {p.product_code}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <p className="font-bold text-gray-900 text-sm">
                      {p.product_code} – {p.name} {p.variant_name ? `– ${p.variant_name}` : ''}
                    </p>
                    {p.name_tamil && <p className="text-[10px] text-gray-500 font-semibold">{p.name_tamil}</p>}
                  </td>
                  <td className="p-3.5 text-gray-600 font-medium">{p.category_name || '-'}</td>
                  <td className="p-3.5 text-right text-gray-500">₹{Number(p.purchase_price).toFixed(2)}</td>
                  <td className="p-3.5 text-right font-black text-gray-900">₹{Number(p.selling_price).toFixed(2)}</td>
                  <td className="p-3.5 text-center">
                    <span className={`px-2.5 py-1 rounded-full font-black text-xs ${
                      p.current_stock > p.min_stock ? 'bg-emerald-100 text-emerald-800' :
                      p.current_stock > 0 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {p.current_stock}
                    </span>
                  </td>
                  <td className="p-3.5 text-center">
                    <span className={`px-2 py-0.5 rounded font-bold text-xs ${p.damaged_stock > 0 ? 'bg-rose-100 text-rose-900' : 'text-gray-400'}`}>
                      {p.damaged_stock}
                    </span>
                  </td>
                  <td className="p-3.5 text-center">
                    <div className="flex items-center justify-center space-x-1.5">
                      <button onClick={() => handleEdit(p)} title="Edit Product Details" className="p-1.5 text-amber-700 hover:text-amber-900 hover:bg-amber-100 rounded-lg transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button onClick={() => setDeleteProduct(p)} title="Remove Product" className="p-1.5 text-rose-600 hover:text-rose-900 hover:bg-rose-50 rounded-lg transition-colors">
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

      {/* MODAL 1: ADD / EDIT PRODUCT */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-xl w-full space-y-4 shadow-2xl border border-amber-900/10">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-black text-gray-900">{editingId ? 'Edit Product Details' : 'Add New Pottery Product'}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Product Code (e.g. DB00001) *</label>
                  <input
                    type="text"
                    value={formData.product_code}
                    onChange={e => setFormData({ ...formData, product_code: e.target.value })}
                    placeholder="e.g. DB00001"
                    className="w-full border rounded-xl px-3 py-2 font-bold text-gray-900 mt-1"
                  />
                  <span className="text-[10px] text-gray-500">Multiple sizes can share same Product Code</span>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Product Name (English) *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Tulasimadam"
                    className="w-full border rounded-xl px-3 py-2 font-bold mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Tamil Name</label>
                  <input
                    type="text"
                    value={formData.name_tamil}
                    onChange={e => setFormData({ ...formData, name_tamil: e.target.value })}
                    placeholder="எ.கா. துளசிமாடம்"
                    className="w-full border rounded-xl px-3 py-2 font-semibold mt-1"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Category</label>
                  <select
                    value={formData.category_id}
                    onChange={e => setFormData({ ...formData, category_id: e.target.value })}
                    className="w-full border rounded-xl px-3 py-2 font-semibold mt-1"
                  >
                    <option value="">Select Category</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Size / Variant *</label>
                  <select
                    value={formData.variant_id}
                    onChange={e => setFormData({ ...formData, variant_id: e.target.value })}
                    className="w-full border rounded-xl px-3 py-2 font-bold text-[#B3391B] mt-1"
                  >
                    <option value="">Select Size / Variant</option>
                    {variants.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-gray-700">Purchase Cost (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.purchase_price}
                    onChange={e => setFormData({ ...formData, purchase_price: e.target.value })}
                    className="w-full border rounded-xl px-3 py-2 font-bold mt-1"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Retail Selling Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.selling_price}
                    onChange={e => setFormData({ ...formData, selling_price: e.target.value })}
                    className="w-full border rounded-xl px-3 py-2 font-bold text-emerald-800 mt-1"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Opening Stock Qty</label>
                  <input
                    type="number"
                    disabled={!!editingId}
                    value={formData.opening_stock}
                    onChange={e => setFormData({ ...formData, opening_stock: e.target.value })}
                    className="w-full border rounded-xl px-3 py-2 font-bold mt-1 disabled:bg-gray-100"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-700">Product Description</label>
                <textarea
                  rows="2"
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detailed specs or dimensions..."
                  className="w-full border rounded-xl px-3 py-2 font-semibold mt-1"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-xl font-bold">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-[#C85A32] text-white font-bold rounded-xl shadow-md hover:brightness-110">{editingId ? 'Update Product Details' : 'Save Product'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: REMOVE PRODUCT */}
      {deleteProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-rose-200">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="font-black text-lg text-gray-900">Remove Product?</h3>
                <p className="text-xs text-rose-600 font-semibold">Confirm Deletion</p>
              </div>
            </div>

            <div className="p-3.5 bg-rose-50 rounded-xl border border-rose-200 text-xs space-y-1">
              <p className="font-bold text-gray-900">Product: <span className="text-rose-700">{deleteProduct.product_code} – {deleteProduct.name}</span></p>
              <p className="text-gray-700">Stock Balance: <span className="font-bold">{deleteProduct.current_stock} pcs</span></p>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button type="button" onClick={() => setDeleteProduct(null)} className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50 text-xs">Cancel</button>
              <button type="button" onClick={handleDeleteConfirm} className="px-5 py-2 bg-rose-600 text-white font-bold rounded-xl shadow-md hover:bg-rose-700 text-xs">Yes, Remove Product</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
