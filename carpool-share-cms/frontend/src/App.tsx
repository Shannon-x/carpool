import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/auth';
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Products from './pages/products';
import Carpools from './pages/carpools';
import CarpoolDetail from './pages/carpools/CarpoolDetail';
import Customers from './pages/customers';
import Profile from './pages/Profile';
import Settings from './pages/settings';
import NotFound from './pages/NotFound';
import AdminDashboard from './pages/admin/Dashboard';
import QueueMonitor from './pages/admin/QueueMonitor';
import SystemConfig from './pages/admin/SystemConfig';
import MemberDashboard from './pages/member/Dashboard';
import Analytics from './pages/Analytics';
import AdminLogin from './pages/admin/AdminLogin';
import Security from './pages/admin/Security';
import AdminRoute from './components/AdminRoute';
import AuthDebug from './pages/AuthDebug';

function App() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/auth-debug" element={<AuthDebug />} />
        
        {/* Protected routes */}
        <Route
          path="/dashboard"
          element={isAuthenticated ? <MainLayout /> : <Navigate to="/login" />}
        >
          <Route index element={isAdmin ? <AdminDashboard /> : <MemberDashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="carpools" element={<Carpools />} />
          <Route path="carpools/:id" element={<CarpoolDetail />} />
          <Route path="customers" element={<Customers />} />
          <Route path="profile" element={<Profile />} />
          <Route path="settings" element={<Settings />} />
          <Route path="analytics" element={<Analytics />} />
        </Route>

        {/* Admin login route - must be outside AdminRoute */}
        <Route path="/x7K9mN3pQ5sT8vW2/login" element={<AdminLogin />} />

        {/* Admin routes with secret path */}
        <Route
          path="/x7K9mN3pQ5sT8vW2"
          element={<AdminRoute><AdminLayout /></AdminRoute>}
        >
          <Route index element={<AdminDashboard />} />
          <Route path="queue" element={<QueueMonitor />} />
          <Route path="system" element={<SystemConfig />} />
          <Route path="customers" element={<Customers />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="security" element={<Security />} />
        </Route>

        {/* Legacy admin routes - redirect to secret path */}
        <Route
          path="/admin/*"
          element={<Navigate to="/x7K9mN3pQ5sT8vW2" replace />}
        />
        
        {/* Legacy auth routes - redirect to new routes */}
        <Route path="/auth/login" element={<Navigate to="/login" replace />} />
        <Route path="/auth/register" element={<Navigate to="/register" replace />} />
        <Route path="/auth/*" element={<Navigate to="/login" replace />} />
        
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;