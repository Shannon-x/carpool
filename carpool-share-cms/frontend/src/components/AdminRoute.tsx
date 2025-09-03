import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';
import { Spin } from 'antd';

interface AdminRouteProps {
  children: React.ReactNode;
}

const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
  const user = useAuthStore(state => state.user);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const location = useLocation();
  const [isChecking, setIsChecking] = useState(true);
  
  useEffect(() => {
    console.log('AdminRoute check:', { 
      isAuthenticated, 
      userRole: user?.role, 
      path: location.pathname,
      isChecking 
    });
    
    // 给认证状态一些时间来从存储中恢复
    const timer = setTimeout(() => {
      setIsChecking(false);
    }, 100);
    
    return () => clearTimeout(timer);
  }, [isAuthenticated, user, location, isChecking]);
  
  // 如果还在检查认证状态，显示加载
  if (isChecking) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Spin size="large" />
      </div>
    );
  }
  
  // 如果当前路径已经是登录页，不要重定向
  if (location.pathname === '/x7K9mN3pQ5sT8vW2/login') {
    return <>{children}</>;
  }
  
  if (!isAuthenticated) {
    console.log('Not authenticated, redirecting to admin login');
    return <Navigate to="/x7K9mN3pQ5sT8vW2/login" state={{ from: location }} replace />;
  }
  
  if (user?.role !== 'admin' && user?.role !== 'super_admin') {
    console.log('Not admin, redirecting to dashboard');
    return <Navigate to="/dashboard" replace />;
  }
  
  console.log('Admin authenticated, rendering children');
  return <>{children}</>;
};

export default AdminRoute;