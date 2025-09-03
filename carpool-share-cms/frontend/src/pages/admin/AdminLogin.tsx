import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Card, message, Typography } from 'antd';
import { LockOutlined, SafetyOutlined, MailOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';
import { api } from '@/services/api';
import './AdminLogin.css';

const { Title, Text } = Typography;

const AdminLogin: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const user = useAuthStore(state => state.user);
  
  const from = location.state?.from?.pathname || '/x7K9mN3pQ5sT8vW2';

  // 如果已经是管理员，直接跳转
  useEffect(() => {
    if (isAuthenticated && (user?.role === 'admin' || user?.role === 'super_admin')) {
      console.log('Already authenticated as admin, redirecting...');
      navigate(from, { replace: true });
    } else if (isAuthenticated && user?.role && user.role !== 'admin' && user.role !== 'super_admin') {
      // 如果已登录但不是管理员，显示提示信息，不要自动跳转
      console.log('Already authenticated but not admin, showing login form');
    }
  }, [isAuthenticated, user, navigate, from]);

  const handleAdminLogin = async (values: any) => {
    setLoading(true);
    console.log('Starting admin login with values:', values);
    
    try {
      // 清除旧的认证状态
      useAuthStore.setState({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
      });
      
      // 直接调用API，不经过auth store
      const response = await api.post('/auth/login', {
        email: values.email,
        password: values.password,
        adminAccess: true,
      });
      
      console.log('Raw login response:', response);
      
      const data = response.data || response;
      console.log('Login response data:', data);
      
      // 检查用户角色
      if (!data.user) {
        message.error('登录响应格式错误');
        return;
      }
      
      const userRole = data.user.role;
      console.log('User role:', userRole);
      
      if (userRole === 'admin' || userRole === 'super_admin') {
        // 手动更新认证状态
        const authState = {
          user: data.user,
          accessToken: data.accessToken || data.token,
          refreshToken: data.refreshToken,
          isAuthenticated: true,
        };
        
        console.log('Setting auth state:', authState);
        useAuthStore.setState(authState);
        
        message.success('管理员登录成功');
        
        // 强制等待状态更新
        await new Promise(resolve => setTimeout(resolve, 200));
        
        console.log('Navigating to:', from);
        navigate(from, { replace: true });
      } else {
        message.error(`您没有管理员权限（当前角色：${userRole}）`);
        // 清除认证状态
        useAuthStore.getState().logout();
      }
    } catch (error: any) {
      console.error('Login error full details:', error);
      console.error('Error response:', error.response);
      
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.message || 
                          error.message || 
                          '登录失败，请检查凭据';
                          
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="security-notice">
        <SafetyOutlined />
        <span>安全登录区域 - 需要管理员凭据</span>
      </div>
      
      <Card className="admin-login-card">
        <div className="login-header">
          <LockOutlined className="lock-icon" />
          <Title level={3}>管理员登录</Title>
          <Text type="secondary">请输入您的管理员凭据</Text>
        </div>

        <Form
          name="admin-login"
          onFinish={handleAdminLogin}
          layout="vertical"
          size="large"
          initialValues={{ email: 'admin@cms.yun7.de' }}
        >
          <Form.Item
            label="邮箱"
            name="email"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' }
            ]}
          >
            <Input
              prefix={<MailOutlined />}
              placeholder="admin@cms.yun7.de"
              autoComplete="email"
            />
          </Form.Item>

          <Form.Item
            label="密码"
            name="password"
            rules={[{ required: true, message: '请输入密码' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="请输入密码"
              autoComplete="current-password"
            />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              安全登录
            </Button>
          </Form.Item>
        </Form>

        <div className="security-footer">
          <Text type="secondary">
            此页面仅供管理员使用。所有登录尝试都会被记录。
          </Text>
          <div style={{ marginTop: '1rem', fontSize: '0.875rem' }}>
            <Text type="secondary">演示账号：admin@cms.yun7.de / admin123</Text>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AdminLogin;