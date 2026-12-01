import React, { useState } from 'react';
import { Printer, Download, X, Phone, MapPin, Globe, CheckCircle2 } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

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

export default function PrintInvoiceModal({ data, items, type = 'INVOICE', onClose }) {
  const [printMode, setPrintMode] = useState('A4'); // 'A4' or 'THERMAL'
  const { settings } = useSettings();

  if (!data) return null;

  const handlePrint = () => {
    window.print();
  };

  const isQuotation = type === 'QUOTATION';
  const docNo = isQuotation ? (data.quotation_number || data.doc_number) : (data.invoice_number || data.doc_number);
  const showBankDetails = settings?.show_bank_details === '1' || settings?.show_bank_details === 1 || settings?.show_bank_details === true;
  const termsText = isQuotation 
    ? (settings?.quotation_terms || '1. Quotation rates valid for 15 days from issue date.\n2. 50% advance payment required upon order confirmation.\n3. Delivery timeline depends on kiln batch firing schedule.')
    : (settings?.invoice_terms || settings?.terms_conditions || '1. Goods once sold cannot be refunded without inspection.\n2. Goods broken during customer transit must be reported within 24 hours.\n3. All disputes subject to Sivagangai jurisdiction.');

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Controls Header */}
        <div className="p-4 bg-[#2C221E] text-amber-50 flex items-center justify-between no-print">
          <div className="flex items-center space-x-4">
            <span className="font-bold text-lg text-amber-200">
              {isQuotation ? 'Quotation Preview' : 'Retail Invoice Preview'} - {docNo}
            </span>
            <div className="flex bg-amber-900/40 p-1 rounded-xl border border-amber-700/50">
              <button
                onClick={() => setPrintMode('A4')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${printMode === 'A4' ? 'bg-[#C85A32] text-white' : 'text-amber-300 hover:text-white'}`}
              >
                A4 Standard
              </button>
              <button
                onClick={() => setPrintMode('THERMAL')}
                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${printMode === 'THERMAL' ? 'bg-[#C85A32] text-white' : 'text-amber-300 hover:text-white'}`}
              >
                80mm POS Thermal
              </button>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-2 bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-md hover:brightness-110 active:scale-95 transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Print Document</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 text-amber-300 hover:text-white hover:bg-amber-900/40 rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable View Container */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50 flex justify-center">
          {printMode === 'A4' ? (
            /* A4 Professional Invoice Layout */
            <div id="printable-document" className="bg-white p-8 rounded-xl shadow-lg border border-amber-900/10 max-w-3xl w-full text-[#2C221E] space-y-6 text-sm">
              {/* Header Branding */}
              <div className="flex justify-between items-start border-b-2 border-[#C85A32] pb-6">
                <div className="space-y-1">
                  <div className="flex items-center space-x-4">
                    {settings?.company_logo ? (
                      <img
                        src={settings.company_logo}
                        alt="Company Logo"
                        className="w-16 h-16 object-contain rounded-xl border border-gray-200 p-1 bg-white shadow-sm flex-shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#C85A32] to-[#B3391B] flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                        🏺
                      </div>
                    )}
                    <div>
                      <h1 className="text-2xl font-black tracking-wider text-[#B3391B] uppercase">
                        {settings?.company_name || 'DHANABAKIYA POTTERY'}
                      </h1>
                      <p className="text-xs font-bold text-amber-800 tracking-widest uppercase">
                        {settings?.tagline || 'Luxury in Clay · Legacy in Every Piece'}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                    {settings?.address || 'Manamadurai, Sivagangai, Tamil Nadu - 630606'}<br />
                    <span className="font-semibold text-gray-800">Mobile: {settings?.phone || '+91 98765 43210'}</span>
                    {settings?.gstin && <span className="font-semibold text-[#B3391B]"> | GSTIN: {settings.gstin}</span>}
                  </p>
                </div>

                <div className="text-right">
                  <span className="inline-block px-3 py-1 bg-[#FDF2EE] text-[#B3391B] border border-[#F6D7CC] font-bold text-xs rounded-lg uppercase tracking-wider mb-2">
                    {isQuotation ? 'OFFICIAL QUOTATION' : 'RETAIL INVOICE'}
                  </span>
                  <p className="font-bold text-base text-gray-900">{docNo}</p>
                  <p className="text-xs text-gray-500">Date: {data.date || new Date().toISOString().split('T')[0]}</p>
                </div>
              </div>

              {/* Bill To & Ship To Grid */}
              <div className="grid grid-[#2C221E] grid-cols-2 gap-6 bg-[#FDF8F5] p-4 rounded-xl border border-amber-100">
                <div>
                  <h3 className="text-xs font-bold text-[#B3391B] uppercase tracking-wider mb-1">BILL TO:</h3>
                  <p className="font-bold text-gray-900">{data.customer_name || 'Walk-in Customer'}</p>
                  {data.company_name && <p className="text-xs text-gray-600">{data.company_name}</p>}
                  <p className="text-xs text-gray-600">Mobile: {data.mobile || '-'}</p>
                  <p className="text-xs text-gray-600">{data.billing_address || 'Manamadurai, Tamil Nadu'}</p>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-[#B3391B] uppercase tracking-wider mb-1">SHIP TO:</h3>
                  <p className="font-bold text-gray-900">{data.customer_name || 'Walk-in Customer'}</p>
                  <p className="text-xs text-gray-600">{data.shipping_address || data.billing_address || 'Manamadurai, Tamil Nadu'}</p>
                  <p className="text-xs text-gray-600">Place of Supply: Tamil Nadu (33)</p>
                </div>
              </div>

              {/* Items Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#2C221E] text-amber-100 text-xs uppercase tracking-wider">
                      <th className="p-2.5 rounded-l-lg">S.No</th>
                      <th className="p-2.5">Code</th>
                      <th className="p-2.5">Product Name</th>
                      <th className="p-2.5">Size</th>
                      <th className="p-2.5 text-center">Qty</th>
                      <th className="p-2.5 text-right">Rate</th>
                      <th className="p-2.5 text-right rounded-r-lg">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-xs">
                    {(items || []).map((item, idx) => (
                      <tr key={idx} className="hover:bg-amber-50/50">
                        <td className="p-2.5 font-medium text-gray-500">{idx + 1}</td>
                        <td className="p-2.5 font-semibold text-[#B3391B]">{item.product_code || item.code || '-'}</td>
                        <td className="p-2.5 font-bold text-gray-900">{item.product_name || item.name}</td>
                        <td className="p-2.5 text-gray-600">{item.size || 'Standard'}</td>
                        <td className="p-2.5 text-center font-bold">{item.quantity || item.qty}</td>
                        <td className="p-2.5 text-right">₹{Number(item.rate || item.unit_price).toFixed(2)}</td>
                        <td className="p-2.5 text-right font-bold text-gray-900">₹{Number(item.total_amount || item.amount).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Summary Totals & Words */}
              <div className="grid grid-cols-2 gap-6 pt-4 border-t border-gray-200">
                <div>
                  <h4 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Amount in Words:</h4>
                  <p className="text-xs font-bold text-[#B3391B] italic bg-[#FDF2EE] p-3 rounded-lg border border-[#F6D7CC]">
                    {numberToWords(Number(data.grand_total || data.total_amount || 0))}
                  </p>

                  {/* Bank Details section - Conditional render */}
                  {showBankDetails && (
                    <div className="mt-4 text-[11px] text-gray-600 bg-gray-50 p-2.5 rounded-lg border border-gray-200 space-y-0.5">
                      <p className="font-bold text-gray-800 uppercase tracking-wider text-[10px]">Bank Details for Payment:</p>
                      <p className="whitespace-pre-line font-medium">{settings?.bank_details || 'Bank: State Bank of India | A/C: 34567890123\nIFSC: SBIN0001234 | Branch: Manamadurai Main'}</p>
                    </div>
                  )}
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal:</span>
                    <span>₹{Number(data.subtotal || 0).toFixed(2)}</span>
                  </div>
                  {Number(data.discount_amount) > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount:</span>
                      <span>-₹{Number(data.discount_amount).toFixed(2)}</span>
                    </div>
                  )}
                  {Number(data.tax_amount) > 0 && (
                    <div className="flex justify-between text-gray-600">
                      <span>Tax (GST):</span>
                      <span>₹{Number(data.tax_amount).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-black text-base text-[#B3391B] border-t-2 border-dashed border-gray-300 pt-2">
                    <span>Grand Total:</span>
                    <span>₹{Number(data.grand_total || data.total_amount || 0).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Terms & Conditions / Signature Section */}
              <div className="pt-4 border-t border-gray-200 grid grid-cols-2 gap-6 text-gray-600">
                <div className={isQuotation ? 'col-span-2' : ''}>
                  <p className="font-bold text-gray-800 text-xs mb-1">Terms & Conditions:</p>
                  <div className={`whitespace-pre-line font-normal ${isQuotation ? 'text-[9.5px] leading-tight text-gray-500 bg-gray-50 p-2 rounded-lg border border-gray-200' : 'text-[11px] text-gray-600'}`}>
                    {termsText}
                  </div>
                </div>
                {!isQuotation && (
                  <div className="text-right flex flex-col justify-between items-end text-[11px]">
                    <p className="font-bold text-gray-800">For {settings?.company_name || 'DHANABAKIYA POTTERY'}</p>
                    <div className="h-10"></div>
                    <p className="border-t border-gray-400 pt-1 font-semibold text-gray-800">Authorized Signature</p>
                  </div>
                )}
              </div>

              {/* Footer Slogan / Tagline Banner */}
              <div 
                className="mt-4 bg-[#2C221E] text-white p-3.5 rounded-xl shadow-md text-center space-y-1.5 border border-amber-950" 
                style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}
              >
                <p className="text-xs font-bold tracking-wide italic text-amber-100">
                  Thank You for Choosing Dhanabakiya Pottery — <span className="font-extrabold not-italic text-white">{settings?.tagline || 'Where Rarity Meets Refinement, For Those Who Choose Rare.'}</span>
                </p>
                <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-[11px] font-bold text-amber-200/90 pt-1.5 border-t border-amber-800/60">
                  <span className="inline-flex items-center space-x-1">
                    <span>📞 WhatsApp:</span>
                    <span className="text-white font-extrabold">{settings?.whatsapp || settings?.phone || '8883884384'}</span>
                  </span>
                  <span>📍 {settings?.address || 'Manamadurai, Sivagangai, Tamil Nadu'}</span>
                  <span>📸 Instagram: @dhanabakiya_pottery</span>
                </div>
              </div>
            </div>
          ) : (
            /* 80mm Thermal Receipt Layout */
            <div id="printable-document" className="bg-white p-4 rounded-xl shadow-lg border border-gray-300 w-80 text-black font-mono text-xs space-y-3">
              <div className="text-center space-y-1 border-b pb-3">
                {settings?.company_logo && (
                  <img
                    src={settings.company_logo}
                    alt="Logo"
                    className="w-12 h-12 object-contain mx-auto mb-1"
                  />
                )}
                <h2 className="font-bold text-base uppercase">{settings?.company_name || 'DHANABAKIYA POTTERY'}</h2>
                <p className="text-[10px]">{settings?.address || 'Manamadurai, Sivagangai - 630606'}</p>
                <p className="text-[10px]">Mob: {settings?.phone || '+91 98765 43210'}</p>
                {settings?.gstin && <p className="text-[10px]">GSTIN: {settings.gstin}</p>}
                <p className="font-bold pt-1">{isQuotation ? 'QTN' : 'RETAIL INV'}: {docNo}</p>
                <p className="text-[10px]">Date: {data.date || new Date().toISOString().split('T')[0]}</p>
              </div>

              <div className="space-y-1 text-[11px]">
                <p>Customer: {data.customer_name || 'Walk-in'}</p>
                <p>Mobile: {data.mobile || '-'}</p>
              </div>

              <table className="w-full text-left border-t border-b py-2">
                <thead>
                  <tr className="border-b text-[10px]">
                    <th className="py-1">ITEM</th>
                    <th className="text-center">QTY</th>
                    <th className="text-right">AMT</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dashed">
                  {(items || []).map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-1 font-bold">{item.product_name || item.name} ({item.size || 'Std'})</td>
                      <td className="text-center">{item.quantity || item.qty}</td>
                      <td className="text-right">₹{Number(item.total_amount || item.amount).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="space-y-1 text-right font-bold text-xs pt-1">
                <p>TOTAL: ₹{Number(data.grand_total || data.total_amount || 0).toFixed(2)}</p>
                <p className="text-[10px] text-gray-600">PAID VIA: {data.payment_method || 'CASH'}</p>
              </div>

              <div className="text-center text-[10px] pt-3 border-t-2 border-black space-y-1">
                <p className="font-black text-xs">*** THANK YOU VISIT AGAIN ***</p>
                <p className="font-bold text-[9.5px] uppercase tracking-wider text-black">
                  {settings?.tagline || 'Where Rarity Meets Refinement, For Those Who Choose Rare.'}
                </p>
                <p className="text-[9px] font-semibold text-gray-700">WhatsApp: {settings?.whatsapp || settings?.phone || '8883884384'}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

