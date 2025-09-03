import { Row, Col, Card, Statistic, Progress, Table, Tag, Button } from 'antd';
import {
  TeamOutlined,
  ShoppingCartOutlined,
  DollarOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '@/store/auth';

export default function Dashboard() {
  const { user } = useAuthStore();

  const stats = [
    {
      title: '参与的拼车',
      value: 3,
      icon: <TeamOutlined className="text-blue-600" />,
      color: '#1890ff',
    },
    {
      title: '本月支出',
      value: 158,
      prefix: '¥',
      icon: <DollarOutlined className="text-green-600" />,
      color: '#52c41a',
    },
    {
      title: '即将到期',
      value: 1,
      icon: <ClockCircleOutlined className="text-orange-600" />,
      color: '#fa8c16',
    },
    {
      title: '可用产品',
      value: 12,
      icon: <ShoppingCartOutlined className="text-purple-600" />,
      color: '#722ed1',
    },
  ];

  const recentCarpools = [
    {
      key: '1',
      name: 'Netflix 家庭订阅',
      status: 'active',
      nextPayment: '2024-02-15',
      amount: 25,
      progress: 80,
    },
    {
      key: '2',
      name: 'Spotify 家庭订阅',
      status: 'active',
      nextPayment: '2024-02-20',
      amount: 18,
      progress: 70,
    },
    {
      key: '3',
      name: 'iCloud+ 2TB',
      status: 'expiring',
      nextPayment: '2024-01-30',
      amount: 68,
      progress: 95,
    },
  ];

  const columns = [
    {
      title: '拼车名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const color = status === 'active' ? 'green' : 'orange';
        const text = status === 'active' ? '活跃' : '即将到期';
        return <Tag color={color}>{text}</Tag>;
      },
    },
    {
      title: '下次付款',
      dataIndex: 'nextPayment',
      key: 'nextPayment',
    },
    {
      title: '金额',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => `¥${amount}`,
    },
    {
      title: '周期进度',
      dataIndex: 'progress',
      key: 'progress',
      render: (progress: number) => (
        <Progress percent={progress} size="small" />
      ),
    },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">欢迎回来，{user?.name}！</h1>
        <p className="text-gray-600 mt-2">这是您的拼车合租概览</p>
      </div>

      <Row gutter={[16, 16]} className="mb-6">
        {stats.map((stat, index) => (
          <Col xs={24} sm={12} lg={6} key={index}>
            <Card>
              <Statistic
                title={stat.title}
                value={stat.value}
                prefix={stat.prefix}
                valueStyle={{ color: stat.color }}
                suffix={
                  <div className="ml-4 text-3xl opacity-20">
                    {stat.icon}
                  </div>
                }
              />
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card title="我的拼车" className="h-full">
            <Table
              columns={columns}
              dataSource={recentCarpools}
              pagination={false}
            />
          </Card>
        </Col>
        
        <Col xs={24} lg={8}>
          <Card title="快速操作" className="h-full">
            <div className="space-y-4">
              <Button type="primary" block icon={<TeamOutlined />}>
                加入新拼车
              </Button>
              <Button block icon={<ShoppingCartOutlined />}>
                浏览产品
              </Button>
              <Button block icon={<DollarOutlined />}>
                查看账单
              </Button>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}