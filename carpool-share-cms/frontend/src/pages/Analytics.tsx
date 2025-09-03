import React, { useState, useEffect } from 'react';
import { Card, Row, Col, DatePicker, Select, Statistic, Spin, Table, Tag } from 'antd';
import { Line, Column, Pie, Area } from '@ant-design/charts';
import {
  UserOutlined,
  TeamOutlined,
  DollarOutlined,
  RiseOutlined,
  FallOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { api } from '@/services/api';
import dayjs from 'dayjs';
import './Analytics.css';

const { RangePicker } = DatePicker;

interface AnalyticsData {
  userGrowth: Array<{ date: string; users: number; }>;
  carpoolGrowth: Array<{ date: string; carpools: number; }>;
  revenueData: Array<{ date: string; amount: number; }>;
  serviceDistribution: Array<{ service: string; count: number; }>;
  topCarpools: Array<{ name: string; revenue: number; members: number; }>;
  userActivity: Array<{ hour: number; activeUsers: number; }>;
}

const Analytics: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs().subtract(30, 'days'),
    dayjs()
  ]);
  const [timeGranularity, setTimeGranularity] = useState<'day' | 'week' | 'month'>('day');
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({
    userGrowth: [],
    carpoolGrowth: [],
    revenueData: [],
    serviceDistribution: [],
    topCarpools: [],
    userActivity: [],
  });
  const [summary, setSummary] = useState({
    totalUsers: 0,
    newUsers: 0,
    userGrowthRate: 0,
    totalRevenue: 0,
    revenueGrowthRate: 0,
    avgRevenuePerUser: 0,
    totalCarpools: 0,
    activeCarpools: 0,
  });

  useEffect(() => {
    fetchAnalyticsData();
  }, [dateRange, timeGranularity]);

  const fetchAnalyticsData = async () => {
    setLoading(true);
    try {
      // 模拟数据
      const mockData: AnalyticsData = {
        userGrowth: Array.from({ length: 30 }, (_, i) => ({
          date: dayjs().subtract(29 - i, 'days').format('YYYY-MM-DD'),
          users: Math.floor(1000 + Math.random() * 500 + i * 20),
        })),
        carpoolGrowth: Array.from({ length: 30 }, (_, i) => ({
          date: dayjs().subtract(29 - i, 'days').format('YYYY-MM-DD'),
          carpools: Math.floor(200 + Math.random() * 50 + i * 5),
        })),
        revenueData: Array.from({ length: 30 }, (_, i) => ({
          date: dayjs().subtract(29 - i, 'days').format('YYYY-MM-DD'),
          amount: Math.floor(5000 + Math.random() * 2000 + i * 100),
        })),
        serviceDistribution: [
          { service: 'Netflix', count: 45 },
          { service: 'Spotify', count: 38 },
          { service: 'YouTube Premium', count: 32 },
          { service: 'Disney+', count: 28 },
          { service: '其他', count: 25 },
        ],
        topCarpools: [
          { name: 'Netflix家庭高级组', revenue: 12500, members: 125 },
          { name: 'Spotify音乐爱好者', revenue: 8900, members: 89 },
          { name: 'YouTube无广告体验', revenue: 7600, members: 76 },
          { name: 'Disney+动画世界', revenue: 6300, members: 63 },
          { name: 'HBO Max影视汇', revenue: 5400, members: 54 },
        ],
        userActivity: Array.from({ length: 24 }, (_, hour) => ({
          hour,
          activeUsers: Math.floor(50 + Math.random() * 200 * (hour >= 19 && hour <= 22 ? 2 : 1)),
        })),
      };

      setAnalyticsData(mockData);

      setSummary({
        totalUsers: 1523,
        newUsers: 156,
        userGrowthRate: 11.4,
        totalRevenue: 185600,
        revenueGrowthRate: 18.7,
        avgRevenuePerUser: 121.8,
        totalCarpools: 256,
        activeCarpools: 198,
      });
    } catch (error) {
      console.error('Failed to fetch analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  // 用户增长图表配置
  const userGrowthConfig = {
    data: analyticsData.userGrowth,
    xField: 'date',
    yField: 'users',
    smooth: true,
    height: 300,
    color: '#667eea',
    areaStyle: {
      fill: 'l(270) 0:#ffffff 0.5:#667eea 1:#764ba2',
    },
  };

  // 收入趋势图表配置
  const revenueConfig = {
    data: analyticsData.revenueData,
    xField: 'date',
    yField: 'amount',
    smooth: true,
    height: 300,
    color: '#52c41a',
    areaStyle: {
      fill: 'l(270) 0:#ffffff 0.5:#52c41a 1:#389e0d',
    },
  };

  // 服务分布饼图配置
  const serviceDistributionConfig = {
    data: analyticsData.serviceDistribution,
    angleField: 'count',
    colorField: 'service',
    radius: 0.8,
    height: 300,
    label: {
      type: 'spider',
      formatter: (datum: any) => {
        const total = analyticsData.serviceDistribution.reduce((sum, item) => sum + item.count, 0);
        const percentage = ((datum.count / total) * 100).toFixed(1);
        return `${datum.service}\n${percentage}%`;
      },
    },
  };

  // 用户活跃度图表配置
  const userActivityConfig = {
    data: analyticsData.userActivity,
    xField: 'hour',
    yField: 'activeUsers',
    height: 200,
    columnStyle: {
      radius: [8, 8, 0, 0],
    },
    color: '#1890ff',
  };

  const topCarpoolsColumns = [
    {
      title: '排名',
      key: 'rank',
      render: (_: any, __: any, index: number) => (
        <Tag color={index < 3 ? 'gold' : 'default'}>
          {index < 3 && <TrophyOutlined />} {index + 1}
        </Tag>
      ),
    },
    {
      title: '拼车项目',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '总收入',
      dataIndex: 'revenue',
      key: 'revenue',
      render: (revenue: number) => `¥${revenue.toLocaleString()}`,
    },
    {
      title: '成员数',
      dataIndex: 'members',
      key: 'members',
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
    <div className="analytics-page">
      <div className="page-header">
        <h1>数据分析</h1>
        <div className="controls">
          <RangePicker
            value={dateRange}
            onChange={(dates) => dates && setDateRange([dates[0]!, dates[1]!])}
          />
          <Select
            value={timeGranularity}
            onChange={setTimeGranularity}
            style={{ width: 120 }}
          >
            <Select.Option value="day">按天</Select.Option>
            <Select.Option value="week">按周</Select.Option>
            <Select.Option value="month">按月</Select.Option>
          </Select>
        </div>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="summary-card">
            <Statistic
              title="总用户数"
              value={summary.totalUsers}
              prefix={<UserOutlined />}
            />
            <div className="growth-info">
              <span>新增用户: {summary.newUsers}</span>
              <span className={summary.userGrowthRate > 0 ? 'positive' : 'negative'}>
                {summary.userGrowthRate > 0 ? <RiseOutlined /> : <FallOutlined />}
                {Math.abs(summary.userGrowthRate)}%
              </span>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="summary-card">
            <Statistic
              title="总收入"
              value={summary.totalRevenue}
              prefix={<DollarOutlined />}
              precision={2}
            />
            <div className="growth-info">
              <span>人均: ¥{summary.avgRevenuePerUser.toFixed(2)}</span>
              <span className={summary.revenueGrowthRate > 0 ? 'positive' : 'negative'}>
                {summary.revenueGrowthRate > 0 ? <RiseOutlined /> : <FallOutlined />}
                {Math.abs(summary.revenueGrowthRate)}%
              </span>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="summary-card">
            <Statistic
              title="总拼车数"
              value={summary.totalCarpools}
              prefix={<TeamOutlined />}
            />
            <div className="growth-info">
              <span>活跃: {summary.activeCarpools}</span>
              <span style={{ color: '#52c41a' }}>
                {((summary.activeCarpools / summary.totalCarpools) * 100).toFixed(1)}%
              </span>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="summary-card">
            <Statistic
              title="平均满座率"
              value={78.5}
              suffix="%"
              valueStyle={{ color: '#faad14' }}
            />
            <div className="growth-info">
              <span>较上月提升</span>
              <span className="positive">
                <RiseOutlined /> 5.2%
              </span>
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card title="用户增长趋势" className="chart-card">
            <Area {...userGrowthConfig} />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="收入趋势" className="chart-card">
            <Area {...revenueConfig} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={8}>
          <Card title="服务类型分布" className="chart-card">
            <Pie {...serviceDistributionConfig} />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="TOP 5 拼车项目" className="chart-card">
            <Table
              columns={topCarpoolsColumns}
              dataSource={analyticsData.topCarpools}
              rowKey="name"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="用户活跃时段" className="chart-card">
            <Column {...userActivityConfig} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Analytics;