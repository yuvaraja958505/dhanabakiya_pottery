import React, { useState, useEffect, useRef } from 'react';
import {
  FileText, Plus, Search, RefreshCw, Printer, ArrowRight, CheckCircle2, Lock,
  ShoppingCart, Minus, Trash2, UserPlus, X, Sparkles, AlertCircle, Building, Phone
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { apiFetch } from '../services/apiClient';
import { useNotification } from '../context/NotificationContext';
import PrintInvoiceModal from '../components/common/PrintInvoiceModal';

export default function Quotations() {
  const { showToast } = useNotification();
  const [quotations, setQuotations] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [printDoc, setPrintDoc] = useState(null);

  // POS-style Quotation Creation State
  const [selectedCategory, setSelectedCategory] = useState('');
  const [prodSearch, setProdSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState({
    id: 1,
    name: 'Walk-in Customer',
    mobile: '9999999999',
    company: ''
  });
  const [overallDiscount, setOverallDiscount] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // Customer Select & Quick Add Modal State inside POS UI
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustMobile, setNewCustMobile] = useState('');
  const [newCustCompany, setNewCustCompany] = useState('');
  const [custSearch, setCustSearch] = useState('');

  const searchInputRef = useRef(null);

  const loadData = async () => {
    setLoading(true);
    const [qRes, pRes, cRes, custRes] = await Promise.all([
      apiFetch(`quotations/list.php?search=${encodeURIComponent(search)}`),
      apiFetch('products/list.php?status=ACTIVE'),
      apiFetch('categories/list.php'),
      apiFetch('customers/list.php')
    ]);
    setLoading(false);

    if (qRes.success) setQuotations(qRes.data.quotations || []);
    if (pRes.success) setProducts(pRes.data.products || []);
    if (cRes.success) setCategories(cRes.data.categories || []);
    if (custRes.success) setCustomers(custRes.data.customers || []);
  };

  useEffect(() => {
    loadData();
  }, [search]);

  // Keyboard Shortcuts for POS Quotation Creator
  useEffect(() => {
    if (!showCreateModal) return;

    const handleKeyDown = (e) => {
      if (e.key === 'F2') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'F4') {
        e.preventDefault();
        setShowCustomerModal(true);
      } else if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        handleCreateQuotation();
      } else if (e.key === 'Escape') {
        if (showCustomerModal) {
          setShowCustomerModal(false);
        } else {
          setShowCreateModal(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showCreateModal, showCustomerModal, cart, selectedCustomer, overallDiscount]);

  // Cart Functions
  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) {
        return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      } else {
        return [...prev, {
          id: product.id,
          product_code: product.product_code,
          name: product.name,
          size: product.variant_name || 'Standard',
          qty: 1,
          rate: Number(product.selling_price),
          discount: 0
        }];
      }
    });
  };

  const updateCartQty = (id, newQty) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const qty = Math.max(1, newQty);
        return { ...item, qty };
      }
      return item;
    }));
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  // Cart Calculations
  const subtotal = cart.reduce((sum, item) => sum + (item.qty * item.rate), 0);
  const grandTotal = Math.max(0, subtotal - Number(overallDiscount));

  const handleCreateQuotation = async () => {
    if (cart.length === 0) {
      showToast('Quotation cart is empty. Add products to create a quotation.', 'warning');
      return;
    }

    if (!selectedCustomer.name) {
      showToast('Please select a customer for the quotation.', 'warning');
      return;
    }

    setSubmitting(true);
    const payload = {
      customer_id: selectedCustomer.id,
      customer_name: selectedCustomer.name,
      mobile: selectedCustomer.mobile,
      company_name: selectedCustomer.company || selectedCustomer.company_name || '',
      billing_address: selectedCustomer.billing_address || 'Manamadurai',
      items: cart.map(i => ({
        product_id: i.id,
        product_code: i.product_code,
        product_name: i.name,
        size: i.size,
        quantity: i.qty,
        unit_price: i.rate,
        discount_amount: i.discount || 0,
        total_amount: (i.qty * i.rate) - (i.discount || 0)
      })),
      subtotal,
      discount_amount: Number(overallDiscount),
      tax_amount: 0,
      grand_total: grandTotal
    };

    const res = await apiFetch('quotations/create.php', {
      method: 'POST',
      body: payload
    });

    setSubmitting(false);

    if (res.success) {
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
      showToast(`Quotation #${res.data.quotation_number} generated successfully!`, 'success');

      // Auto load preview document
      const viewRes = await apiFetch(`quotations/view.php?id=${res.data.quotation_id}`);
      if (viewRes.success) {
        setPrintDoc({
          data: viewRes.data.quotation,
          items: viewRes.data.items
        });
      }

      // Reset state & close modal
      setCart([]);
      setOverallDiscount(0);
      setShowCreateModal(false);
      loadData();
    } else {
      showToast(res.message || 'Failed to create quotation', 'error');
    }
  };

  const handleQuickAddCustomer = async (e) => {
    e.preventDefault();
    if (!newCustName || !newCustMobile) {
      showToast('Customer Name and Mobile are required.', 'warning');
      return;
    }

    const res = await apiFetch('customers/create.php', {
      method: 'POST',
      body: { name: newCustName, mobile: newCustMobile, company_name: newCustCompany }
    });

    if (res.success && res.data?.customer) {
      showToast('Customer created!', 'success');
      setSelectedCustomer(res.data.customer);
      setShowCustomerModal(false);
      setNewCustName('');
      setNewCustMobile('');
      setNewCustCompany('');
      loadData();
    } else {
      showToast(res.message || 'Failed to create customer', 'error');
    }
  };

  const handlePrintQuotation = async (q) => {
    const res = await apiFetch(`quotations/view.php?id=${q.id}`);
    if (res.success) {
      setPrintDoc({
        data: res.data.quotation,
        items: res.data.items
      });
    } else {
      showToast('Failed to load quotation items', 'error');
    }
  };

  const handleConvertToInvoice = async (quotation) => {
    if (quotation.status === 'CONVERTED') {
      showToast('This quotation has already been converted to an invoice.', 'warning');
      return;
    }

    if (!window.confirm(`Convert Quotation #${quotation.quotation_number} to an Invoice and deduct stock?`)) return;

    const res = await apiFetch('quotations/convert.php', {
      method: 'POST',
      body: { quotation_id: quotation.id }
    });

    if (res.success) {
      showToast(`Quotation converted! Invoice #${res.data.invoice_number} created.`, 'success');
      loadData();
    } else {
      showToast(res.message || 'Conversion failed', 'error');
    }
  };

  // Filtered Products for POS view
  const filteredProducts = products.filter(p => {
    const matchesCategory = !selectedCategory || String(p.category_id) === String(selectedCategory);
    const matchesSearch = !prodSearch || 
      p.name.toLowerCase().includes(prodSearch.toLowerCase()) || 
      (p.name_tamil && p.name_tamil.includes(prodSearch)) || 
      p.product_code.toLowerCase().includes(prodSearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const filteredCustomers = customers.filter(c => 
    !custSearch || c.name.toLowerCase().includes(custSearch.toLowerCase()) || c.mobile.includes(custSearch)
  );

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">QUOTATION MANAGEMENT</h1>
          <p className="text-xs text-gray-500">Create, Print, and Convert POS-Style Quotations to Invoices</p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center space-x-2 bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-md hover:brightness-110 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New POS Quotation</span>
        </button>
      </div>

      {/* Search & Quotation List Table */}
      <div className="pottery-card overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-[#FDF8F5] flex items-center justify-between">
          <div className="relative max-w-xs w-full">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Quotation No, Customer..."
              className="w-full pl-9 pr-4 py-1.5 border border-gray-200 rounded-xl text-xs font-semibold focus:border-[#C85A32]"
            />
          </div>
          <button onClick={loadData} className="p-2 text-gray-500 hover:text-gray-900">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-100 text-gray-700 uppercase font-bold border-b">
                <th className="p-3">Quotation No</th>
                <th className="p-3">Date</th>
                <th className="p-3">Customer Name</th>
                <th className="p-3">Mobile</th>
                <th className="p-3 text-right">Grand Total</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {quotations.map(q => (
                <tr key={q.id} className="hover:bg-amber-50/40">
                  <td className="p-3 font-bold text-[#B3391B]">{q.quotation_number}</td>
                  <td className="p-3 text-gray-500 font-medium">{q.date}</td>
                  <td className="p-3 font-bold text-gray-900">{q.customer_name}</td>
                  <td className="p-3 text-gray-600">{q.mobile}</td>
                  <td className="p-3 text-right font-black text-gray-900">₹{Number(q.grand_total).toFixed(2)}</td>
                  <td className="p-3 text-center">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                      q.status === 'CONVERTED' ? 'bg-purple-100 text-purple-800 border border-purple-300' :
                      'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    }`}>
                      {q.status}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <button
                      onClick={() => handlePrintQuotation(q)}
                      className="p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg"
                      title="Print Quotation"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                    {q.status !== 'CONVERTED' ? (
                      <button
                        onClick={() => handleConvertToInvoice(q)}
                        className="px-3 py-1 bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white font-bold rounded-lg hover:brightness-110 shadow-xs text-[11px]"
                      >
                        Convert to Invoice
                      </button>
                    ) : (
                      <span className="text-[11px] font-bold text-gray-400 inline-flex items-center space-x-1">
                        <Lock className="w-3 h-3" />
                        <span>Converted</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}

              {quotations.length === 0 && !loading && (
                <tr>
                  <td colSpan="7" className="p-8 text-center text-gray-400 font-semibold">
                    No quotations found. Click "+ New POS Quotation" to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* POS-STYLE CREATE NEW QUOTATION MODAL WORKSPACE */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
          <div className="bg-gray-100 rounded-2xl shadow-2xl w-full max-w-7xl h-[92vh] flex flex-col overflow-hidden border border-amber-900/20">
            {/* Top Header Bar */}
            <div className="p-3.5 bg-[#2C221E] text-amber-50 flex items-center justify-between no-print">
              <div className="flex items-center space-x-3">
                <FileText className="w-5 h-5 text-amber-400" />
                <div>
                  <h2 className="font-black text-base text-amber-100">CREATE NEW QUOTATION</h2>
                  <p className="text-[10px] text-amber-300/70">POS Product Selection & Interactive Quotation Builder</p>
                </div>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 text-amber-300 hover:text-white hover:bg-amber-900/50 rounded-xl transition-all"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* POS 2-COLUMN BODY */}
            <div className="flex-1 flex flex-col lg:flex-row gap-3 p-3 overflow-hidden min-h-0">
              {/* LEFT COLUMN: Product Catalog & Fast Search */}
              <div className="flex-1 flex flex-col bg-white rounded-2xl border border-[#EFE6DF] shadow-sm overflow-hidden min-w-0">
                {/* Top Search Bar & Shortcuts */}
                <div className="p-3 border-b border-gray-100 bg-[#FDF8F5] space-y-2">
                  <div className="flex items-center space-x-3">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-2.5" />
                      <input
                        ref={searchInputRef}
                        type="text"
                        value={prodSearch}
                        onChange={(e) => setProdSearch(e.target.value)}
                        placeholder="Search Product Name, Tamil Name, SKU (F2)..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-xs font-semibold focus:border-[#C85A32] focus:ring-2 focus:ring-[#C85A32]/20"
                      />
                      {prodSearch && (
                        <button onClick={() => setProdSearch('')} className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600">
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    {/* Quick Keyboard Badges */}
                    <div className="hidden md:flex items-center space-x-1.5 text-[10px] font-bold text-amber-900 bg-amber-100 px-2.5 py-1.5 rounded-xl border border-amber-300">
                      <span>F2: Search</span>
                      <span>·</span>
                      <span>F4: Customer</span>
                      <span>·</span>
                      <span>Ctrl+Enter: Save</span>
                    </div>
                  </div>

                  {/* Category Tabs */}
                  <div className="flex items-center space-x-2 overflow-x-auto pb-1 scrollbar-none">
                    <button
                      onClick={() => setSelectedCategory('')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                        !selectedCategory ? 'bg-[#2C221E] text-amber-100 shadow-xs' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      All Categories ({products.length})
                    </button>
                    {categories.map(cat => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                          String(selectedCategory) === String(cat.id)
                            ? 'bg-[#C85A32] text-white shadow-xs'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Product Cards Grid */}
                <div className="flex-1 overflow-y-auto p-3 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2.5">
                  {filteredProducts.map(p => (
                    <div
                      key={p.id}
                      onClick={() => addToCart(p)}
                      className="group p-3 rounded-xl border bg-white border-gray-200 hover:border-[#C85A32] hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex flex-col justify-between relative overflow-hidden"
                    >
                      <div>
                        <div className="flex justify-between items-start mb-1">
                          <span className="text-[10px] font-bold text-[#B3391B] bg-[#FDF2EE] px-1.5 py-0.5 rounded">
                            {p.product_code}
                          </span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            p.current_stock > 10 ? 'bg-emerald-50 text-emerald-700' :
                            p.current_stock > 0 ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
                          }`}>
                            {p.current_stock} left
                          </span>
                        </div>
                        <h4 className="font-bold text-xs text-gray-900 line-clamp-1 group-hover:text-[#C85A32]">
                          {p.name}
                        </h4>
                        {p.name_tamil && (
                          <p className="text-[10px] text-gray-500 font-medium truncate">{p.name_tamil}</p>
                        )}
                        <p className="text-[10px] text-gray-400 mt-1 font-semibold">{p.variant_name || 'Standard'}</p>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2">
                        <span className="font-black text-sm text-gray-900">₹{Number(p.selling_price).toFixed(2)}</span>
                        <span className="w-6 h-6 rounded-lg bg-[#FDF2EE] text-[#C85A32] group-hover:bg-[#C85A32] group-hover:text-white flex items-center justify-center transition-colors">
                          <Plus className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  ))}

                  {filteredProducts.length === 0 && (
                    <div className="col-span-full py-12 text-center text-gray-400">
                      <p className="text-sm font-semibold">No products found for search criteria.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT COLUMN: Live Quotation Cart & Customer Panel */}
              <div className="w-full lg:w-96 bg-white rounded-2xl border border-[#EFE6DF] shadow-lg flex flex-col overflow-hidden">
                {/* Customer Header Bar */}
                <div className="p-3.5 bg-[#2C221E] text-amber-50 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <ShoppingCart className="w-4 h-4 text-amber-400" />
                    <div>
                      <p className="text-xs font-bold text-amber-100">{selectedCustomer.name}</p>
                      <p className="text-[10px] text-amber-400/70">{selectedCustomer.mobile || 'No Mobile'}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowCustomerModal(true)}
                    className="flex items-center space-x-1 px-2.5 py-1 bg-amber-900/40 border border-amber-700/50 rounded-lg text-xs font-semibold text-amber-200 hover:text-white hover:bg-amber-800/40"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Change (F4)</span>
                  </button>
                </div>

                {/* Cart Item Table List */}
                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                  {cart.map((item) => (
                    <div key={item.id} className="p-2.5 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between">
                      <div className="flex-1 min-w-0 pr-2">
                        <p className="font-bold text-xs text-gray-900 truncate">{item.name}</p>
                        <p className="text-[10px] text-gray-500 font-medium">
                          {item.size} · ₹{item.rate}
                        </p>
                      </div>

                      <div className="flex items-center space-x-2">
                        <div className="flex items-center border border-gray-300 bg-white rounded-lg overflow-hidden">
                          <button
                            onClick={() => updateCartQty(item.id, item.qty - 1)}
                            className="px-1.5 py-1 hover:bg-gray-100 text-gray-600"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-6 text-center font-bold text-xs">{item.qty}</span>
                          <button
                            onClick={() => updateCartQty(item.id, item.qty + 1)}
                            className="px-1.5 py-1 hover:bg-gray-100 text-gray-600"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="font-black text-xs text-gray-900 w-16 text-right">
                          ₹{(item.qty * item.rate).toFixed(2)}
                        </span>

                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="text-gray-400 hover:text-rose-600 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {cart.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-400 space-y-2">
                      <ShoppingCart className="w-10 h-10 stroke-1 text-gray-300" />
                      <p className="text-xs font-semibold">Quotation cart is currently empty.</p>
                      <p className="text-[11px] text-gray-400">Click products on the left or press F2 to search.</p>
                    </div>
                  )}
                </div>

                {/* Calculation & Submit Footer */}
                <div className="p-4 bg-[#FDF8F5] border-t border-amber-100 space-y-3">
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal ({cart.length} items):</span>
                      <span className="font-bold">₹{subtotal.toFixed(2)}</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Additional Discount (₹):</span>
                      <input
                        type="number"
                        min="0"
                        value={overallDiscount}
                        onChange={(e) => setOverallDiscount(e.target.value)}
                        placeholder="0"
                        className="w-24 border border-gray-300 rounded-lg px-2 py-0.5 text-right font-bold text-xs"
                      />
                    </div>

                    <div className="flex justify-between font-black text-base text-[#B3391B] border-t pt-2">
                      <span>Grand Total:</span>
                      <span>₹{grandTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleCreateQuotation}
                    disabled={submitting || cart.length === 0}
                    className="w-full bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white font-bold py-3 rounded-xl shadow-lg shadow-amber-900/20 hover:brightness-110 active:scale-98 transition-all flex items-center justify-center space-x-2 text-sm disabled:opacity-50"
                  >
                    {submitting ? (
                      <span>Generating Quotation...</span>
                    ) : (
                      <>
                        <CheckCircle2 className="w-5 h-5" />
                        <span>Generate Quotation & Print (Ctrl+Enter)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Customer Picker & Quick Add Modal */}
      {showCustomerModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-base text-gray-900">Select Customer for Quotation</h3>
              <button onClick={() => setShowCustomerModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Add Form */}
            <form onSubmit={handleQuickAddCustomer} className="bg-[#FDF8F5] p-3 rounded-xl border border-amber-200 space-y-2 text-xs">
              <span className="font-bold text-amber-900 text-[11px] block">Quick Create Customer:</span>
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Customer Name *"
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  className="w-full border rounded-lg px-2.5 py-1.5 font-semibold"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Mobile Number *"
                    value={newCustMobile}
                    onChange={(e) => setNewCustMobile(e.target.value)}
                    className="border rounded-lg px-2.5 py-1.5 font-semibold"
                  />
                  <input
                    type="text"
                    placeholder="Company Name"
                    value={newCustCompany}
                    onChange={(e) => setNewCustCompany(e.target.value)}
                    className="border rounded-lg px-2.5 py-1.5 font-semibold"
                  />
                </div>
              </div>
              <button type="submit" className="w-full bg-[#C85A32] text-white font-bold py-1.5 rounded-lg mt-1">
                + Quick Add & Select
              </button>
            </form>

            {/* Existing Customer Picker */}
            <div className="space-y-2 text-xs">
              <input
                type="text"
                placeholder="Search registered customers..."
                value={custSearch}
                onChange={(e) => setCustSearch(e.target.value)}
                className="w-full border rounded-xl px-3 py-1.5 font-semibold"
              />

              <div className="max-h-48 overflow-y-auto space-y-1 divide-y">
                {filteredCustomers.map(c => (
                  <div
                    key={c.id}
                    onClick={() => { setSelectedCustomer(c); setShowCustomerModal(false); }}
                    className="p-2 hover:bg-amber-50 cursor-pointer flex justify-between items-center rounded-lg transition-colors"
                  >
                    <div>
                      <p className="font-bold text-gray-900">{c.name}</p>
                      <p className="text-[10px] text-gray-500">{c.mobile} {c.company_name ? `· ${c.company_name}` : ''}</p>
                    </div>
                    {selectedCustomer.id === c.id && (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">Active</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Printable Preview */}
      {printDoc && (
        <PrintInvoiceModal
          data={printDoc.data}
          items={printDoc.items}
          type="QUOTATION"
          onClose={() => setPrintDoc(null)}
        />
      )}
    </div>
  );
}

