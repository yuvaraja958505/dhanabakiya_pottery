import React, { useState, useEffect } from 'react';
import { BarChart3, FileSpreadsheet, Printer, Calendar, RefreshCw } from 'lucide-react';
import { apiFetch } from '../services/apiClient';

export default function Reports() {
  const [activeTab, setActiveTab] = useState('PL'); // 'PL', 'SALES', 'FINANCIAL'
  const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  
  const [plData, setPlData] = useState(null);
  const [salesReport, setSalesReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadReports = async () => {
    setLoading(true);
    const [pRes, sRes] = await Promise.all([
      apiFetch(`reports/financial.php?start_date=${startDate}&end_date=${endDate}`),
      apiFetch(`reports/sales.php?start_date=${startDate}&end_date=${endDate}`)
    ]);
    setLoading(false);

    if (pRes.success) setPlData(pRes.data);
    if (sRes.success) setSalesReport(sRes.data);
  };

  useEffect(() => { loadReports(); }, [startDate, endDate]);

  const handleExportCSV = () => {
    let csv = "Financial P&L Statement\nMetric,Amount (INR)\n";
    if (plData) {
      csv += `Gross Sales,${plData.gross_sales}\n`;
      csv += `Discounts,${plData.discounts}\n`;
      csv += `Sales Returns,${plData.returns}\n`;
      csv += `Net Sales,${plData.net_sales}\n`;
      csv += `Cost of Goods Sold (COGS),${plData.cogs}\n`;
      csv += `Gross Profit,${plData.gross_profit}\n`;
      csv += `Operational Expenses,${plData.expenses}\n`;
      csv += `Damaged Stock Losses,${plData.damage_loss}\n`;
      csv += `Net Profit,${plData.net_profit}\n`;
    }
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dhanabakiya_financial_report_${startDate}_to_${endDate}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Header & Date Range Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">EXECUTIVE REPORTS & FINANCIAL P&L</h1>
          <p className="text-xs text-gray-500">Comprehensive Sales, Purchase, Stock Valuation & Profit & Loss Analysis</p>
        </div>

        <div className="flex items-center space-x-3 bg-white p-2 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center space-x-2 text-xs">
            <span className="font-bold text-gray-600">From:</span>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="border rounded-lg px-2 py-1 font-semibold" />
            <span className="font-bold text-gray-600">To:</span>
            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="border rounded-lg px-2 py-1 font-semibold" />
          </div>

          <button onClick={handleExportCSV} className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-700 text-white font-bold rounded-lg text-xs hover:bg-emerald-800">
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-gray-200">
        <button onClick={() => setActiveTab('PL')} className={`pb-2.5 px-4 font-bold text-xs border-b-2 transition-all ${activeTab === 'PL' ? 'border-[#C85A32] text-[#C85A32]' : 'border-transparent text-gray-500 hover:text-gray-900'}`}>
          Financial Profit & Loss (P&L)
        </button>
        <button onClick={() => setActiveTab('SALES')} className={`pb-2.5 px-4 font-bold text-xs border-b-2 transition-all ${activeTab === 'SALES' ? 'border-[#C85A32] text-[#C85A32]' : 'border-transparent text-gray-500 hover:text-gray-900'}`}>
          Sales Breakdown Report
        </button>
      </div>

      {/* Tab Content 1: Financial P&L Statement */}
      {activeTab === 'PL' && plData && (
        <div className="max-w-2xl pottery-card p-6 space-y-4">
          <div className="border-b pb-3 flex justify-between items-center">
            <h2 className="font-black text-base text-gray-900">PROFIT & LOSS STATEMENT</h2>
            <span className="text-xs text-gray-500 font-semibold">{startDate} to {endDate}</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex justify-between py-1.5 border-b border-gray-100">
              <span className="font-bold text-gray-700">Gross Sales Revenue:</span>
              <span className="font-bold text-gray-900">₹{Number(plData.gross_sales).toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-gray-100 text-amber-800">
              <span>Less: Item & Invoice Discounts:</span>
              <span>-₹{Number(plData.discounts).toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-gray-100 text-rose-800">
              <span>Less: Customer Sales Returns:</span>
              <span>-₹{Number(plData.returns).toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-2 bg-amber-50 px-3 rounded-lg font-black text-sm text-[#B3391B]">
              <span>NET SALES REVENUE:</span>
              <span>₹{Number(plData.net_sales).toFixed(2)}</span>
            </div>

            <div className="flex justify-between py-1.5 border-b border-gray-100 text-gray-700 pt-3">
              <span className="font-bold">Less: Cost of Goods Sold (COGS):</span>
              <span className="font-bold">-₹{Number(plData.cogs).toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-2 bg-emerald-50 px-3 rounded-lg font-black text-sm text-emerald-900">
              <span>GROSS PROFIT:</span>
              <span>₹{Number(plData.gross_profit).toFixed(2)}</span>
            </div>

            <div className="flex justify-between py-1.5 border-b border-gray-100 text-gray-700 pt-3">
              <span>Less: Operational Expenses (Electricity, Fuel, Transport, Wages):</span>
              <span>-₹{Number(plData.expenses).toFixed(2)}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-gray-100 text-rose-700">
              <span>Less: Damaged & Broken Pottery Loss:</span>
              <span>-₹{Number(plData.damage_loss).toFixed(2)}</span>
            </div>

            <div className={`flex justify-between py-3 px-4 rounded-xl font-black text-base ${
              plData.net_profit >= 0 ? 'bg-gradient-to-r from-emerald-700 to-emerald-900 text-white' : 'bg-rose-900 text-white'
            }`}>
              <span>NET PROFIT / (LOSS):</span>
              <span>₹{Number(plData.net_profit).toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content 2: Sales Report Table */}
      {activeTab === 'SALES' && salesReport && (
        <div className="pottery-card overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-[#FDF8F5] flex justify-between items-center text-xs font-bold">
            <span>Invoices Count: {salesReport.summary?.total_invoices || 0}</span>
            <span className="text-[#B3391B] font-black text-sm">Net Collected: ₹{Number(salesReport.summary?.collected_amount || 0).toFixed(2)}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-gray-100 text-gray-700 uppercase font-bold border-b">
                  <th className="p-3">Invoice No</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3 text-right">Subtotal</th>
                  <th className="p-3 text-right">Discount</th>
                  <th className="p-3 text-right">Grand Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(salesReport.invoices || []).map(inv => (
                  <tr key={inv.id} className="hover:bg-amber-50/40">
                    <td className="p-3 font-bold text-[#B3391B]">{inv.invoice_number}</td>
                    <td className="p-3 text-gray-500">{inv.date}</td>
                    <td className="p-3 font-bold text-gray-900">{inv.customer_name}</td>
                    <td className="p-3 text-right">₹{Number(inv.subtotal).toFixed(2)}</td>
                    <td className="p-3 text-right text-emerald-700">-₹{Number(inv.discount_amount).toFixed(2)}</td>
                    <td className="p-3 text-right font-black text-gray-900">₹{Number(inv.grand_total).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
