import React, { useState, useEffect } from 'react';
import { Bell, AlertTriangle, PackageX, CreditCard } from 'lucide-react';
import { apiFetch } from '../services/apiClient';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    apiFetch('notifications/list.php').then(res => {
      if (res.success) setNotifications(res.data.notifications || []);
    });
  }, []);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">SYSTEM NOTIFICATIONS & ALERTS</h1>
        <p className="text-xs text-gray-500">Real-time Inventory Low Stock Warnings & Outstanding Balance Alerts</p>
      </div>

      <div className="space-y-3">
        {notifications.map((n, idx) => (
          <div key={idx} className="pottery-card p-4 flex items-start space-x-3 border-l-4 border-l-[#C85A32]">
            <div className="p-2 rounded-xl bg-amber-50 text-[#C85A32] mt-0.5">
              {n.type === 'OUT_OF_STOCK' ? <PackageX className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
            </div>
            <div>
              <h4 className="font-bold text-xs text-gray-900">{n.title}</h4>
              <p className="text-xs text-gray-600 mt-0.5">{n.message}</p>
            </div>
          </div>
        ))}

        {notifications.length === 0 && (
          <div className="pottery-card p-8 text-center text-gray-400 text-xs italic">
            No active system notifications or inventory warnings.
          </div>
        )}
      </div>
    </div>
  );
}
