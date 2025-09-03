import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Statistic, Table, Tag, Button, Space, Avatar, Progress, Empty } from 'antd';
import {
  TeamOutlined,
  DollarOutlined,
  CalendarOutlined,
  CrownOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '@/store/auth';
import { api } from '@/services/api';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

interface MyCarpoolItem {
  id: string;
  carpoolName: string;
  serviceName: string;
  serviceIcon?: string;
  role: 'creator' | 'member';
  joinedAt: string;
  nextBillingDate: string;
  monthlyFee: number;
  status: 'active' | 'pending' | 'expired';
  members: number;
  maxMembers: number;
}

interface PaymentRecord {
  id: string;
  carpoolName: string;
  amount: number;
  date: string;
  status: 'paid' | 'pending' | 'failed';
  method: string;
}

const MemberDashboard: React.FC = () => {
  const user = useAuthStore(state => state.user);
  const navigate = useNavigate();
  const [myCarpools, setMyCarpools] = useState<MyCarpoolItem[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [stats, setStats] = useState({
    activeCarpools: 0,
    monthlySavings: 0,
    totalSaved: 0,
    creditScore: 0,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 模拟获取数据
      setMyCarpools([
        {
          id: '1',
          carpoolName: 'Netflix家庭组',
          serviceName: 'Netflix',
          serviceIcon: '🎬',
          role: 'member',
          joinedAt: '2024-01-15',
          nextBillingDate: '2024-02-15',
          monthlyFee: 25,
          status: 'active',
          members: 4,
          maxMembers: 5,
        },
        {
          id: '2',
          carpoolName: 'Spotify音乐小组',
          serviceName: 'Spotify',
          serviceIcon: '🎵',
          role: 'creator',
          joinedAt: '2024-01-10',
          nextBillingDate: '2024-02-10',
          monthlyFee: 15,
          status: 'active',
          members: 6,
          maxMembers: 6,
        },
      ]);

      setPayments([
        {
          id: '1',
          carpoolName: 'Netflix家庭组',
          amount: 25,
          date: '2024-01-15',
          status: 'paid',
          method: '支付宝',
        },
        {
          id: '2',
          carpoolName: 'Spotify音乐小组',
          amount: 15,
          date: '2024-01-10',
          status: 'paid',
          method: '微信支付',
        },
      ]);

      setStats({
        activeCarpools: 2,
        monthlySavings: 85,
        totalSaved: 510,
        creditScore: user?.creditScore || 95,
      });
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const carpoolColumns = [
    {
      title: '拼车项目',
      dataIndex: 'carpoolName',
      key: 'carpoolName',
      render: (name: string, record: MyCarpoolItem) => (
        <Space>
          <span style={{ fontSize: '24px' }}>{record.serviceIcon}</span>
          <div>
            <div style={{ fontWeight: 500 }}>{name}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>{record.serviceName}</div>
          </div>
        </Space>
      ),
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => (
        <Tag color={role === 'creator' ? 'gold' : 'blue'} icon={role === 'creator' ? <CrownOutlined /> : null}>
          {role === 'creator' ? '发起人' : '成员'}
        </Tag>
      ),
    },
    {
      title: '成员',
      key: 'members',
      render: (_: any, record: MyCarpoolItem) => (
        <Progress 
          percent={(record.members / record.maxMembers) * 100} 
          showInfo={false}
          strokeColor="#667eea"
          style={{ width: 80 }}
        />
      ),
    },
    {
      title: '月费',
      dataIndex: 'monthlyFee',
      key: 'monthlyFee',
      render: (fee: number) => `¥${fee}`,
    },
    {
      title: '下次付款',
      dataIndex: 'nextBillingDate',
      key: 'nextBillingDate',
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusMap = {
          active: { color: 'success', text: '活跃', icon: <CheckCircleOutlined /> },
          pending: { color: 'processing', text: '待支付', icon: <ClockCircleOutlined /> },
          expired: { color: 'error', text: '已过期' },
        };
        const config = statusMap[status as keyof typeof statusMap];
        return <Tag color={config.color} icon={config.icon}>{config.text}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: MyCarpoolItem) => (
        <Space>
          <Button type="link" onClick={() => navigate(`/dashboard/carpools/${record.id}`)}>
            查看详情
          </Button>
          {record.status === 'pending' && (
            <Button type="link" style={{ color: '#52c41a' }}>
              立即支付
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const paymentColumns = [
    {
      title: '拼车项目',
      dataIndex: 'carpoolName',
      key: 'carpoolName',
    },
    {
      title: '金额',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => `¥${amount}`,
    },
    {
      title: '支付时间',
      dataIndex: 'date',
      key: 'date',
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
    {
      title: '支付方式',
      dataIndex: 'method',
      key: 'method',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusMap = {
          paid: { color: 'success', text: '已支付' },
          pending: { color: 'processing', text: '待支付' },
          failed: { color: 'error', text: '支付失败' },
        };
        const config = statusMap[status as keyof typeof statusMap];
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
  ];

  return (
    <div className="member-dashboard">
      <div className="welcome-section">
        <h1>欢迎回来，{user?.name}</h1>
        <p>管理您的拼车项目，查看节省情况</p>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="参与拼车"
              value={stats.activeCarpools}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#667eea' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="本月节省"
              value={stats.monthlySavings}
              prefix={<DollarOutlined />}
              suffix="元"
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="累计节省"
              value={stats.totalSaved}
              prefix={<DollarOutlined />}
              suffix="元"
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card">
            <Statistic
              title="信用分"
              value={stats.creditScore}
              valueStyle={{ color: '#1890ff' }}
            />
            <Progress percent={stats.creditScore} showInfo={false} strokeColor="#1890ff" />
          </Card>
        </Col>
      </Row>

      <Card 
        title="我的拼车项目" 
        className="carpool-card"
        extra={
          <Button type="primary" onClick={() => navigate('/dashboard/carpools')}>
            浏览更多项目
          </Button>
        }
        style={{ marginTop: 16 }}
      >
        {myCarpools.length > 0 ? (
          <Table
            columns={carpoolColumns}
            dataSource={myCarpools}
            rowKey="id"
            loading={loading}
            pagination={false}
          />
        ) : (
          <Empty description="您还没有参与任何拼车项目" />
        )}
      </Card>

      <Card 
        title="支付记录" 
        className="payment-card"
        style={{ marginTop: 16 }}
      >
        <Table
          columns={paymentColumns}
          dataSource={payments}
          rowKey="id"
          loading={loading}
          pagination={false}
          size="small"
        />
      </Card>
    </div>
  );
};

export default MemberDashboard;