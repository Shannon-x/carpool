import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Avatar, Dropdown, Badge } from 'antd';
import {
  DashboardOutlined,
  ShoppingOutlined,
  TeamOutlined,
  UserOutlined,
  BellOutlined,
  LogoutOutlined,
  SettingOutlined,
  UsergroupAddOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '@/store/auth';

const { Header, Sider, Content } = Layout;

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  const menuItems = [
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: '仪表盘',
    },
    {
      key: '/dashboard/products',
      icon: <ShoppingOutlined />,
      label: '产品管理',
      visible: isAdmin,
    },
    {
      key: '/dashboard/carpools',
      icon: <TeamOutlined />,
      label: '拼车管理',
    },
    {
      key: '/dashboard/customers',
      icon: <UsergroupAddOutlined />,
      label: '客户管理',
      visible: isAdmin,
    },
    {
      key: '/dashboard/analytics',
      icon: <BarChartOutlined />,
      label: '数据分析',
      visible: isAdmin,
    },
    {
      key: '/dashboard/settings',
      icon: <SettingOutlined />,
      label: '系统设置',
      visible: isAdmin,
    },
  ].filter(item => item.visible !== false);

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人资料',
      onClick: () => navigate('/dashboard/profile'),
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '设置',
      onClick: () => navigate('/dashboard/settings'),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: () => {
        logout();
        navigate('/login');
      },
    },
  ];

  return (
    <Layout className="min-h-screen">
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="dark"
      >
        <div className="h-16 flex items-center justify-center text-white font-bold text-lg">
          {collapsed ? 'CMS' : '拼车合租CMS'}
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
        <Header className="bg-white px-6 flex items-center justify-between shadow">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-semibold">
              {menuItems.find(item => item.key === location.pathname)?.label || ''}
            </h2>
          </div>
          
          <div className="flex items-center space-x-4">
            <Badge count={5}>
              <BellOutlined className="text-xl cursor-pointer" />
            </Badge>
            
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <div className="flex items-center space-x-2 cursor-pointer">
                <Avatar src={user?.avatar} icon={<UserOutlined />} />
                <span>{user?.name}</span>
              </div>
            </Dropdown>
          </div>
        </Header>
        
        <Content className="m-6">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}