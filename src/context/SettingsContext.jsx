import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiFetch } from '../services/apiClient';

const SettingsContext = createContext(null);

export const defaultSettings = {
  company_name: 'DHANABAKIYA POTTERY',
  tagline: 'Luxury in Clay · Legacy in Every Piece',
  address: 'Manamadurai, Sivagangai, Tamil Nadu - 630606',
  phone: '+91 98765 43210',
  whatsapp: '+91 98765 43210',
  email: 'info@dhanabakiyapottery.com',
  gstin: '33ABCDE1234F1Z5',
  company_logo: '',
  invoice_prefix: 'INV-2026-',
  quotation_prefix: 'QTN-2026-',
  invoice_terms: '1. Goods once sold cannot be refunded without inspection.\n2. Goods broken during customer transit must be reported within 24 hours.\n3. All disputes subject to Sivagangai jurisdiction.',
  quotation_terms: '1. Quotation rates valid for 15 days from issue date.\n2. 50% advance payment required upon order confirmation.\n3. Delivery timeline depends on kiln batch firing schedule.',
  terms_conditions: '1. Goods once sold cannot be refunded without inspection.\n2. Goods broken during customer transit must be reported within 24 hours.\n3. All disputes subject to Sivagangai jurisdiction.',
  show_bank_details: '1',
  bank_details: 'Bank: State Bank of India | A/C: 34567890123 | IFSC: SBIN0001234 | Branch: Manamadurai',
  app_version: '1.0.0',
  build_number: '2026.09.01',
  last_updated: '2026-09-03'
};

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      const res = await apiFetch('settings/get.php');
      if (res.success && res.data?.settings) {
        setSettings(prev => ({
          ...prev,
          ...res.data.settings
        }));
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const updateSettings = async (newSettings) => {
    const merged = { ...settings, ...newSettings };
    const res = await apiFetch('settings/update.php', {
      method: 'POST',
      body: { settings: merged }
    });
    if (res.success) {
      setSettings(merged);
    }
    return res;
  };

  const uploadLogo = async (fileOrBase64) => {
    let res;
    if (typeof fileOrBase64 === 'string') {
      res = await apiFetch('settings/upload_logo.php', {
        method: 'POST',
        body: { company_logo: fileOrBase64 }
      });
    } else if (fileOrBase64 instanceof File) {
      const formData = new FormData();
      formData.append('logo', fileOrBase64);
      
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_API_BASE || '/api';
      
      try {
        const rawRes = await fetch(`${base}/settings/upload_logo.php`, {
          method: 'POST',
          headers: {
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          body: formData
        });
        res = await rawRes.json();
      } catch (err) {
        res = { success: false, message: err.message || 'File upload failed' };
      }
    } else if (fileOrBase64 === null) {
      const formData = new FormData();
      formData.append('action', 'remove');
      const token = localStorage.getItem('token');
      const base = import.meta.env.VITE_API_BASE || '/api';
      try {
        const rawRes = await fetch(`${base}/settings/upload_logo.php`, {
          method: 'POST',
          headers: {
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          body: formData
        });
        res = await rawRes.json();
      } catch (err) {
        res = { success: false, message: err.message || 'Remove logo failed' };
      }
    }

    if (res && res.success) {
      setSettings(prev => ({
        ...prev,
        company_logo: res.data?.company_logo || ''
      }));
    }
    return res;
  };

  return (
    <SettingsContext.Provider value={{
      settings,
      loading,
      refreshSettings: fetchSettings,
      updateSettings,
      uploadLogo
    }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return ctx;
}
