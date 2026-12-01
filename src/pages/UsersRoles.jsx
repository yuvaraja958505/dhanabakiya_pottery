import React, { useState, useEffect } from 'react';
import { UserCheck, Plus, Shield } from 'lucide-react';
import { apiFetch } from '../services/apiClient';
import { useNotification } from '../context/NotificationContext';

export default function UsersRoles() {
  const { showToast } = useNotification();
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('CASHIER');

  const loadUsers = async () => {
    const res = await apiFetch('users/list.php');
    if (res.success) setUsers(res.data.users || []);
  };

  useEffect(() => { loadUsers(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await apiFetch('users/create.php', {
      method: 'POST',
      body: { username, password, full_name: fullName, role }
    });

    if (res.success) {
      showToast('User created successfully!', 'success');
      setShowModal(false);
      setUsername('');
      setPassword('');
      setFullName('');
      loadUsers();
    } else {
      showToast(res.message || 'Failed to create user', 'error');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">USERS & ROLE PERMISSIONS</h1>
          <p className="text-xs text-gray-500">Manage User Access Controls (ADMIN, MANAGER, CASHIER, ACCOUNTANT)</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center space-x-2 bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-md">
          <Plus className="w-4 h-4" />
          <span>Add System User</span>
        </button>
      </div>

      <div className="pottery-card overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-gray-100 uppercase font-bold border-b text-gray-700">
              <th className="p-3">ID</th>
              <th className="p-3">Username</th>
              <th className="p-3">Full Name</th>
              <th className="p-3 text-center">Role</th>
              <th className="p-3 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map(u => (
              <tr key={u.id} className="hover:bg-amber-50/40">
                <td className="p-3 font-bold text-gray-500">#{u.id}</td>
                <td className="p-3 font-bold text-[#B3391B]">{u.username}</td>
                <td className="p-3 font-bold text-gray-900">{u.full_name}</td>
                <td className="p-3 text-center">
                  <span className="px-2.5 py-0.5 bg-amber-100 text-amber-900 font-extrabold text-[10px] rounded-full border border-amber-300">
                    {u.role}
                  </span>
                </td>
                <td className="p-3 text-center">
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold text-[10px]">{u.status}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4">
            <h2 className="text-lg font-black text-gray-900">Create System User</h2>
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700">Username *</label>
                <input type="text" required value={username} onChange={e => setUsername(e.target.value)} className="w-full border rounded-lg p-2 font-semibold mt-1" />
              </div>
              <div>
                <label className="font-bold text-gray-700">Full Name *</label>
                <input type="text" required value={fullName} onChange={e => setFullName(e.target.value)} className="w-full border rounded-lg p-2 font-semibold mt-1" />
              </div>
              <div>
                <label className="font-bold text-gray-700">Password *</label>
                <input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="w-full border rounded-lg p-2 font-semibold mt-1" />
              </div>
              <div>
                <label className="font-bold text-gray-700">Role</label>
                <select value={role} onChange={e => setRole(e.target.value)} className="w-full border rounded-lg p-2 font-bold mt-1">
                  <option value="ADMIN">ADMIN (Full System Access)</option>
                  <option value="MANAGER">MANAGER (All Operations Except User Control)</option>
                  <option value="CASHIER">CASHIER (POS Billing & Invoices)</option>
                  <option value="ACCOUNTANT">ACCOUNTANT (Financial Reports & Payments)</option>
                </select>
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-xl font-bold">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-[#C85A32] text-white font-bold rounded-xl shadow-md">Create Account</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
