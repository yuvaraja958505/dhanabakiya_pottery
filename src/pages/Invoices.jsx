import React, { useState, useEffect } from 'react';
import { Receipt, Search, Printer, RotateCcw, XCircle, RefreshCw, Eye } from 'lucide-react';
import { apiFetch } from '../services/apiClient';
import { useNotification } from '../context/NotificationContext';
import PrintInvoiceModal from '../components/common/PrintInvoiceModal';
import ReturnModal from '../components/common/ReturnModal';

export default function Invoices() {
  const { showToast } = useNotification();
  const [invoices, setInvoices] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [printModalData, setPrintModalData] = useState(null);
  const [returnModalData, setReturnModalData] = useState(null);

  const loadInvoices = async () => {
    setLoading(true);
    const res = await apiFetch(`invoices/list.php?search=${encodeURIComponent(search)}`);
    setLoading(false);
    if (res.success) {
      setInvoices(res.data.invoices || []);
    }
  };

  useEffect(() => {
    loadInvoices();
  }, [search]);

  const handleViewInvoice = async (inv) => {
    const res = await apiFetch(`invoices/view.php?id=${inv.id}`);
    if (res.success) {
      setPrintModalData({
        invoice: res.data.invoice,
        items: res.data.items
      });
    } else {
      showToast('Failed to load invoice details', 'error');
    }
  };

  const handleOpenReturnModal = async (inv) => {
    const res = await apiFetch(`invoices/view.php?id=${inv.id}`);
    if (res.success) {
      setReturnModalData({
        invoice: res.data.invoice,
        items: res.data.items
      });
    } else {
      showToast('Failed to load invoice items for return', 'error');
    }
  };

  const handleCancelInvoice = async (inv) => {
    if (inv.status === 'CANCELLED') {
      showToast('Invoice is already cancelled', 'warning');
      return;
    }

    if (!window.confirm(`Are you sure you want to CANCEL Invoice #${inv.invoice_number}? This will reverse the stock transaction.`)) return;

    const res = await apiFetch('invoices/cancel.php', {
      method: 'POST',
      body: { id: inv.id }
    });

    if (res.success) {
      showToast(res.message, 'success');
      loadInvoices();
    } else {
      showToast(res.message || 'Failed to cancel invoice', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">SALES INVOICES</h1>
          <p className="text-xs text-gray-500">History of POS & Customer Invoices with Cancellation Stock Reversal</p>
        </div>
      </div>

      {/* Table Card */}
      <div className="pottery-card overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-[#FDF8F5] flex items-center justify-between">
          <div className="relative max-w-xs w-full">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Invoice No, Customer..."
              className="w-full pl-9 pr-4 py-1.5 border border-gray-200 rounded-xl text-xs font-semibold focus:border-[#C85A32]"
            />
          </div>
          <button onClick={loadInvoices} className="p-2 text-gray-500 hover:text-gray-900">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-100 text-gray-700 uppercase font-bold border-b">
                <th className="p-3">Invoice No</th>
                <th className="p-3">Date</th>
                <th className="p-3">Customer Name</th>
                <th className="p-3">Mobile</th>
                <th className="p-3 text-right">Grand Total</th>
                <th className="p-3 text-center">Payment</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {invoices.map(inv => (
                <tr key={inv.id} className="hover:bg-amber-50/40">
                  <td className="p-3 font-bold text-[#B3391B]">{inv.invoice_number}</td>
                  <td className="p-3 text-gray-500 font-medium">{inv.date}</td>
                  <td className="p-3 font-bold text-gray-900">{inv.customer_name}</td>
                  <td className="p-3 text-gray-600">{inv.mobile}</td>
                  <td className="p-3 text-right font-black text-gray-900">₹{Number(inv.grand_total).toFixed(2)}</td>
                  <td className="p-3 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      inv.payment_status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {inv.payment_status}
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      inv.status === 'COMPLETED' ? 'bg-blue-100 text-blue-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {inv.status}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-1.5">
                    <button
                      onClick={() => handleViewInvoice(inv)}
                      className="p-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg"
                      title="View & Print Invoice"
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                    {inv.status === 'COMPLETED' && (
                      <>
                        <button
                          onClick={() => handleOpenReturnModal(inv)}
                          className="px-2.5 py-1 bg-amber-50 text-amber-900 border border-amber-300 font-bold rounded-lg hover:bg-amber-100 text-[10px]"
                          title="Process Customer Return"
                        >
                          Return
                        </button>
                        <button
                          onClick={() => handleCancelInvoice(inv)}
                          className="p-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg"
                          title="Void / Cancel Invoice"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Print Invoice Modal */}
      {printModalData && (
        <PrintInvoiceModal
          data={printModalData.invoice}
          items={printModalData.items}
          onClose={() => setPrintModalData(null)}
        />
      )}

      {/* Return Modal */}
      {returnModalData && (
        <ReturnModal
          invoice={returnModalData}
          onClose={() => setReturnModalData(null)}
          onSuccess={loadInvoices}
        />
      )}
    </div>
  );
}
