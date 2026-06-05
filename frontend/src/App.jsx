import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

// Pages
import Login from './pages/Login';
import Signup from './pages/Signup';
import AdminDashboard from './pages/admin/Dashboard';
import AdminUserList from './pages/admin/UserList';
import AdminStoreList from './pages/admin/StoreList';
import AddUser from './pages/admin/AddUser';
import AddStore from './pages/admin/AddStore';
import UserDetail from './pages/admin/UserDetail';
import UserStoreList from './pages/user/StoreList';
import ChangePassword from './pages/user/ChangePassword';
import OwnerDashboard from './pages/storeOwner/Dashboard';
import OwnerChangePassword from './pages/storeOwner/ChangePassword';

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  const map = { admin: '/admin/dashboard', user: '/stores', store_owner: '/owner/dashboard' };
  return <Navigate to={map[user.role] || '/login'} replace />;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/" element={<RootRedirect />} />

      {/* Admin routes */}
      <Route path="/admin/*" element={
        <ProtectedRoute roles={['admin']}>
          <Layout>
            <Routes>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="users" element={<AdminUserList />} />
              <Route path="users/:id" element={<UserDetail />} />
              <Route path="stores" element={<AdminStoreList />} />
              <Route path="add-user" element={<AddUser />} />
              <Route path="add-store" element={<AddStore />} />
              <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />

      {/* Normal user routes */}
      <Route path="/stores" element={
        <ProtectedRoute roles={['user']}>
          <Layout>
            <UserStoreList />
          </Layout>
        </ProtectedRoute>
      } />
      <Route path="/change-password" element={
        <ProtectedRoute roles={['user']}>
          <Layout>
            <ChangePassword />
          </Layout>
        </ProtectedRoute>
      } />

      {/* Store owner routes */}
      <Route path="/owner/*" element={
        <ProtectedRoute roles={['store_owner']}>
          <Layout>
            <Routes>
              <Route path="dashboard" element={<OwnerDashboard />} />
              <Route path="change-password" element={<OwnerChangePassword />} />
              <Route path="*" element={<Navigate to="/owner/dashboard" replace />} />
            </Routes>
          </Layout>
        </ProtectedRoute>
      } />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
