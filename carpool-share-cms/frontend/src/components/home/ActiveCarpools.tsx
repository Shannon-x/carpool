import { useState, useEffect } from 'react';
import { Card, Button, Progress, Avatar, Tag, Tooltip, message } from 'antd';
import { UserOutlined, ClockCircleOutlined, ThunderboltOutlined, TeamOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from '@/utils/axios';
import './ActiveCarpools.css';

interface Carpool {
  id: string;
  name: string;
  serviceName: string;
  serviceIcon?: string;
  serviceCategory: string;
  planType: string;
  originalPrice: number;
  sharedPrice: number;
  maxMembers: number;
  currentMembers: number;
  billingCycle: 'monthly' | 'yearly' | 'quarterly';
  status: string;
  creator: {
    name: string;
    avatar?: string;
  };
  participants: number;
  savingsPercentage: number;
}

const ActiveCarpools = () => {
  const [carpools, setCarpools] = useState<Carpool[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchActiveCarpools();
  }, []);

  const fetchActiveCarpools = async () => {
    try {
      const response = await axios.get('/carpools/active');
      setCarpools(response.data.data || []);
    } catch (error) {
      // 使用模拟数据
      setCarpools(getMockCarpools());
    } finally {
      setLoading(false);
    }
  };

  const getMockCarpools = () => [
    {
      id: '1',
      name: 'Netflix 高级家庭组',
      serviceName: 'Netflix',
      serviceIcon: '🎬',
      serviceCategory: '流媒体',
      planType: '高级计划',
      originalPrice: 69,
      sharedPrice: 17.25,
      maxMembers: 4,
      currentMembers: 3,
      billingCycle: 'monthly' as const,
      status: 'active',
      creator: { name: '张三' },
      participants: 3,
      savingsPercentage: 75
    },
    {
      id: '2',
      name: 'Spotify 家庭组',
      serviceName: 'Spotify',
      serviceIcon: '🎵',
      serviceCategory: '音乐',
      planType: '家庭计划',
      originalPrice: 33,
      sharedPrice: 5.5,
      maxMembers: 6,
      currentMembers: 4,
      billingCycle: 'monthly' as const,
      status: 'active',
      creator: { name: '王五' },
      participants: 4,
      savingsPercentage: 83
    },
    {
      id: '3',
      name: 'ChatGPT Plus 拼车',
      serviceName: 'ChatGPT Plus',
      serviceIcon: '🤖',
      serviceCategory: 'AI工具',
      planType: '个人计划',
      originalPrice: 20,
      sharedPrice: 10,
      maxMembers: 2,
      currentMembers: 1,
      billingCycle: 'monthly' as const,
      status: 'active',
      creator: { name: '陈十二' },
      participants: 1,
      savingsPercentage: 50
    }
  ];

  const handleJoinCarpool = async (carpoolId: string) => {
    const token = localStorage.getItem('token');
    if (!token) {
      message.info('请先登录或注册账号');
      navigate('/register', { state: { redirectTo: `/carpools/${carpoolId}` } });
      return;
    }

    try {
      await axios.post(`/api/v1/carpools/${carpoolId}/join`);
      message.success('加入成功！');
      fetchActiveCarpools();
    } catch (error) {
      message.error('加入失败，请重试');
    }
  };

  const getBillingCycleText = (cycle: string) => {
    switch (cycle) {
      case 'monthly':
        return '月';
      case 'yearly':
        return '年';
      case 'quarterly':
        return '季';
      default:
        return cycle;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case '流媒体':
        return '#ff4d4f';
      case '音乐':
        return '#52c41a';
      case '办公软件':
        return '#1890ff';
      case '设计软件':
        return '#722ed1';
      case 'AI工具':
        return '#faad14';
      default:
        return '#666';
    }
  };

  return (
    <div className="active-carpools">
      <h2 className="section-title">
        <ThunderboltOutlined /> 热门拼车项目
      </h2>
      
      <div className="carpools-grid">
        {carpools.map((carpool) => (
          <Card
            key={carpool.id}
            className="carpool-card"
            hoverable
            loading={loading}
          >
            <div className="carpool-header">
              <div className="service-info">
                <span className="service-icon">{carpool.serviceIcon}</span>
                <div>
                  <h3>{carpool.name}</h3>
                  <Tag color={getCategoryColor(carpool.serviceCategory)} size="small">
                    {carpool.serviceCategory}
                  </Tag>
                </div>
              </div>
            </div>

            <div className="carpool-content">
              <div className="price-info">
                <div className="shared-price">
                  <span className="currency">¥</span>
                  <span className="amount">{carpool.sharedPrice}</span>
                  <span className="period">/{getBillingCycleText(carpool.billingCycle)}</span>
                </div>
              </div>

              <div className="participants-info">
                <Progress 
                  percent={(carpool.currentMembers / carpool.maxMembers) * 100} 
                  showInfo={false}
                  strokeColor={{
                    '0%': '#108ee9',
                    '100%': '#87d068',
                  }}
                />
                <div className="participants-text">
                  <TeamOutlined /> {carpool.currentMembers}/{carpool.maxMembers} 人
                  {carpool.currentMembers === carpool.maxMembers ? (
                    <Tag color="orange" size="small" className="ml-2">已满</Tag>
                  ) : (
                    <Tag color="green" size="small" className="ml-2">可加入</Tag>
                  )}
                </div>
              </div>
            </div>

            <div className="carpool-footer">
              {carpool.currentMembers < carpool.maxMembers ? (
                <Button 
                  type="primary" 
                  block
                  onClick={() => handleJoinCarpool(carpool.id)}
                >
                  立即加入
                </Button>
              ) : (
                <Button block disabled>
                  已满员
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ActiveCarpools;