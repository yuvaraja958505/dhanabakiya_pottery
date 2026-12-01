import React, { useState, useEffect, useRef } from 'react';
import { Settings as SettingsIcon, Save, Download, Upload, Trash2, Image, CheckCircle2, AlertCircle } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useNotification } from '../context/NotificationContext';

export default function Settings() {
  const { showToast } = useNotification();
  const { settings, updateSettings, uploadLogo } = useSettings();

  const [formData, setFormData] = useState({
    company_name: '',
    tagline: '',
    address: '',
    phone: '',
    whatsapp: '',
    email: '',
    gstin: '',
    company_logo: '',
    invoice_prefix: '',
    quotation_prefix: '',
    invoice_terms: '',
    quotation_terms: '',
    terms_conditions: '',
    show_bank_details: '1',
    bank_details: '',
    app_version: '1.0.0',
    build_number: '2026.09.01',
    last_updated: '2026-09-03'
  });

  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (settings) {
      setFormData(prev => ({
        ...prev,
        ...settings
      }));
    }
  }, [settings]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? (checked ? '1' : '0') : value 
    }));
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = await updateSettings(formData);
    setSaving(false);

    if (res.success) {
      showToast('System settings saved and updated in database successfully!', 'success');
    } else {
      showToast(res.message || 'Failed to update settings', 'error');
    }
  };

  const handleLogoFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      showToast('Logo file size must be less than 5MB', 'warning');
      return;
    }

    setUploadingLogo(true);
    
    // Read file as base64 to ensure immediate availability & fallback storage
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64Data = event.target.result;
      
      // Try FormData upload first, fallback to base64 string upload
      const res = await uploadLogo(file);
      setUploadingLogo(false);

      if (res && res.success) {
        showToast('Company logo uploaded and saved to database!', 'success');
      } else {
        // Retry with base64 directly
        const res2 = await uploadLogo(base64Data);
        if (res2 && res2.success) {
          showToast('Company logo saved to database via base64!', 'success');
        } else {
          showToast(res?.message || 'Failed to upload logo', 'error');
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = async () => {
    if (!window.confirm('Are you sure you want to remove the company logo?')) return;
    setUploadingLogo(true);
    const res = await uploadLogo(null);
    setUploadingLogo(false);
    if (res && res.success) {
      showToast('Company logo removed from settings database.', 'info');
    } else {
      showToast('Failed to remove logo', 'error');
    }
  };

  const handleBackupExport = () => {
    const base = import.meta.env.VITE_API_BASE || '/api';
    window.location.href = `${base}/backup/export.php`;
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">SYSTEM SETTINGS & LOGO CONFIGURATION</h1>
        <p className="text-xs text-gray-500">Upload Business Logo to DB, Customize Invoice / Quotation Terms, Branding & Prefixes</p>
      </div>

      {/* System Version & Information Header Card */}
      <div className="pottery-card p-5 bg-gradient-to-r from-[#2C221E] to-[#3D2C26] text-amber-50 flex flex-wrap gap-4 justify-between items-center shadow-lg">
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-amber-400 uppercase tracking-widest">Application Version Control</span>
          <h3 className="text-lg font-black text-amber-100">{formData.company_name || 'DHANABAKIYA POTTERY'} ERP</h3>
          <p className="text-xs text-amber-200/70">
            Version: <span className="font-bold text-amber-300">v{formData.app_version}</span> (Build {formData.build_number}) · Released: {formData.last_updated}
          </p>
        </div>

        <button
          type="button"
          onClick={handleBackupExport}
          className="flex items-center space-x-2 bg-[#C85A32] text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-md hover:brightness-110 transition-all active:scale-95"
        >
          <Download className="w-4 h-4" />
          <span>Download DB Backup</span>
        </button>
      </div>

      {/* Company Logo Upload & Database Storage Section */}
      <div className="pottery-card p-6 space-y-4 text-xs bg-white rounded-2xl border border-amber-900/10 shadow-sm">
        <div className="flex items-center justify-between border-b pb-3">
          <div>
            <h3 className="font-bold text-sm text-gray-900 flex items-center space-x-2">
              <Image className="w-4 h-4 text-[#C85A32]" />
              <span>Company Brand Logo (Database Upload)</span>
            </h3>
            <p className="text-[11px] text-gray-500">
              Logo uploaded here will automatically save to MySQL database and show in Side Navigation, POS Billing, Quotations, and Retail Invoices.
            </p>
          </div>
          {settings?.company_logo && (
            <span className="inline-flex items-center space-x-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Logo Active in DB</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* Logo Preview Container */}
          <div className="flex flex-col items-center justify-center p-4 bg-[#FDF8F5] border-2 border-dashed border-amber-900/20 rounded-2xl min-h-[140px] text-center relative group">
            {settings?.company_logo ? (
              <div className="space-y-2 flex flex-col items-center">
                <img
                  src={settings.company_logo}
                  alt="Company Logo"
                  className="max-h-24 max-w-[180px] object-contain rounded-lg p-1 bg-white shadow-sm border border-amber-200"
                />
                <span className="text-[10px] font-semibold text-gray-500">Current Saved Logo</span>
              </div>
            ) : (
              <div className="space-y-2 flex flex-col items-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#C85A32] to-[#B3391B] flex items-center justify-center text-white font-bold text-3xl shadow-md">
                  🏺
                </div>
                <p className="text-[11px] font-semibold text-gray-500">Default Pottery Icon Active</p>
              </div>
            )}
          </div>

          {/* Logo Actions & Drag-Drop Button */}
          <div className="md:col-span-2 space-y-3">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleLogoFileSelect}
              accept="image/png, image/jpeg, image/jpg, image/webp, image/svg+xml"
              className="hidden"
            />

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={uploadingLogo}
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center space-x-2 bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white px-5 py-2.5 rounded-xl font-bold shadow-md hover:brightness-110 active:scale-95 transition-all"
              >
                <Upload className="w-4 h-4" />
                <span>{uploadingLogo ? 'Uploading to DB...' : 'Upload Logo to Database'}</span>
              </button>

              {settings?.company_logo && (
                <button
                  type="button"
                  disabled={uploadingLogo}
                  onClick={handleRemoveLogo}
                  className="flex items-center space-x-1.5 bg-rose-50 text-rose-700 border border-rose-200 px-4 py-2.5 rounded-xl font-bold hover:bg-rose-100 transition-all"
                >
                  <Trash2 className="w-4 h-4 text-rose-600" />
                  <span>Remove Logo</span>
                </button>
              )}
            </div>

            <p className="text-[11px] text-gray-500">
              Supported Formats: <span className="font-semibold text-gray-700">PNG, JPG, JPEG, WEBP, SVG</span> (Max 5MB). PNG with transparent background recommended.
            </p>

            {/* Direct Image URL input option */}
            <div className="pt-2 border-t border-gray-100">
              <label className="font-bold text-gray-700 text-[11px] block mb-1">Direct Logo URL / Image Path</label>
              <input
                type="text"
                name="company_logo"
                value={formData.company_logo || ''}
                onChange={handleInputChange}
                placeholder="e.g. /uploads/branding/logo.png or data:image/png;base64,..."
                className="w-full border rounded-lg p-2 font-mono text-[11px] bg-gray-50 focus:bg-white"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Settings Form */}
      <form onSubmit={handleSaveSettings} className="pottery-card p-6 space-y-5 text-xs bg-white rounded-2xl border border-amber-900/10 shadow-sm">
        <h3 className="font-bold text-sm text-gray-900 border-b pb-2">Business Branding & Contact Info</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="font-bold text-gray-700">Company Name</label>
            <input
              type="text"
              name="company_name"
              value={formData.company_name}
              onChange={handleInputChange}
              className="w-full border rounded-lg p-2.5 font-semibold mt-1"
              required
            />
          </div>
          <div>
            <label className="font-bold text-gray-700">Brand Tagline / Slogan (Printed on Invoice Footer)</label>
            <input
              type="text"
              name="tagline"
              value={formData.tagline}
              onChange={handleInputChange}
              className="w-full border rounded-lg p-2.5 font-semibold mt-1"
            />
          </div>
        </div>

        <div>
          <label className="font-bold text-gray-700">Business Address (Printed on Invoices)</label>
          <textarea
            rows="2"
            name="address"
            value={formData.address}
            onChange={handleInputChange}
            className="w-full border rounded-lg p-2.5 font-semibold mt-1"
          ></textarea>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="font-bold text-gray-700">Company Phone / Mobile</label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              className="w-full border rounded-lg p-2.5 font-semibold mt-1"
            />
          </div>
          <div>
            <label className="font-bold text-gray-700">WhatsApp</label>
            <input
              type="text"
              name="whatsapp"
              value={formData.whatsapp}
              onChange={handleInputChange}
              className="w-full border rounded-lg p-2.5 font-semibold mt-1"
            />
          </div>
          <div>
            <label className="font-bold text-gray-700">Email</label>
            <input
              type="text"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full border rounded-lg p-2.5 font-semibold mt-1"
            />
          </div>
          <div>
            <label className="font-bold text-gray-700">GSTIN Number</label>
            <input
              type="text"
              name="gstin"
              value={formData.gstin}
              onChange={handleInputChange}
              className="w-full border rounded-lg p-2.5 font-bold uppercase mt-1 text-[#B3391B]"
            />
          </div>
        </div>

        <h3 className="font-bold text-sm text-gray-900 border-b pb-2 pt-2">Invoice & Quotation Terms, Bank & Sequences</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="font-bold text-gray-700">Invoice Number Prefix</label>
            <input
              type="text"
              name="invoice_prefix"
              value={formData.invoice_prefix}
              onChange={handleInputChange}
              className="w-full border rounded-lg p-2.5 font-bold mt-1"
            />
          </div>
          <div>
            <label className="font-bold text-gray-700">Quotation Number Prefix</label>
            <input
              type="text"
              name="quotation_prefix"
              value={formData.quotation_prefix}
              onChange={handleInputChange}
              className="w-full border rounded-lg p-2.5 font-bold mt-1"
            />
          </div>
        </div>

        {/* Separate Terms & Conditions for Invoice and Quotation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="font-bold text-gray-700">Invoice Terms & Conditions</label>
            <textarea
              rows="4"
              name="invoice_terms"
              value={formData.invoice_terms || formData.terms_conditions || ''}
              onChange={handleInputChange}
              className="w-full border rounded-lg p-2.5 font-semibold mt-1"
              placeholder="Terms & Conditions for Retail Invoices..."
            ></textarea>
            <p className="text-[10px] text-gray-500 mt-0.5">Printed at the bottom of Retail Invoices.</p>
          </div>
          <div>
            <label className="font-bold text-gray-700">Quotation Terms & Conditions (Smaller Font)</label>
            <textarea
              rows="4"
              name="quotation_terms"
              value={formData.quotation_terms || ''}
              onChange={handleInputChange}
              className="w-full border rounded-lg p-2.5 font-semibold mt-1"
              placeholder="Terms & Conditions for Official Quotations..."
            ></textarea>
            <p className="text-[10px] text-gray-500 mt-0.5">Printed on Quotations with compact font size to save space.</p>
          </div>
        </div>

        {/* Bank Details & Visibility Toggle */}
        <div className="p-4 bg-amber-50/50 rounded-xl border border-amber-900/10 space-y-3">
          <div className="flex items-center justify-between border-b border-amber-900/10 pb-2">
            <div>
              <h4 className="font-bold text-gray-900 text-xs">Bank Details for Payment</h4>
              <p className="text-[11px] text-gray-500">Configure bank details and choose whether to display them on printed Invoices and Quotations.</p>
            </div>
            <label className="flex items-center space-x-2 cursor-pointer bg-white px-3 py-1.5 rounded-lg border border-amber-200 shadow-sm">
              <input
                type="checkbox"
                name="show_bank_details"
                checked={formData.show_bank_details === '1'}
                onChange={handleInputChange}
                className="w-4 h-4 text-[#C85A32] rounded focus:ring-[#C85A32]"
              />
              <span className="font-bold text-xs text-gray-800">
                {formData.show_bank_details === '1' ? 'Show Bank Details' : 'Hide Bank Details'}
              </span>
            </label>
          </div>

          <div>
            <textarea
              rows="2"
              name="bank_details"
              value={formData.bank_details || ''}
              onChange={handleInputChange}
              className="w-full border rounded-lg p-2.5 font-semibold text-xs bg-white"
              placeholder="e.g. Bank: State Bank of India | A/C: 34567890123 | IFSC: SBIN0001234 | Branch: Manamadurai Main"
            ></textarea>
          </div>
        </div>

        <div className="pt-4 border-t flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center space-x-2 bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white px-7 py-3 rounded-xl font-bold text-sm shadow-md hover:brightness-110 active:scale-95 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving to Database...' : 'Save All Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

