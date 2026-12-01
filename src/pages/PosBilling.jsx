import React, { useState, useEffect, useRef } from 'react';
import {
  Search, ShoppingCart, Plus, Minus, Trash2, UserPlus, CreditCard, CheckCircle2,
  Printer, ArrowRight, DollarSign, Tag, RefreshCw, X, Sparkles, AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { apiFetch } from '../services/apiClient';
import { useNotification } from '../context/NotificationContext';
import PrintInvoiceModal from '../components/common/PrintInvoiceModal';

export default function PosBilling() {
  const { showToast } = useNotification();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  
  const [cart, setCart] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState({
    id: 1,
    name: 'Walk-in Customer',
    mobile: '9999999999'
  });

  const [overallDiscount, setOverallDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [paidAmount, setPaidAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const [completedInvoice, setCompletedInvoice] = useState(null);
  const [showCustomerModal, setShowCustomerModal] = useState(false);

  // New Customer Quick Add form state inside modal
  const [newCustName, setNewCustName] = useState('');
  const [newCustMobile, setNewCustMobile] = useState('');
  const [custSearch, setCustSearch] = useState('');

  const searchInputRef = useRef(null);
  const paidInputRef = useRef(null);

  // Load products, categories, customers
  const loadInitialData = async () => {
    const [pRes, cRes, custRes] = await Promise.all([
      apiFetch('products/list.php?status=ACTIVE'),
      apiFetch('categories/list.php'),
      apiFetch('customers/list.php')
    ]);

    if (pRes.success) setProducts(pRes.data.products || []);
    if (cRes.success) setCategories(cRes.data.categories || []);
    if (custRes.success) setCustomers(custRes.data.customers || []);
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  // Keyboard Shortcuts Handler
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'F2') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'F4') {
        e.preventDefault();
        setShowCustomerModal(true);
      } else if (e.key === 'F8') {
        e.preventDefault();
        paidInputRef.current?.focus();
      } else if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        handleCheckout();
      } else if (e.key === 'Escape') {
        setShowCustomerModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cart, selectedCustomer, paidAmount, overallDiscount, paymentMethod]);

  // Cart Calculations
  const subtotal = cart.reduce((sum, item) => sum + (item.qty * item.rate), 0);
  const totalItemDiscounts = cart.reduce((sum, item) => sum + (item.discount || 0), 0);
  const grandTotal = Math.max(0, subtotal - totalItemDiscounts - Number(overallDiscount));
  const effectivePaid = paidAmount === '' ? grandTotal : Number(paidAmount);
  const balance = Math.max(0, grandTotal - effectivePaid);

  const addToCart = (product) => {
    if (product.current_stock <= 0) {
      showToast(`'${product.name}' is out of stock!`, 'error');
      return;
    }

    setCart(prev => {
      const existing = prev.find(i => i.id === product.id);
      if (existing) {
        if (existing.qty >= product.current_stock) {
          showToast(`Cannot add more. Max stock available: ${product.current_stock}`, 'warning');
          return prev;
        }
        return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      } else {
        return [...prev, {
          id: product.id,
          product_code: product.product_code,
          name: product.name,
          size: product.variant_name || 'Standard',
          qty: 1,
          rate: Number(product.selling_price),
          discount: 0,
          current_stock: product.current_stock
        }];
      }
    });
  };

  const updateCartQty = (id, newQty) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const qty = Math.max(1, Math.min(item.current_stock, newQty));
        return { ...item, qty };
      }
      return item;
    }));
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(i => i.id !== id));
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      showToast('Cart is empty. Select products to sell.', 'warning');
      return;
    }

    setLoading(true);
    const payload = {
      customer_id: selectedCustomer.id,
      customer_name: selectedCustomer.name,
      mobile: selectedCustomer.mobile,
      company_name: selectedCustomer.company || '',
      billing_address: selectedCustomer.billing_address || 'Manamadurai',
      items: cart.map(i => ({
        product_id: i.id,
        product_code: i.product_code,
        product_name: i.name,
        size: i.size,
        quantity: i.qty,
        rate: i.rate,
        discount_amount: i.discount,
        total_amount: (i.qty * i.rate) - i.discount
      })),
      subtotal,
      discount_amount: Number(overallDiscount) + totalItemDiscounts,
      tax_amount: 0,
      grand_total: grandTotal,
      paid_amount: effectivePaid,
      payment_method: paymentMethod
    };

    const res = await apiFetch('pos/create-invoice.php', {
      method: 'POST',
      body: payload
    });

    setLoading(false);

    if (res.success) {
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
      showToast(`Sale completed! Invoice #${res.data.invoice_number}`, 'success');

      setCompletedInvoice({
        invoice: {
          invoice_number: res.data.invoice_number,
          date: new Date().toISOString().split('T')[0],
          customer_name: selectedCustomer.name,
          mobile: selectedCustomer.mobile,
          grand_total: grandTotal,
          subtotal,
          discount_amount: Number(overallDiscount) + totalItemDiscounts,
          payment_method: paymentMethod
        },
        items: cart
      });

      // Clear cart
      setCart([]);
      setPaidAmount('');
      setOverallDiscount(0);
      loadInitialData(); // refresh stock
    } else {
      showToast(res.message || 'Failed to complete sale', 'error');
    }
  };

  const handleQuickAddCustomer = async (e) => {
    e.preventDefault();
    if (!newCustName || !newCustMobile) {
      showToast('Name and Mobile are required.', 'warning');
      return;
    }

    const res = await apiFetch('customers/create.php', {
      method: 'POST',
      body: { name: newCustName, mobile: newCustMobile }
    });

    if (res.success && res.data?.customer) {
      showToast('Customer created!', 'success');
      setSelectedCustomer(res.data.customer);
      setShowCustomerModal(false);
      setNewCustName('');
      setNewCustMobile('');
      loadInitialData();
    } else {
      showToast(res.message || 'Failed to create customer', 'error');
    }
  };

  // Filtered Products
  const filteredProducts = products.filter(p => {
    const matchesCategory = !selectedCategory || String(p.category_id) === String(selectedCategory);
    const matchesSearch = !search || 
      p.name.toLowerCase().includes(search.toLowerCase()) || 
      (p.name_tamil && p.name_tamil.includes(search)) || 
      p.product_code.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const filteredCustomers = customers.filter(c => 
    !custSearch || c.name.toLowerCase().includes(custSearch.toLowerCase()) || c.mobile.includes(custSearch)
  );

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col lg:flex-row gap-4 overflow-hidden">
      {/* LEFT COLUMN: Product Catalog & Fast Search */}
      <div className="flex-1 flex flex-col bg-white rounded-2xl border border-[#EFE6DF] shadow-sm overflow-hidden min-w-0">
        {/* Top Search Bar & Shortcuts */}
        <div className="p-4 border-b border-gray-100 bg-[#FDF8F5] space-y-3">
          <div className="flex items-center space-x-3">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-2.5" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search Product Name, Tamil Name, SKU (F2)..."
                className="w-full pl-11 pr-4 py-2 border border-gray-200 rounded-xl text-sm font-semibold focus:border-[#C85A32] focus:ring-2 focus:ring-[#C85A32]/20"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-3 text-gray-400 hover:text-gray-600">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick Keyboard Info Badges */}
            <div className="hidden md:flex items-center space-x-1.5 text-[11px] font-bold text-amber-900 bg-amber-100 px-3 py-2 rounded-xl border border-amber-300">
              <span>F2: Search</span>
              <span>·</span>
              <span>F4: Customer</span>
              <span>·</span>
              <span>F8: Pay</span>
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
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
          {filteredProducts.map(p => (
            <div
              key={p.id}
              onClick={() => addToCart(p)}
              className={`group p-3 rounded-xl border transition-all duration-200 cursor-pointer flex flex-col justify-between relative overflow-hidden ${
                p.current_stock <= 0
                  ? 'bg-gray-50 border-gray-200 opacity-60'
                  : 'bg-white border-gray-200 hover:border-[#C85A32] hover:shadow-md hover:-translate-y-0.5'
              }`}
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

      {/* RIGHT COLUMN: Live Shopping Cart & Billing Panel */}
      <div className="w-full lg:w-96 bg-white rounded-2xl border border-[#EFE6DF] shadow-lg flex flex-col overflow-hidden">
        {/* Customer Header Bar */}
        <div className="p-3.5 bg-[#2C221E] text-amber-50 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <ShoppingCart className="w-4 h-4 text-amber-400" />
            <div>
              <p className="text-xs font-bold text-amber-100">{selectedCustomer.name}</p>
              <p className="text-[10px] text-amber-400/70">{selectedCustomer.mobile}</p>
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
              <p className="text-xs font-semibold">Cart is currently empty.</p>
              <p className="text-[11px] text-gray-400">Click products on the left or press F2 to search.</p>
            </div>
          )}
        </div>

        {/* Calculation & Payment Controls Footer */}
        <div className="p-4 bg-[#FDF8F5] border-t border-amber-100 space-y-3">
          {/* Subtotal & Discount Input */}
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
                className="w-20 border border-gray-300 rounded-lg px-2 py-0.5 text-right font-bold text-xs"
              />
            </div>

            <div className="flex justify-between font-black text-base text-[#B3391B] border-t pt-2">
              <span>Grand Total:</span>
              <span>₹{grandTotal.toFixed(2)}</span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
              Payment Method
            </label>
            <div className="grid grid-cols-4 gap-1">
              {['CASH', 'UPI', 'CARD', 'CREDIT'].map(m => (
                <button
                  key={m}
                  onClick={() => setPaymentMethod(m)}
                  className={`py-1.5 text-xs font-bold rounded-lg border transition-all ${
                    paymentMethod === m
                      ? 'bg-[#C85A32] text-white border-[#C85A32] shadow-xs'
                      : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Amount Received / Balance Input */}
          <div className="flex space-x-2">
            <div className="flex-1">
              <input
                ref={paidInputRef}
                type="number"
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
                placeholder={`Paid (Default ₹${grandTotal.toFixed(0)})`}
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs font-bold"
              />
            </div>
            <div className="bg-amber-100 border border-amber-300 px-3 py-2 rounded-xl text-right">
              <p className="text-[9px] font-bold text-amber-800 uppercase">Balance</p>
              <p className="text-xs font-black text-amber-950">₹{balance.toFixed(2)}</p>
            </div>
          </div>

          {/* Complete Sale CTA Button */}
          <button
            onClick={handleCheckout}
            disabled={loading || cart.length === 0}
            className="w-full bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white font-bold py-3 rounded-xl shadow-lg shadow-amber-900/20 hover:brightness-110 active:scale-98 transition-all flex items-center justify-center space-x-2 text-sm disabled:opacity-50"
          >
            {loading ? (
              <span>Processing Sale...</span>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span>Complete Sale & Print (Ctrl+Enter)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Customer Select & Quick Add Modal */}
      {showCustomerModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-black text-base text-gray-900">Select Billing Customer</h3>
              <button onClick={() => setShowCustomerModal(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Add Form */}
            <form onSubmit={handleQuickAddCustomer} className="bg-[#FDF8F5] p-3 rounded-xl border border-amber-200 space-y-2 text-xs">
              <span className="font-bold text-amber-900 text-[11px] block">Quick Create Customer:</span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Customer Name *"
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  className="border rounded-lg px-2.5 py-1 font-semibold"
                />
                <input
                  type="text"
                  placeholder="Mobile Number *"
                  value={newCustMobile}
                  onChange={(e) => setNewCustMobile(e.target.value)}
                  className="border rounded-lg px-2.5 py-1 font-semibold"
                />
              </div>
              <button type="submit" className="w-full bg-[#C85A32] text-white font-bold py-1 rounded-lg">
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
                      <p className="text-[10px] text-gray-500">{c.mobile}</p>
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

      {/* Printable Invoice Modal Trigger */}
      {completedInvoice && (
        <PrintInvoiceModal
          data={completedInvoice.invoice}
          items={completedInvoice.items}
          onClose={() => setCompletedInvoice(null)}
        />
      )}
    </div>
  );
}
