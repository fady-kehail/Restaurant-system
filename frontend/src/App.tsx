import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

// Layout & Security
import { Layout } from './components/Layout/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';

// Pages
import { Login } from './pages/Login';
import { AdminDashboard } from './pages/Admin/Dashboard';
import { MenuManagement } from './pages/Admin/MenuManagement';
import { TableManagement } from './pages/Admin/TableManagement';
import { UserManagement } from './pages/Admin/UserManagement';
import { WaiterDashboard } from './pages/Waiter/Dashboard';
import { KitchenDashboard } from './pages/Kitchen/Dashboard';

const RootRedirect = () => {
  const { user, isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  
  if (user?.role === 'ADMIN') return <Navigate to="/admin" replace />;
  if (user?.role === 'WAITER') return <Navigate to="/waiter" replace />;
  if (user?.role === 'KITCHEN') return <Navigate to="/kitchen" replace />;
  
  return <Navigate to="/login" replace />;
};

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<RootRedirect />} />

      {/* Admin Routes */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route element={<Layout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/menu" element={<MenuManagement />} />
          <Route path="/admin/tables" element={<TableManagement />} />
          <Route path="/admin/users" element={<UserManagement />} />
        </Route>
      </Route>

      {/* Waiter Routes */}
      <Route element={<ProtectedRoute allowedRoles={['WAITER', 'ADMIN']} />}>
        <Route element={<Layout />}>
          <Route path="/waiter" element={<WaiterDashboard />} />
          {/* We can re-use TableManagement or WaiterDashboard for active tables, linking directly to /waiter is enough for the POS */}
          <Route path="/waiter/tables" element={<Navigate to="/waiter" replace />} />
        </Route>
      </Route>

      {/* Kitchen Routes */}
      <Route element={<ProtectedRoute allowedRoles={['KITCHEN', 'ADMIN']} />}>
        <Route element={<Layout />}>
          <Route path="/kitchen" element={<KitchenDashboard />} />
        </Route>
      </Route>

      {/* Catch All */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
