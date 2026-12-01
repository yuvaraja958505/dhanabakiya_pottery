import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { SettingsProvider } from './context/SettingsContext';
import MainLayout from './components/layout/MainLayout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import PosBilling from './pages/PosBilling';
import Quotations from './pages/Quotations';
import Invoices from './pages/Invoices';
import Customers from './pages/Customers';
import Suppliers from './pages/Suppliers';
import Products from './pages/Products';
import Categories from './pages/Categories';
import Variants from './pages/Variants';
import Purchases from './pages/Purchases';
import StockManagement from './pages/StockManagement';
import StockTransfer from './pages/StockTransfer';
import SalesReturns from './pages/SalesReturns';
import DamageManagement from './pages/DamageManagement';
import StockAdjustments from './pages/StockAdjustments';
import Expenses from './pages/Expenses';
import Payments from './pages/Payments';
import Reports from './pages/Reports';
import Notifications from './pages/Notifications';
import UsersRoles from './pages/UsersRoles';
import Settings from './pages/Settings';
import AuditLogs from './pages/AuditLogs';

function ProtectedRoute({ children }) {
  const { user, authChecked } = useAuth();

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#FDF8F5] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#C85A32]"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function LoginRoute() {
  const { user, authChecked } = useAuth();

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#FDF8F5] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#C85A32]"></div>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <Login />;
}

export default function App() {
  return (
    <BrowserRouter>
      <NotificationProvider>
        <AuthProvider>
          <SettingsProvider>
            <Routes>
              <Route path="/login" element={<LoginRoute />} />

              {/* Protected Admin Routes */}
              <Route path="/admin/*" element={
                <ProtectedRoute>
                  <MainLayout>
                    <Routes>
                      <Route path="dashboard" element={<Dashboard />} />
                      <Route path="pos" element={<PosBilling />} />
                      <Route path="quotations" element={<Quotations />} />
                      <Route path="invoices" element={<Invoices />} />
                      <Route path="customers" element={<Customers />} />
                      <Route path="suppliers" element={<Suppliers />} />
                      <Route path="products" element={<Products />} />
                      <Route path="categories" element={<Categories />} />
                      <Route path="variants" element={<Variants />} />
                      <Route path="purchases" element={<Purchases />} />
                      <Route path="stock" element={<StockManagement />} />
                      <Route path="stock-transfer" element={<StockTransfer />} />
                      <Route path="returns" element={<SalesReturns />} />
                      <Route path="damage" element={<DamageManagement />} />
                      <Route path="adjustments" element={<StockAdjustments />} />
                      <Route path="expenses" element={<Expenses />} />
                      <Route path="payments" element={<Payments />} />
                      <Route path="reports" element={<Reports />} />
                      <Route path="notifications" element={<Notifications />} />
                      <Route path="users" element={<UsersRoles />} />
                      <Route path="settings" element={<Settings />} />
                      <Route path="audit-logs" element={<AuditLogs />} />
                      <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                    </Routes>
                  </MainLayout>
                </ProtectedRoute>
              } />

              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </SettingsProvider>
        </AuthProvider>
      </NotificationProvider>
    </BrowserRouter>
  );
}

