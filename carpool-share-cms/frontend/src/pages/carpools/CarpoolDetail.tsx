import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Space, Tag, Descriptions, Avatar, List, message, Modal, Spin } from 'antd';
import { UserOutlined, EnvironmentOutlined, CalendarOutlined, DollarOutlined, CarOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { carpoolsService } from '@/services/carpools';
import { useAuthStore } from '@/store/auth';
import dayjs from 'dayjs';

interface Participant {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  joinedAt: string;
}

interface CarpoolDetailData {
  id: string;
  title: string;
  description?: string;
  startLocation: string;
  endLocation: string;
  departureTime: string;
  maxParticipants: number;
  currentParticipants: number;
  pricePerPerson: number;
  status: 'active' | 'full' | 'completed' | 'cancelled';
  organizer: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    phone?: string;
  };
  participants: Participant[];
  rules?: string[];
  createdAt: string;
  updatedAt: string;
}

export default function CarpoolDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [carpool, setCarpool] = useState<CarpoolDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    fetchCarpoolDetail();
  }, [id]);

  const fetchCarpoolDetail = async () => {
    if (!id) return;
    
    setLoading(true);
    try {
      const response = await carpoolsService.getById(id);
      setCarpool(response.data);
    } catch (error) {
      // Use mock data if API fails
      setCarpool({
        id: id,
        title: '上海市区 → 张江高科',
        description: '每日通勤拼车，欢迎加入！路线经过人民广场、世纪大道、张江地铁站。',
        startLocation: '人民广场',
        endLocation: '张江高科技园区',
        departureTime: '2024-12-25 08:00:00',
        maxParticipants: 4,
        currentParticipants: 3,
        pricePerPerson: 15,
        status: 'active',
        organizer: {
          id: '1',
          name: '张三',
          email: 'zhangsan@example.com',
          phone: '138****1234',
          avatar: undefined,
        },
        participants: [
          { id: '2', name: '李四', email: 'lisi@example.com', joinedAt: '2024-12-20 10:00:00' },
          { id: '3', name: '王五', email: 'wangwu@example.com', joinedAt: '2024-12-20 11:00:00' },
          { id: '4', name: '赵六', email: 'zhaoliu@example.com', joinedAt: '2024-12-20 12:00:00' },
        ],
        rules: [
          '请准时到达集合地点',
          '车内禁止吸烟',
          '保持车内整洁',
          '互相尊重，友好相处',
        ],
        createdAt: '2024-12-19',
        updatedAt: '2024-12-20',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!carpool || !id) return;
    
    setJoining(true);
    try {
      await carpoolsService.join(id);
      message.success('加入拼车成功！');
      fetchCarpoolDetail();
    } catch (error) {
      message.error('加入失败，请稍后重试');
    } finally {
      setJoining(false);
    }
  };

  const handleLeave = async () => {
    if (!carpool || !id) return;
    
    Modal.confirm({
      title: '确认退出拼车？',
      content: '退出后可能无法重新加入，确定要退出吗？',
      okText: '确定退出',
      cancelText: '取消',
      onOk: async () => {
        setLeaving(true);
        try {
          await carpoolsService.leave(id);
          message.success('已退出拼车');
          fetchCarpoolDetail();
        } catch (error) {
          message.error('退出失败，请稍后重试');
        } finally {
          setLeaving(false);
        }
      },
    });
  };

  const isOrganizer = user?.id === carpool?.organizer.id;
  const isParticipant = carpool?.participants.some(p => p.id === user?.id);
  const isFull = carpool?.currentParticipants === carpool?.maxParticipants;
  const canJoin = !isOrganizer && !isParticipant && !isFull && carpool?.status === 'active';
  const canLeave = !isOrganizer && isParticipant && carpool?.status === 'active';

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'green';
      case 'full':
        return 'orange';
      case 'completed':
        return 'blue';
      case 'cancelled':
        return 'red';
      default:
        return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return '进行中';
      case 'full':
        return '已满员';
      case 'completed':
        return '已完成';
      case 'cancelled':
        return '已取消';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spin size="large" />
      </div>
    );
  }

  if (!carpool) {
    return (
      <div className="text-center py-8">
        <p>拼车信息不存在</p>
        <Button type="primary" onClick={() => navigate('/dashboard/carpools')}>
          返回列表
        </Button>
      </div>
    );
  }

  return (
    <div className="carpool-detail-page">
      <div className="mb-4">
        <Button 
          icon={<ArrowLeftOutlined />} 
          onClick={() => navigate('/dashboard/carpools')}
        >
          返回列表
        </Button>
      </div>

      <Card 
        title={
          <div className="flex justify-between items-center">
            <span>{carpool.title}</span>
            <Tag color={getStatusColor(carpool.status)}>
              {getStatusText(carpool.status)}
            </Tag>
          </div>
        }
        extra={
          <Space>
            {canJoin && (
              <Button type="primary" loading={joining} onClick={handleJoin}>
                加入拼车
              </Button>
            )}
            {canLeave && (
              <Button danger loading={leaving} onClick={handleLeave}>
                退出拼车
              </Button>
            )}
            {isOrganizer && (
              <Button onClick={() => navigate(`/dashboard/carpools/${id}/edit`)}>
                编辑信息
              </Button>
            )}
          </Space>
        }
      >
        <Descriptions bordered column={{ xs: 1, sm: 2, md: 2 }}>
          <Descriptions.Item label={<><EnvironmentOutlined /> 起点</>}>
            {carpool.startLocation}
          </Descriptions.Item>
          <Descriptions.Item label={<><EnvironmentOutlined /> 终点</>}>
            {carpool.endLocation}
          </Descriptions.Item>
          <Descriptions.Item label={<><CalendarOutlined /> 出发时间</>}>
            {dayjs(carpool.departureTime).format('YYYY-MM-DD HH:mm')}
          </Descriptions.Item>
          <Descriptions.Item label={<><DollarOutlined /> 每人费用</>}>
            ¥{carpool.pricePerPerson}
          </Descriptions.Item>
          <Descriptions.Item label={<><UserOutlined /> 参与人数</>}>
            {carpool.currentParticipants} / {carpool.maxParticipants} 人
          </Descriptions.Item>
          <Descriptions.Item label={<><CarOutlined /> 拼车状态</>}>
            <Tag color={getStatusColor(carpool.status)}>
              {getStatusText(carpool.status)}
            </Tag>
          </Descriptions.Item>
          {carpool.description && (
            <Descriptions.Item label="详细说明" span={2}>
              {carpool.description}
            </Descriptions.Item>
          )}
        </Descriptions>

        {carpool.rules && carpool.rules.length > 0 && (
          <div className="mt-6">
            <h3 className="text-lg font-medium mb-3">拼车规则</h3>
            <List
              size="small"
              dataSource={carpool.rules}
              renderItem={(rule) => (
                <List.Item>
                  <span className="text-gray-600">• {rule}</span>
                </List.Item>
              )}
            />
          </div>
        )}

        <div className="mt-6">
          <h3 className="text-lg font-medium mb-3">发起人信息</h3>
          <Card size="small">
            <div className="flex items-center space-x-4">
              <Avatar size={48} icon={<UserOutlined />} src={carpool.organizer.avatar} />
              <div>
                <div className="font-medium">{carpool.organizer.name}</div>
                <div className="text-sm text-gray-500">{carpool.organizer.email}</div>
                {carpool.organizer.phone && (
                  <div className="text-sm text-gray-500">电话：{carpool.organizer.phone}</div>
                )}
              </div>
            </div>
          </Card>
        </div>

        <div className="mt-6">
          <h3 className="text-lg font-medium mb-3">
            参与者列表 ({carpool.currentParticipants}/{carpool.maxParticipants})
          </h3>
          <List
            grid={{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4 }}
            dataSource={carpool.participants}
            renderItem={(participant) => (
              <List.Item>
                <Card size="small">
                  <div className="flex items-center space-x-3">
                    <Avatar icon={<UserOutlined />} src={participant.avatar} />
                    <div>
                      <div className="font-medium">{participant.name}</div>
                      <div className="text-xs text-gray-500">
                        加入时间：{dayjs(participant.joinedAt).format('MM-DD HH:mm')}
                      </div>
                    </div>
                  </div>
                </Card>
              </List.Item>
            )}
          />
        </div>
      </Card>
    </div>
  );
}