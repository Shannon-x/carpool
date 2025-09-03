import React, { useEffect } from 'react';
import { Button, Card, Descriptions, Space } from 'antd';
import { useAuthStore } from '@/store/auth';
import { useNavigate } from 'react-router-dom';

const AuthDebug: React.FC = () => {
  const navigate = useNavigate();
  const user = useAuthStore(state => state.user);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const accessToken = useAuthStore(state => state.accessToken);
  
  useEffect(() => {
    console.log('Auth Debug - Current State:', {
      isAuthenticated,
      user,
      accessToken: accessToken ? 'Present' : 'Missing',
    });
  }, [isAuthenticated, user, accessToken]);
  
  const handleLogout = () => {
    useAuthStore.getState().logout();
    navigate('/login');
  };
  
  const handleAdminLogin = () => {
    navigate('/x7K9mN3pQ5sT8vW2/login');
  };
  
  const handleGoToAdmin = () => {
    navigate('/x7K9mN3pQ5sT8vW2');
  };
  
  return (
    <Card title="认证状态调试" style={{ margin: '24px' }}>
      <Descriptions bordered column={1}>
        <Descriptions.Item label="认证状态">
          {isAuthenticated ? '已认证' : '未认证'}
        </Descriptions.Item>
        <Descriptions.Item label="用户ID">
          {user?.id || 'N/A'}
        </Descriptions.Item>
        <Descriptions.Item label="用户邮箱">
          {user?.email || 'N/A'}
        </Descriptions.Item>
        <Descriptions.Item label="用户角色">
          {user?.role || 'N/A'}
        </Descriptions.Item>
        <Descriptions.Item label="访问令牌">
          {accessToken ? '存在' : '缺失'}
        </Descriptions.Item>
      </Descriptions>
      
      <Space style={{ marginTop: '16px' }}>
        <Button type="primary" onClick={handleAdminLogin}>
          管理员登录
        </Button>
        <Button onClick={handleGoToAdmin}>
          访问管理员面板
        </Button>
        <Button danger onClick={handleLogout}>
          退出登录
        </Button>
      </Space>
    </Card>
  );
};

export default AuthDebug;