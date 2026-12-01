import React, { useState, useEffect } from 'react';
import { ShieldAlert, RefreshCw } from 'lucide-react';
import { apiFetch } from '../services/apiClient';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);

  const loadLogs = async () => {
    const res = await apiFetch('audit/list.php');
    if (res.success) setLogs(res.data.logs || []);
  };

  useEffect(() => { loadLogs(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">SYSTEM AUDIT TRAIL LOGS</h1>
          <p className="text-xs text-gray-500">Immutable Log of User Actions, Invoices, Stock Adjustments, and System Events</p>
        </div>
        <button onClick={loadLogs} className="p-2 text-gray-500 hover:text-gray-900"><RefreshCw className="w-4 h-4" /></button>
      </div>

      <div className="pottery-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-100 text-gray-700 uppercase font-bold border-b">
                <th className="p-3">ID</th>
                <th className="p-3">Timestamp</th>
                <th className="p-3">User</th>
                <th className="p-3">Action</th>
                <th className="p-3">Module</th>
                <th className="p-3">Record ID</th>
                <th className="p-3">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {logs.map(l => (
                <tr key={l.id} className="hover:bg-amber-50/40">
                  <td className="p-3 font-bold text-gray-500">#{l.id}</td>
                  <td className="p-3 text-gray-500">{l.created_at}</td>
                  <td className="p-3 font-bold text-gray-900">{l.username}</td>
                  <td className="p-3 font-bold text-[#B3391B]">{l.action}</td>
                  <td className="p-3 font-semibold text-gray-700">{l.module}</td>
                  <td className="p-3 text-gray-600">{l.record_id || '-'}</td>
                  <td className="p-3 text-gray-500 font-mono">{l.ip_address || '127.0.0.1'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
