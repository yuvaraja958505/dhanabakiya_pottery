import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingBag, FileText, Receipt, Users, Truck, Package, FolderTree,
  Sliders, ShoppingCart, Warehouse, ArrowRightLeft, RotateCcw, AlertTriangle, Settings2,
  ReceiptIndianRupee, CreditCard, BarChart3, Bell, UserCheck, Settings, ShieldAlert,
  Menu, X, LogOut
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { apiFetch } from '../../services/apiClient';

const menuItems = [
  { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/pos', label: 'POS Billing', icon: ShoppingBag, badge: 'HOT' },
  { path: '/admin/quotations', label: 'Quotations', icon: FileText },
  { path: '/admin/invoices', label: 'Invoices', icon: Receipt },
  { path: '/admin/customers', label: 'Customers', icon: Users },
  { path: '/admin/suppliers', label: 'Suppliers', icon: Truck },
  { path: '/admin/products', label: 'Products', icon: Package },
  { path: '/admin/categories', label: 'Categories', icon: FolderTree },
  { path: '/admin/variants', label: 'Sizes / Variants', icon: Sliders },
  { path: '/admin/purchases', label: 'Purchases', icon: ShoppingCart },
  { path: '/admin/stock', label: 'Stock Management', icon: Warehouse },
  { path: '/admin/stock-transfer', label: 'Stock Transfer', icon: ArrowRightLeft },
  { path: '/admin/returns', label: 'Sales Returns', icon: RotateCcw },
  { path: '/admin/damage', label: 'Damage / Broken', icon: AlertTriangle },
  { path: '/admin/adjustments', label: 'Stock Adjustment', icon: Settings2 },
  { path: '/admin/expenses', label: 'Expenses', icon: ReceiptIndianRupee },
  { path: '/admin/payments', label: 'Payments Ledger', icon: CreditCard },
  { path: '/admin/reports', label: 'Reports & P&L', icon: BarChart3 },
  { path: '/admin/notifications', label: 'Notifications', icon: Bell },
  { path: '/admin/users', label: 'Users & Roles', icon: UserCheck },
  { path: '/admin/settings', label: 'System Settings', icon: Settings },
  { path: '/admin/audit-logs', label: 'Audit Logs', icon: ShieldAlert },
];

export default function MainLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { settings } = useSettings();

  useEffect(() => {
    apiFetch('notifications/list.php').then(res => {
      if (res.success && res.data?.notifications) {
        setUnreadAlerts(res.data.notifications.length);
      }
    }).catch(() => {});
  }, []);

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#FDF8F5] flex text-[#2C221E]">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Fixed Full Height Left Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-72 flex-shrink-0 bg-[#2C221E] text-amber-50 flex flex-col border-r border-amber-900/40 transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Fixed Brand Header */}
        <div className="flex-shrink-0 p-5 border-b border-amber-900/40 flex items-center justify-between bg-[#2C221E]">
          <div className="flex items-center space-x-3 overflow-hidden">
            {settings.company_logo ? (
              <img
                src={settings.company_logo}
                alt={settings.company_name || 'Logo'}
                className="w-10 h-10 object-contain rounded-xl bg-white/90 p-1 shadow-md border border-amber-400/30 flex-shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#C85A32] to-[#B3391B] flex items-center justify-center shadow-lg shadow-amber-900/30 text-amber-100 font-bold text-xl border border-amber-400/20 flex-shrink-0">
                🏺
              </div>
            )}
            <div className="overflow-hidden">
              <h1 className="font-bold text-base leading-tight tracking-wide text-amber-100 uppercase truncate">
                {settings.company_name || 'DHANABAKIYA'}
              </h1>
              <p className="text-[10px] text-amber-400/80 font-medium tracking-wider truncate">
                {settings.tagline || 'LUXURY IN CLAY'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-amber-400/60 hover:text-amber-100 p-1 flex-shrink-0"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Scrollable Navigation Menu */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1 scrollbar-thin scrollbar-thumb-amber-900/60 scrollbar-track-transparent">
          {menuItems.map(item => {
            const Icon = item.icon;
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  active
                    ? 'bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white shadow-md shadow-amber-950/40 border border-amber-400/30'
                    : 'text-amber-200/70 hover:bg-amber-900/30 hover:text-amber-100'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${active ? 'text-amber-200' : 'text-amber-400/60'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-400 text-amber-950 rounded-full">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Fixed User Footer */}
        <div className="flex-shrink-0 p-4 border-t border-amber-900/40 bg-black/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-[#C85A32]/30 border border-[#C85A32] flex items-center justify-center font-bold text-amber-300 text-sm">
                {user?.full_name?.charAt(0) || 'A'}
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-semibold text-amber-100 truncate">{user?.full_name || 'Admin User'}</p>
                <p className="text-[10px] text-amber-400/60 uppercase tracking-wider">{user?.role || 'ADMIN'}</p>
              </div>
            </div>
            <button
              onClick={logout}
              title="Logout"
              className="p-2 text-amber-400/60 hover:text-rose-400 hover:bg-amber-900/40 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Right Content Section */}
      <div className="flex-1 flex flex-col h-screen min-w-0 overflow-hidden">
        {/* Sticky Top Header */}
        <header className="h-16 flex-shrink-0 bg-white border-b border-[#EFE6DF] px-4 lg:px-8 flex items-center justify-between sticky top-0 z-30 shadow-xs">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-gray-600 hover:bg-gray-100"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Quick Action: POS Button */}
            <button
              onClick={() => navigate('/admin/pos')}
              className="hidden sm:flex items-center space-x-2 bg-gradient-to-r from-[#C85A32] to-[#B3391B] text-white px-4 py-2 rounded-xl text-sm font-semibold shadow-sm hover:shadow-md transition-all active:scale-95"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Fast POS Billing</span>
            </button>
          </div>

          <div className="flex items-center space-x-3">
            {/* Location Badge */}
            <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 bg-[#FDF2EE] border border-[#F6D7CC] rounded-xl text-xs font-semibold text-[#B3391B]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Manamadurai Main Showroom</span>
            </div>

            {/* Notification Bell */}
            <button
              onClick={() => navigate('/admin/notifications')}
              className="relative p-2 text-gray-600 hover:text-[#C85A32] hover:bg-[#FDF2EE] rounded-xl transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadAlerts > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white font-bold text-[10px] rounded-full flex items-center justify-center">
                  {unreadAlerts > 9 ? '9+' : unreadAlerts}
                </span>
              )}
            </button>

            {/* Version Badge */}
            <div className="text-[11px] font-bold text-amber-900 bg-amber-100 border border-amber-300 px-2.5 py-1 rounded-lg">
              v1.0.0
            </div>
          </div>
        </header>

        {/* Independently Scrollable Page Body */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
