import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Spin, Progress, Table, Tag, Space } from 'antd';
import {
  UserOutlined,
  TeamOutlined,
  RiseOutlined,
  FallOutlined,
  DollarOutlined,
  ShoppingCartOutlined,
} from '@ant-design/icons';
import { Line, Column } from '@ant-design/charts';
import axios from '../../services/axios';
import { useAuthStore } from '@/store/auth';
import './Dashboard.css';

interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalCarpools: number;
  activeCarpools: number;
  monthlyRevenue: number;
  growthRate: number;
}

interface Transaction {
  id: string;
  userName: string;
  carpoolName: string;
  amount: number;
  status: string;
  createdAt: string;
}

const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    activeUsers: 0,
    totalCarpools: 0,
    activeCarpools: 0,
    monthlyRevenue: 0,
    growthRate: 0
  });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [revenueData, setRevenueData] = useState<any>({ daily: [], monthly: [] });
  const [loading, setLoading] = useState(true);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const user = useAuthStore(state => state.user);

  useEffect(() => {
    // 只有在认证且是管理员时才加载数据
    if (isAuthenticated && (user?.role === 'admin' || user?.role === 'super_admin')) {
      loadData();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  const loadData = async () => {
    try {
      const [statsRes, transRes, revenueRes] = await Promise.all([
        axios.get('/statistics/overview'),
        axios.get('/transactions'),
        axios.get('/statistics/revenue')
      ]);
      
      setStats(statsRes.data);
      setTransactions(transRes.data.slice(0, 5));
      setRevenueData(revenueRes.data);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  // 每日收入图表配置
  const dailyRevenueConfig = {
    data: revenueData.daily,
    xField: 'date',
    yField: 'amount',
    smooth: true,
    height: 250,
    color: '#667eea',
    areaStyle: {
      fill: 'l(270) 0:#ffffff 0.5:#667eea 1:#764ba2',
    },
  };

  // 月度收入图表配置
  const monthlyRevenueConfig = {
    data: revenueData.monthly,
    xField: 'month',
    yField: 'amount',
    height: 250,
    color: '#764ba2',
    columnStyle: {
      radius: [8, 8, 0, 0],
    },
  };

  const transactionColumns = [
    {
      title: '用户',
      dataIndex: 'userName',
      key: 'userName',
    },
    {
      title: '拼车项目',
      dataIndex: 'carpoolName',
      key: 'carpoolName',
    },
    {
      title: '金额',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => `¥${amount.toFixed(2)}`,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'completed' ? 'success' : 'processing'}>
          {status === 'completed' ? '已完成' : '处理中'}
        </Tag>
      ),
    },
  ];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <h1 className="page-title">管理控制台</h1>
      
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="总用户数"
              value={stats.totalUsers}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#667eea' }}
            />
            <Progress percent={75} strokeColor="#667eea" showInfo={false} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="活跃拼车"
              value={stats.activeCarpools}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
            <Progress 
              percent={stats.totalCarpools ? (stats.activeCarpools / stats.totalCarpools) * 100 : 0} 
              strokeColor="#52c41a" 
              showInfo={false} 
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="本月收入"
              value={stats.monthlyRevenue}
              prefix={<DollarOutlined />}
              precision={2}
              valueStyle={{ color: '#faad14' }}
            />
            <div className="growth-rate">
              {stats.growthRate > 0 ? (
                <><RiseOutlined style={{ color: '#52c41a' }} /> +{stats.growthRate}%</>
              ) : (
                <><FallOutlined style={{ color: '#f5222d' }} /> {stats.growthRate}%</>
              )}
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="订单总数"
              value={transactions.length * 20}
              prefix={<ShoppingCartOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
            <Progress percent={85} strokeColor="#1890ff" showInfo={false} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card title="每日收入趋势" className="chart-card">
            <Line {...dailyRevenueConfig} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="月度收入对比" className="chart-card">
            <Column {...monthlyRevenueConfig} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col span={24}>
          <Card title="最近交易记录" className="transaction-card">
            <Table
              columns={transactionColumns}
              dataSource={transactions}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminDashboard;