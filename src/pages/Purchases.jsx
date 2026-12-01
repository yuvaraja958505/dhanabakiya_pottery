import React, { useState, useEffect } from 'react';
import { ShoppingCart, Plus, Search, RefreshCw, Eye, Edit3, Trash2, X, UserPlus, PackagePlus, Printer, AlertTriangle, FileText } from 'lucide-react';
import { apiFetch } from '../services/apiClient';
import { useNotification } from '../context/NotificationContext';
import { useSettings } from '../context/SettingsContext';

export default function Purchases() {
  const { showToast } = useNotification();
  const { settings } = useSettings();

  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  // Modals
  const [showModal, setShowModal] = useState(false);
  const [editPurchase, setEditPurchase] = useState(null);
  const [deletePurchase, setDeletePurchase] = useState(null);
  const [viewPurchase, setViewPurchase] = useState(null);

  // Quick Add Sub-Modals
  const [showQuickSupplierModal, setShowQuickSupplierModal] = useState(false);
  const [showQuickProductModal, setShowQuickProductModal] = useState(false);

  // Quick Supplier Form
  const [qsName, setQsName] = useState('');
  const [qsCompany, setQsCompany] = useState('');
  const [qsMobile, setQsMobile] = useState('');
  const [qsAddress, setQsAddress] = useState('');

  // Quick Product Form
  const [qpName, setQpName] = useState('');
  const [qpCode, setQpCode] = useState('');
  const [qpCategoryId, setQpCategoryId] = useState('');
  const [qpPurchasePrice, setQpPurchasePrice] = useState('');
  const [qpSellingPrice, setQpSellingPrice] = useState('');

  // Main Add Purchase Form State
  const [supplierId, setSupplierId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paidAmount, setPaidAmount] = useState('');
  const [remarks, setRemarks] = useState('');
  const [items, setItems] = useState([
    { product_id: '', product_name: '', size: 'Standard', quantity: 10, purchase_rate: 0, total_amount: 0 }
  ]);

  const loadData = async () => {
    setLoading(true);
    const [purRes, sRes, pRes, catRes] = await Promise.all([
      apiFetch('purchases/list.php'),
      apiFetch('suppliers/list.php'),
      apiFetch('products/list.php'),
      apiFetch('categories/list.php')
    ]);
    setLoading(false);

    if (purRes.success) setPurchases(purRes.data.purchases || []);
    if (sRes.success) setSuppliers(sRes.data.suppliers || []);
    if (pRes.success) setProducts(pRes.data.products || []);
    if (catRes.success) setCategories(catRes.data.categories || []);
  };

  useEffect(() => { loadData(); }, []);

  // Calculate totals for draft order
  const totalAmount = items.reduce((sum, i) => sum + i.total_amount, 0);

  // Handle Product selection in draft
  const handleProductSelect = (idx, pId, targetStateSetter = setItems) => {
    const prod = products.find(p => String(p.id) === String(pId));
    if (!prod) return;

    targetStateSetter(prev => {
      const next = [...prev];
      next[idx].product_id = prod.id;
      next[idx].product_name = prod.name;
      next[idx].size = prod.variant_name || 'Standard';
      next[idx].purchase_rate = Number(prod.purchase_price || 0);
      next[idx].total_amount = next[idx].quantity * Number(prod.purchase_price || 0);
      return next;
    });
  };

  const handleQtyChange = (idx, qty, targetStateSetter = setItems) => {
    const q = Math.max(1, parseInt(qty) || 1);
    targetStateSetter(prev => {
      const next = [...prev];
      next[idx].quantity = q;
      next[idx].total_amount = q * next[idx].purchase_rate;
      return next;
    });
  };

  const handleRateChange = (idx, rate, targetStateSetter = setItems) => {
    const r = Math.max(0, parseFloat(rate) || 0);
    targetStateSetter(prev => {
      const next = [...prev];
      next[idx].purchase_rate = r;
      next[idx].total_amount = next[idx].quantity * r;
      return next;
    });
  };

  const addItemRow = (targetStateSetter = setItems) => {
    targetStateSetter(prev => [...prev, { product_id: '', product_name: '', size: 'Standard', quantity: 10, purchase_rate: 0, total_amount: 0 }]);
  };

  const removeItemRow = (idx, targetStateSetter = setItems) => {
    targetStateSetter(prev => prev.filter((_, i) => i !== idx));
  };

  const resetForm = () => {
    setSupplierId('');
    setDate(new Date().toISOString().split('T')[0]);
    setPaidAmount('');
    setRemarks('');
    setItems([{ product_id: '', product_name: '', size: 'Standard', quantity: 10, purchase_rate: 0, total_amount: 0 }]);
  };

  // 1. QUICK ADD SUPPLIER DIRECTLY INSIDE PURCHASE
  const handleQuickSupplierSubmit = async (e) => {
    e.preventDefault();
    if (!qsName || !qsMobile) {
      showToast('Supplier Name and Mobile are required.', 'warning');
      return;
    }

    const res = await apiFetch('suppliers/create.php', {
      method: 'POST',
      body: { name: qsName, company: qsCompany, mobile: qsMobile, address: qsAddress }
    });

    if (res.success) {
      showToast(`Supplier '${qsName}' registered!`, 'success');
      setShowQuickSupplierModal(false);
      setQsName(''); setQsCompany(''); setQsMobile(''); setQsAddress('');
      
      const sRes = await apiFetch('suppliers/list.php');
      if (sRes.success) {
        setSuppliers(sRes.data.suppliers || []);
        if (res.data?.id) {
          setSupplierId(String(res.data.id));
        }
      }
    } else {
      showToast(res.message || 'Failed to create supplier', 'error');
    }
  };

  // 2. QUICK ADD PRODUCT DIRECTLY INSIDE PURCHASE
  const handleQuickProductSubmit = async (e) => {
    e.preventDefault();
    if (!qpName || !qpPurchasePrice) {
      showToast('Product Name and Purchase Price are required.', 'warning');
      return;
    }

    const res = await apiFetch('products/create.php', {
      method: 'POST',
      body: {
        name: qpName,
        product_code: qpCode,
        category_id: qpCategoryId || null,
        purchase_price: Number(qpPurchasePrice),
        selling_price: Number(qpSellingPrice || qpPurchasePrice)
      }
    });

    if (res.success) {
      showToast(`Product '${qpName}' registered!`, 'success');
      setShowQuickProductModal(false);
      setQpName(''); setQpCode(''); setQpCategoryId(''); setQpPurchasePrice(''); setQpSellingPrice('');

      const pRes = await apiFetch('products/list.php');
      if (pRes.success) {
        const updatedProds = pRes.data.products || [];
        setProducts(updatedProds);
        
        const newProd = updatedProds.find(p => String(p.id) === String(res.data?.product_id));
        if (newProd) {
          setItems(prev => {
            const next = [...prev];
            const emptyIdx = next.findIndex(i => !i.product_id);
            if (emptyIdx !== -1) {
              next[emptyIdx] = {
                product_id: newProd.id,
                product_name: newProd.name,
                size: newProd.variant_name || 'Standard',
                quantity: 10,
                purchase_rate: Number(newProd.purchase_price || 0),
                total_amount: 10 * Number(newProd.purchase_price || 0)
              };
            } else {
              next.push({
                product_id: newProd.id,
                product_name: newProd.name,
                size: newProd.variant_name || 'Standard',
                quantity: 10,
                purchase_rate: Number(newProd.purchase_price || 0),
                total_amount: 10 * Number(newProd.purchase_price || 0)
              });
            }
            return next;
          });
        }
      }
    } else {
      showToast(res.message || 'Failed to create product', 'error');
    }
  };

  // 3. CREATE PURCHASE ORDER
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const supp = suppliers.find(s => String(s.id) === String(supplierId));
    const validItems = items.filter(i => i.product_id && i.quantity > 0);
    if (!supp || validItems.length === 0) {
      showToast('Select Supplier and at least 1 valid product.', 'warning');
      return;
    }

    const paid = paidAmount !== '' ? Number(paidAmount) : totalAmount;

    const payload = {
      supplier_id: supp.id,
      supplier_name: supp.name,
      date,
      subtotal: totalAmount,
      total_amount: totalAmount,
      paid_amount: paid,
      remarks,
      items: validItems
    };

    const res = await apiFetch('purchases/create.php', { method: 'POST', body: payload });
    if (res.success) {
      showToast(`Purchase order #${res.data?.purchase_number || ''} saved & stock added!`, 'success');
      setShowModal(false);
      resetForm();
      loadData();
    } else {
      showToast(res.message || 'Failed to record purchase', 'error');
    }
  };

  // 4. OPEN EDIT MODAL & LOAD PURCHASE DETAILS
  const handleOpenEdit = async (pur) => {
    const res = await apiFetch(`purchases/view.php?id=${pur.id}`);
    if (res.success && res.data?.purchase) {
      const p = res.data.purchase;
      const pItems = (res.data.items || []).map(i => ({
        product_id: i.product_id,
        product_name: i.product_name,
        size: i.size || 'Standard',
        quantity: Number(i.quantity),
        purchase_rate: Number(i.purchase_rate),
        total_amount: Number(i.total_amount)
      }));

      setEditPurchase({
        id: p.id,
        purchase_number: p.purchase_number,
        supplier_id: String(p.supplier_id),
        supplier_name: p.supplier_name,
        date: p.date,
        paid_amount: p.paid_amount,
        remarks: p.remarks || '',
        items: pItems.length > 0 ? pItems : [{ product_id: '', product_name: '', size: 'Standard', quantity: 1, purchase_rate: 0, total_amount: 0 }]
      });
    } else {
      showToast('Failed to load purchase details for editing', 'error');
    }
  };

  // 5. UPDATE PURCHASE ORDER
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editPurchase) return;
    const supp = suppliers.find(s => String(s.id) === String(editPurchase.supplier_id)) || { id: editPurchase.supplier_id, name: editPurchase.supplier_name };
    const validItems = editPurchase.items.filter(i => i.product_id && i.quantity > 0);
    
    if (validItems.length === 0) {
      showToast('Purchase order must contain at least 1 valid product.', 'warning');
      return;
    }

    const editTotal = validItems.reduce((sum, i) => sum + i.total_amount, 0);
    const paid = editPurchase.paid_amount !== '' ? Number(editPurchase.paid_amount) : editTotal;

    const payload = {
      id: editPurchase.id,
      supplier_id: supp.id,
      supplier_name: supp.name,
      date: editPurchase.date,
      subtotal: editTotal,
      total_amount: editTotal,
      paid_amount: paid,
      remarks: editPurchase.remarks,
      items: validItems
    };

    const res = await apiFetch('purchases/update.php', { method: 'POST', body: payload });
    if (res.success) {
      showToast(res.message || 'Purchase order updated successfully!', 'success');
      setEditPurchase(null);
      loadData();
    } else {
      showToast(res.message || 'Failed to update purchase order', 'error');
    }
  };

  // 6. DELETE PURCHASE ORDER
  const handleDeleteConfirm = async () => {
    if (!deletePurchase) return;
    const res = await apiFetch('purchases/delete.php', {
      method: 'POST',
      body: { id: deletePurchase.id }
    });

    if (res.success) {
      showToast(res.message || 'Purchase order removed and stock reversed successfully!', 'success');
      setDeletePurchase(null);
      loadData();
    } else {
      showToast(res.message || 'Failed to remove purchase order', 'error');
    }
  };

  // 7. VIEW PURCHASE ORDER DETAILS
  const handleViewPurchase = async (pur) => {
    const res = await apiFetch(`purchases/view.php?id=${pur.id}`);
    if (res.success && res.data?.purchase) {
      setViewPurchase(res.data);
    } else {
      showToast('Failed to load purchase voucher', 'error');
    }
  };

  // Filtered Purchases
  const filteredPurchases = purchases.filter(p => {
    const matchStatus = filterStatus === 'ALL' || p.payment_status === filterStatus;
    const q = search.toLowerCase();
    const matchSearch = !search ||
      p.purchase_number?.toLowerCase().includes(q) ||
      p.supplier_name?.toLowerCase().includes(q) ||
      p.date?.toLowerCase().includes(q) ||
      p.payment_status?.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const totalPurchaseVal = purchases.reduce((sum, p) => sum + Number(p.total_amount), 0);
  const totalUnpaidVal = purchases.reduce((sum, p) => sum + Number(p.balance_amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">PURCHASE ORDERS & SUPPLIER STOCK RECEIPT</h1>
          <p className="text-xs text-gray-500">Record, View, Edit, and Remove Purchases with Automatic Inventory Stock Sync</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => { resetForm(); setShowModal(true); }}
            className="flex items-center space-x-2 bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-md hover:brightness-110 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New Purchase Entry</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="pottery-card p-5 border-l-4 border-l-[#C85A32] flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Purchases Value</p>
            <h3 className="text-2xl font-black text-gray-900 mt-1">
              ₹{totalPurchaseVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#FDF2EE] flex items-center justify-center text-[#C85A32]">
            <ShoppingCart className="w-6 h-6" />
          </div>
        </div>

        <div className="pottery-card p-5 border-l-4 border-l-amber-600 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Purchase Orders</p>
            <h3 className="text-2xl font-black text-gray-900 mt-1">{purchases.length} Orders</h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        <div className="pottery-card p-5 border-l-4 border-l-rose-600 flex items-center justify-between shadow-xs">
          <div>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Supplier Outstanding Payable</p>
            <h3 className="text-2xl font-black text-rose-700 mt-1">
              ₹{totalUnpaidVal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="pottery-card p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by Purchase #, Supplier, Date..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border rounded-xl text-xs font-semibold focus:outline-none focus:border-[#C85A32]"
            />
          </div>

          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="border rounded-xl px-3 py-2 text-xs font-bold bg-gray-50 focus:bg-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="PAID">PAID</option>
            <option value="PARTIAL">PARTIAL</option>
            <option value="UNPAID">UNPAID</option>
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

      {/* Purchase Log Table */}
      <div className="pottery-card overflow-hidden rounded-2xl shadow-sm border border-amber-900/10">
        <div className="p-4 border-b border-gray-100 bg-[#FDF8F5] flex items-center justify-between">
          <h3 className="font-bold text-xs text-gray-700 uppercase tracking-wider">Purchase History & Stock Receipt Log</h3>
          <span className="text-[11px] text-gray-500 font-medium">Showing {filteredPurchases.length} of {purchases.length} orders</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#2C221E] text-amber-100 uppercase text-[11px] font-bold tracking-wider">
                <th className="p-3.5">Purchase No</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Supplier Name</th>
                <th className="p-3.5 text-right">Total Amount</th>
                <th className="p-3.5 text-right">Paid</th>
                <th className="p-3.5 text-right">Balance</th>
                <th className="p-3.5 text-center">Payment Status</th>
                <th className="p-3.5 text-center">Actions (View, Edit, Remove)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredPurchases.length === 0 ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-gray-400">
                    No purchase orders found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredPurchases.map(p => (
                  <tr key={p.id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="p-3.5 font-bold text-[#B3391B]">{p.purchase_number}</td>
                    <td className="p-3.5 text-gray-600 font-medium">{p.date}</td>
                    <td className="p-3.5 font-bold text-gray-900">{p.supplier_name}</td>
                    <td className="p-3.5 text-right font-black text-gray-900">
                      ₹{Number(p.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-3.5 text-right text-emerald-700 font-bold">
                      ₹{Number(p.paid_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-3.5 text-right text-rose-600 font-bold">
                      ₹{Number(p.balance_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-3.5 text-center">
                      <span className={`px-2.5 py-1 rounded-full font-bold text-[10px] ${
                        p.payment_status === 'PAID' ? 'bg-emerald-100 text-emerald-800' :
                        p.payment_status === 'PARTIAL' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {p.payment_status}
                      </span>
                    </td>
                    <td className="p-3.5 text-center">
                      <div className="flex items-center justify-center space-x-1.5">
                        {/* View Purchase */}
                        <button
                          onClick={() => handleViewPurchase(p)}
                          title="View Purchase Voucher"
                          className="p-1.5 text-gray-600 hover:text-[#C85A32] hover:bg-amber-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        {/* Edit Purchase */}
                        <button
                          onClick={() => handleOpenEdit(p)}
                          title="Edit Purchase Record"
                          className="p-1.5 text-amber-700 hover:text-amber-900 hover:bg-amber-100 rounded-lg transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        {/* Remove Purchase */}
                        <button
                          onClick={() => setDeletePurchase(p)}
                          title="Remove Purchase Record"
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

      {/* ----------------- MODAL 1: CREATE NEW PURCHASE ENTRY ----------------- */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 max-w-3xl w-full space-y-4 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                <ShoppingCart className="w-5 h-5 text-[#C85A32]" />
                <span>Create Supplier Purchase Entry</span>
              </h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Supplier selection with Quick Add Supplier button */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-gray-700">Select Supplier *</label>
                    <button
                      type="button"
                      onClick={() => setShowQuickSupplierModal(true)}
                      className="text-[#C85A32] hover:text-[#B3391B] font-bold text-[11px] flex items-center space-x-1"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>+ Quick Add Supplier</span>
                    </button>
                  </div>
                  <select
                    required
                    value={supplierId}
                    onChange={e => setSupplierId(e.target.value)}
                    className="w-full border rounded-xl p-2.5 font-semibold bg-gray-50 focus:bg-white"
                  >
                    <option value="">-- Choose Supplier --</option>
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.company || 'Artisan Guild'})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Purchase Date *</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full border rounded-xl p-2.5 font-semibold"
                  />
                </div>
              </div>

              {/* Line Items Card with Quick Add Product button */}
              <div className="border rounded-2xl p-4 bg-[#FDF8F5] space-y-3 border-amber-900/10">
                <div className="flex items-center justify-between border-b border-amber-900/10 pb-2">
                  <span className="font-bold text-gray-800 text-xs uppercase tracking-wider">Purchase Line Items</span>
                  <button
                    type="button"
                    onClick={() => setShowQuickProductModal(true)}
                    className="text-[#C85A32] hover:text-[#B3391B] font-bold text-[11px] flex items-center space-x-1 bg-white px-2.5 py-1 rounded-lg border border-amber-200 shadow-2xs"
                  >
                    <PackagePlus className="w-3.5 h-3.5" />
                    <span>+ Quick Add New Product</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {items.map((item, idx) => (
                    <div key={idx} className="flex items-center space-x-2 bg-white p-2 rounded-xl border border-gray-200 shadow-2xs">
                      <select
                        required
                        value={item.product_id}
                        onChange={e => handleProductSelect(idx, e.target.value)}
                        className="flex-1 border rounded-lg p-2 font-semibold text-xs"
                      >
                        <option value="">-- Select Product --</option>
                        {products.map(p => (
                          <option key={p.id} value={p.id}>{p.product_code ? `[${p.product_code}] ` : ''}{p.name}</option>
                        ))}
                      </select>

                      <input
                        type="number"
                        min="1"
                        placeholder="Qty"
                        value={item.quantity}
                        onChange={e => handleQtyChange(idx, e.target.value)}
                        className="w-20 border rounded-lg p-2 text-center font-bold text-xs"
                      />

                      <input
                        type="number"
                        step="0.01"
                        placeholder="Rate ₹"
                        value={item.purchase_rate}
                        onChange={e => handleRateChange(idx, e.target.value)}
                        className="w-24 border rounded-lg p-2 text-right font-bold text-xs"
                      />

                      <div className="w-24 text-right font-black text-gray-900 text-xs">
                        ₹{item.total_amount.toFixed(2)}
                      </div>

                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItemRow(idx)}
                          className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg"
                          title="Remove item row"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => addItemRow()}
                  className="text-[#C85A32] font-bold text-xs hover:underline flex items-center space-x-1 pt-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Line Item</span>
                </button>
              </div>

              {/* Paid Amount & Remarks */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Paid Amount (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder={`Default: ₹${totalAmount.toFixed(2)}`}
                    value={paidAmount}
                    onChange={e => setPaidAmount(e.target.value)}
                    className="w-full border rounded-xl p-2.5 font-bold text-gray-900"
                  />
                  <span className="text-[10px] text-gray-500">Leave empty if fully paid immediately</span>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Remarks / Note</label>
                  <input
                    type="text"
                    placeholder="Batch notes, delivery invoice ref..."
                    value={remarks}
                    onChange={e => setRemarks(e.target.value)}
                    className="w-full border rounded-xl p-2.5 font-semibold"
                  />
                </div>
              </div>

              <div className="flex justify-between items-center pt-3 border-t">
                <span className="font-black text-base text-[#B3391B]">
                  Grand Total: ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
                <div className="space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2.5 border rounded-xl font-bold text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white font-bold rounded-xl shadow-md hover:brightness-110 active:scale-95"
                  >
                    Confirm Purchase & Add Stock
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------- MODAL 2: EDIT PURCHASE ORDER ----------------- */}
      {editPurchase && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 max-w-3xl w-full space-y-4 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-black text-gray-900 flex items-center space-x-2">
                <Edit3 className="w-5 h-5 text-amber-600" />
                <span>Edit Purchase Order #{editPurchase.purchase_number}</span>
              </h2>
              <button onClick={() => setEditPurchase(null)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Supplier *</label>
                  <select
                    required
                    value={editPurchase.supplier_id}
                    onChange={e => setEditPurchase({ ...editPurchase, supplier_id: e.target.value })}
                    className="w-full border rounded-xl p-2.5 font-semibold bg-gray-50"
                  >
                    <option value="">-- Select Supplier --</option>
                    {suppliers.map(s => (
                      <option key={s.id} value={s.id}>{s.name} ({s.company || 'Artisan Guild'})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Purchase Date *</label>
                  <input
                    type="date"
                    required
                    value={editPurchase.date}
                    onChange={e => setEditPurchase({ ...editPurchase, date: e.target.value })}
                    className="w-full border rounded-xl p-2.5 font-semibold"
                  />
                </div>
              </div>

              {/* Edit Line Items */}
              <div className="border rounded-2xl p-4 bg-[#FDF8F5] space-y-3 border-amber-900/10">
                <div className="flex items-center justify-between border-b border-amber-900/10 pb-2">
                  <span className="font-bold text-gray-800 text-xs uppercase tracking-wider">Line Items (Auto Syncs Inventory Stock)</span>
                </div>

                <div className="space-y-2">
                  {editPurchase.items.map((item, idx) => (
                    <div key={idx} className="flex items-center space-x-2 bg-white p-2 rounded-xl border border-gray-200 shadow-2xs">
                      <select
                        required
                        value={item.product_id}
                        onChange={e => handleProductSelect(idx, e.target.value, (fn) => setEditPurchase(prev => ({ ...prev, items: fn(prev.items) })))}
                        className="flex-1 border rounded-lg p-2 font-semibold text-xs"
                      >
                        <option value="">-- Select Product --</option>
                        {products.map(p => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>

                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={e => handleQtyChange(idx, e.target.value, (fn) => setEditPurchase(prev => ({ ...prev, items: fn(prev.items) })))}
                        className="w-20 border rounded-lg p-2 text-center font-bold text-xs"
                      />

                      <input
                        type="number"
                        step="0.01"
                        value={item.purchase_rate}
                        onChange={e => handleRateChange(idx, e.target.value, (fn) => setEditPurchase(prev => ({ ...prev, items: fn(prev.items) })))}
                        className="w-24 border rounded-lg p-2 text-right font-bold text-xs"
                      />

                      <div className="w-24 text-right font-black text-gray-900 text-xs">
                        ₹{item.total_amount.toFixed(2)}
                      </div>

                      {editPurchase.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItemRow(idx, (fn) => setEditPurchase(prev => ({ ...prev, items: fn(prev.items) })))}
                          className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => addItemRow((fn) => setEditPurchase(prev => ({ ...prev, items: fn(prev.items) })))}
                  className="text-[#C85A32] font-bold text-xs hover:underline flex items-center space-x-1 pt-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Line Item</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Paid Amount (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editPurchase.paid_amount}
                    onChange={e => setEditPurchase({ ...editPurchase, paid_amount: e.target.value })}
                    className="w-full border rounded-xl p-2.5 font-bold text-gray-900"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700 block mb-1">Remarks</label>
                  <input
                    type="text"
                    value={editPurchase.remarks}
                    onChange={e => setEditPurchase({ ...editPurchase, remarks: e.target.value })}
                    className="w-full border rounded-xl p-2.5 font-semibold"
                  />
                </div>
              </div>

              <div className="flex justify-between items-center pt-3 border-t">
                <span className="font-black text-base text-[#B3391B]">
                  Grand Total: ₹{editPurchase.items.reduce((sum, i) => sum + i.total_amount, 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
                <div className="space-x-2">
                  <button
                    type="button"
                    onClick={() => setEditPurchase(null)}
                    className="px-4 py-2.5 border rounded-xl font-bold text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-amber-600 text-white font-bold rounded-xl shadow-md hover:bg-amber-700"
                  >
                    Update Purchase & Sync Stock
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------- MODAL 3: REMOVE PURCHASE ORDER ----------------- */}
      {deletePurchase && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-rose-200">
            <div className="flex items-center space-x-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="font-black text-lg text-gray-900">Remove Purchase Order?</h3>
                <p className="text-xs text-rose-600 font-semibold">Confirm Order Deletion</p>
              </div>
            </div>

            <div className="p-3.5 bg-rose-50 rounded-xl border border-rose-200 text-xs space-y-1">
              <p className="font-bold text-gray-900">Purchase Order #: <span className="text-rose-700">{deletePurchase.purchase_number}</span></p>
              <p className="text-gray-700">Supplier: <span className="font-bold">{deletePurchase.supplier_name}</span></p>
              <p className="text-gray-700">Total Amount: <span className="font-bold text-rose-700">₹{Number(deletePurchase.total_amount).toFixed(2)}</span></p>
              <p className="text-[11px] text-rose-700 pt-1 border-t border-rose-200 font-medium">
                ⚠️ Removing this purchase order will automatically **reverse stock additions** for all received products and revert supplier balance adjustments.
              </p>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletePurchase(null)}
                className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="px-5 py-2 bg-rose-600 text-white font-bold rounded-xl shadow-md hover:bg-rose-700 text-xs"
              >
                Yes, Remove & Reverse Stock
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- MODAL 4: VIEW PURCHASE ORDER VOUCHER ----------------- */}
      {viewPurchase && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl space-y-0">
            {/* Modal Header */}
            <div className="p-4 bg-[#2C221E] text-amber-50 flex items-center justify-between no-print">
              <span className="font-bold text-base text-amber-200 flex items-center space-x-2">
                <FileText className="w-4 h-4 text-[#C85A32]" />
                <span>Purchase Order Voucher #{viewPurchase.purchase.purchase_number}</span>
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => window.print()}
                  className="flex items-center space-x-1.5 bg-[#C85A32] text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:brightness-110"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Voucher</span>
                </button>
                <button onClick={() => setViewPurchase(null)} className="p-1.5 text-amber-300 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Voucher Body */}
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
                    <p className="text-[10px] text-amber-800 font-bold uppercase">SUPPLIER PURCHASE ORDER VOUCHER</p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-bold text-gray-900 text-sm">#{viewPurchase.purchase.purchase_number}</p>
                  <p className="text-[10px] text-gray-500">Date: {viewPurchase.purchase.date}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-[#FDF8F5] p-3 rounded-xl border border-amber-100">
                <div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase">Supplier Details:</span>
                  <p className="font-bold text-gray-900 text-sm">{viewPurchase.purchase.supplier_name}</p>
                  {viewPurchase.purchase.supplier_company && <p className="text-gray-600">{viewPurchase.purchase.supplier_company}</p>}
                  {viewPurchase.purchase.supplier_mobile && <p className="text-gray-600">Mobile: {viewPurchase.purchase.supplier_mobile}</p>}
                </div>
                <div className="text-right space-y-1">
                  <span className="text-[10px] font-bold text-gray-500 uppercase block">Payment Status:</span>
                  <span className={`inline-block px-2.5 py-1 rounded-full font-bold text-[10px] ${
                    viewPurchase.purchase.payment_status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {viewPurchase.purchase.payment_status}
                  </span>
                </div>
              </div>

              {/* Items table */}
              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#2C221E] text-amber-100 uppercase font-bold text-[10px]">
                    <tr>
                      <th className="p-2.5">S.No</th>
                      <th className="p-2.5">Product Name</th>
                      <th className="p-2.5">Size</th>
                      <th className="p-2.5 text-center">Qty Received</th>
                      <th className="p-2.5 text-right">Purchase Rate</th>
                      <th className="p-2.5 text-right">Total Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {viewPurchase.items.map((item, idx) => (
                      <tr key={idx} className="hover:bg-amber-50/40">
                        <td className="p-2.5 text-gray-500 font-medium">{idx + 1}</td>
                        <td className="p-2.5 font-bold text-gray-900">{item.product_name}</td>
                        <td className="p-2.5 text-gray-600">{item.size || 'Standard'}</td>
                        <td className="p-2.5 text-center font-bold text-gray-900">{item.quantity}</td>
                        <td className="p-2.5 text-right font-medium">₹{Number(item.purchase_rate).toFixed(2)}</td>
                        <td className="p-2.5 text-right font-bold text-gray-900">₹{Number(item.total_amount).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-1.5 text-right font-bold border-t pt-3">
                <div className="flex justify-between text-gray-600">
                  <span>Grand Total:</span>
                  <span>₹{Number(viewPurchase.purchase.total_amount).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-emerald-700">
                  <span>Paid Amount:</span>
                  <span>₹{Number(viewPurchase.purchase.paid_amount || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-rose-600 text-sm border-t pt-1">
                  <span>Outstanding Balance:</span>
                  <span>₹{Number(viewPurchase.purchase.balance_amount || 0).toFixed(2)}</span>
                </div>
              </div>

              {viewPurchase.purchase.remarks && (
                <div>
                  <span className="font-bold text-gray-700">Remarks:</span>
                  <p className="text-gray-600 bg-gray-50 p-2 rounded border mt-0.5">{viewPurchase.purchase.remarks}</p>
                </div>
              )}

              <div className="pt-4 flex justify-between items-end text-[10px] text-gray-500">
                <div>
                  <p>Stock Added to Main Showroom Ledger</p>
                </div>
                <div className="text-right border-t border-gray-400 pt-1 font-semibold">
                  Authorized Receiver
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------- SUB-MODAL 1: QUICK ADD SUPPLIER ----------------- */}
      {showQuickSupplierModal && (
        <div className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-amber-900/20">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-black text-gray-900 flex items-center space-x-2">
                <UserPlus className="w-5 h-5 text-[#C85A32]" />
                <span>Quick Add New Supplier</span>
              </h3>
              <button onClick={() => setShowQuickSupplierModal(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleQuickSupplierSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Supplier Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Karuppan Pottery Works"
                  value={qsName}
                  onChange={e => setQsName(e.target.value)}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Company / Guild Name</label>
                <input
                  type="text"
                  placeholder="e.g. Manamadurai Artisan Guild"
                  value={qsCompany}
                  onChange={e => setQsCompany(e.target.value)}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Mobile Number *</label>
                <input
                  type="text"
                  required
                  placeholder="+91 98765 43210"
                  value={qsMobile}
                  onChange={e => setQsMobile(e.target.value)}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">Address / Location</label>
                <input
                  type="text"
                  placeholder="e.g. Manamadurai, Sivagangai"
                  value={qsAddress}
                  onChange={e => setQsAddress(e.target.value)}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowQuickSupplierModal(false)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#C85A32] text-white font-bold rounded-xl shadow-md hover:brightness-110"
                >
                  Save Supplier & Auto-Select
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ----------------- SUB-MODAL 2: QUICK ADD PRODUCT ----------------- */}
      {showQuickProductModal && (
        <div className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl border border-amber-900/20">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-black text-gray-900 flex items-center space-x-2">
                <PackagePlus className="w-5 h-5 text-[#C85A32]" />
                <span>Quick Add New Product</span>
              </h3>
              <button onClick={() => setShowQuickProductModal(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleQuickProductSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 block mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Terracotta Water Matka 10L"
                  value={qpName}
                  onChange={e => setQpName(e.target.value)}
                  className="w-full border rounded-xl p-2.5 font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Product Code</label>
                  <input
                    type="text"
                    placeholder="Auto-generated if empty"
                    value={qpCode}
                    onChange={e => setQpCode(e.target.value)}
                    className="w-full border rounded-xl p-2.5 font-semibold"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Category</label>
                  <select
                    value={qpCategoryId}
                    onChange={e => setQpCategoryId(e.target.value)}
                    className="w-full border rounded-xl p-2.5 font-semibold"
                  >
                    <option value="">-- Select Category --</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Purchase Rate (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={qpPurchasePrice}
                    onChange={e => setQpPurchasePrice(e.target.value)}
                    className="w-full border rounded-xl p-2.5 font-bold text-gray-900"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 block mb-1">Selling Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Default: Rate"
                    value={qpSellingPrice}
                    onChange={e => setQpSellingPrice(e.target.value)}
                    className="w-full border rounded-xl p-2.5 font-bold text-gray-900"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowQuickProductModal(false)}
                  className="px-4 py-2 border rounded-xl font-bold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#C85A32] text-white font-bold rounded-xl shadow-md hover:brightness-110"
                >
                  Save Product & Add to Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
