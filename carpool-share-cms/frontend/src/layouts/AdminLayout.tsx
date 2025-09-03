import React, { useEffect, useState } from 'react';
import { Layout, Menu, theme, Badge, Dropdown, Avatar, message } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  DashboardOutlined,
  TeamOutlined,
  ShoppingOutlined,
  CarOutlined,
  SettingOutlined,
  BarChartOutlined,
  SafetyOutlined,
  LogoutOutlined,
  UserOutlined,
  LockOutlined,
  BellOutlined,
  MonitorOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '@/store/auth';
import './AdminLayout.css';

const { Header, Sider, Content } = Layout;

const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);
  const {
    token: { colorBgContainer },
  } = theme.useToken();
  
  // 安全检查
  useEffect(() => {
    const checkAdminAccess = () => {
      if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
        message.error('无权访问管理员页面');
        navigate('/login');
      }
    };
    checkAdminAccess();
  }, [user, navigate]);

  const menuItems = [
    {
      key: '/x7K9mN3pQ5sT8vW2',
      icon: <DashboardOutlined />,
      label: '控制台总览',
    },
    {
      key: '/x7K9mN3pQ5sT8vW2/customers',
      icon: <TeamOutlined />,
      label: '客户管理',
    },
    {
      key: '/dashboard/carpools',
      icon: <CarOutlined />,
      label: '拼车管理',
    },
    {
      key: '/dashboard/products',
      icon: <ShoppingOutlined />,
      label: '产品管理',
    },
    {
      key: '/x7K9mN3pQ5sT8vW2/analytics',
      icon: <BarChartOutlined />,
      label: '数据分析',
    },
    {
      key: '/x7K9mN3pQ5sT8vW2/queue',
      icon: <MonitorOutlined />,
      label: '队列监控',
    },
    {
      key: '/x7K9mN3pQ5sT8vW2/system',
      icon: <SettingOutlined />,
      label: '系统配置',
    },
  ];
  
  const userMenuItems = [
    {
      key: 'security',
      icon: <SafetyOutlined />,
      label: '安全设置',
      onClick: () => navigate('/x7K9mN3pQ5sT8vW2/security'),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      danger: true,
      onClick: () => {
        logout();
        navigate('/login');
      },
    },
  ];

  return (
    <Layout className="admin-layout">
      <Sider 
        theme="dark" 
        width={240}
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        className="admin-sider"
      >
        <div className="admin-logo">
          <SafetyOutlined className="logo-icon" />
          {!collapsed && <span className="logo-text">管理控制台</span>}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header className="admin-header" style={{ background: colorBgContainer }}>
          <div className="header-content">
            <div className="security-badge">
              <LockOutlined />
              <span>安全管理区域</span>
            </div>
            <div className="header-actions">
              <Badge count={5} className="notification-badge">
                <BellOutlined className="header-icon" />
              </Badge>
              <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
                <div className="user-info">
                  <Avatar icon={<UserOutlined />} src={user?.avatar} />
                  <span className="user-name">{user?.name}</span>
                  <span className="user-role">{user?.role === 'super_admin' ? '超级管理员' : '管理员'}</span>
                </div>
              </Dropdown>
            </div>
          </div>
        </Header>
        <Content className="admin-content">
          <div className="content-wrapper">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;