import { useState, useEffect } from 'react';
import { Table, Card, Button, Space, Tag, Modal, Form, Input, Select, InputNumber, message, Popconfirm, Progress, Avatar, Upload } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, UserOutlined, TeamOutlined, CrownOutlined, UploadOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { carpoolsService } from '@/services/carpools';
import './index.css';

interface Participant {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  joinedAt: string;
  status: 'active' | 'pending' | 'expired';
}

interface CarpoolProject {
  id: string;
  name: string;
  serviceName: string; // Netflix, Spotify等
  serviceIcon?: string;
  serviceImage?: string; // 自定义图片URL
  serviceCategory: string; // 流媒体、音乐、软件等
  planType: string; // 家庭版、团队版等
  originalPrice: number; // 原价
  sharedPrice: number; // 分摊价格
  maxMembers: number; // 最大成员数
  currentMembers: number; // 当前成员数
  billingCycle: 'monthly' | 'yearly' | 'quarterly'; // 付费周期
  nextBillingDate: string; // 下次付费日期
  status: 'active' | 'full' | 'pending' | 'expired';
  creator: {
    id: string;
    name: string;
    email: string;
  };
  participants: Participant[];
  description?: string;
  rules?: string[];
  createdAt: string;
  updatedAt: string;
}

const serviceOptions = [
  { value: 'Netflix', label: 'Netflix', icon: '🎬', category: '流媒体' },
  { value: 'Spotify', label: 'Spotify', icon: '🎵', category: '音乐' },
  { value: 'YouTube Premium', label: 'YouTube Premium', icon: '📺', category: '流媒体' },
  { value: 'Disney+', label: 'Disney+', icon: '🏰', category: '流媒体' },
  { value: 'HBO Max', label: 'HBO Max', icon: '🎭', category: '流媒体' },
  { value: 'Apple Music', label: 'Apple Music', icon: '🎸', category: '音乐' },
  { value: 'Microsoft 365', label: 'Microsoft 365', icon: '💼', category: '办公软件' },
  { value: 'Adobe Creative', label: 'Adobe Creative', icon: '🎨', category: '设计软件' },
  { value: 'ChatGPT Plus', label: 'ChatGPT Plus', icon: '🤖', category: 'AI工具' },
  { value: '1Password', label: '1Password', icon: '🔐', category: '工具' },
];

export default function Carpools() {
  const [carpools, setCarpools] = useState<CarpoolProject[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedCarpool, setSelectedCarpool] = useState<CarpoolProject | null>(null);
  const [editingCarpool, setEditingCarpool] = useState<CarpoolProject | null>(null);
  const [form] = Form.useForm();
  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  useEffect(() => {
    fetchCarpools();
  }, []);

  const fetchCarpools = async () => {
    setLoading(true);
    try {
      const response = await carpoolsService.getAll();
      setCarpools(response.data);
    } catch (error) {
      // 使用模拟数据
      setCarpools([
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
          billingCycle: 'monthly',
          nextBillingDate: '2025-01-01',
          status: 'active',
          creator: {
            id: '1',
            name: '张三',
            email: 'zhangsan@example.com',
          },
          participants: [
            { id: '1', userId: '1', userName: '张三', userEmail: 'zhangsan@example.com', joinedAt: '2024-12-01', status: 'active' },
            { id: '2', userId: '2', userName: '李四', userEmail: 'lisi@example.com', joinedAt: '2024-12-05', status: 'active' },
            { id: '3', userId: '3', userName: '王五', userEmail: 'wangwu@example.com', joinedAt: '2024-12-10', status: 'active' },
          ],
          description: 'Netflix高级计划，支持4K画质，可同时4个设备观看',
          rules: ['按月付费，每月1号前支付', '不得私自更改账号密码', '不得分享给组外人员'],
          createdAt: '2024-12-01',
          updatedAt: '2024-12-20',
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
          currentMembers: 6,
          billingCycle: 'monthly',
          nextBillingDate: '2025-01-05',
          status: 'full',
          creator: {
            id: '4',
            name: '赵六',
            email: 'zhaoliu@example.com',
          },
          participants: [
            { id: '1', userId: '4', userName: '赵六', userEmail: 'zhaoliu@example.com', joinedAt: '2024-11-01', status: 'active' },
            { id: '2', userId: '5', userName: '钱七', userEmail: 'qianqi@example.com', joinedAt: '2024-11-02', status: 'active' },
            { id: '3', userId: '6', userName: '孙八', userEmail: 'sunba@example.com', joinedAt: '2024-11-03', status: 'active' },
            { id: '4', userId: '7', userName: '周九', userEmail: 'zhoujiu@example.com', joinedAt: '2024-11-05', status: 'active' },
            { id: '5', userId: '8', userName: '吴十', userEmail: 'wushi@example.com', joinedAt: '2024-11-06', status: 'active' },
            { id: '6', userId: '9', userName: '郑十一', userEmail: 'zhengshiyi@example.com', joinedAt: '2024-11-07', status: 'active' },
          ],
          description: 'Spotify家庭计划，最多6人共享，独立推荐算法',
          rules: ['需要同一地址验证', '按月付费', '不得恶意占用'],
          createdAt: '2024-11-01',
          updatedAt: '2024-12-20',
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
          billingCycle: 'monthly',
          nextBillingDate: '2025-01-15',
          status: 'active',
          creator: {
            id: '10',
            name: '陈十二',
            email: 'chenshier@example.com',
          },
          participants: [
            { id: '1', userId: '10', userName: '陈十二', userEmail: 'chenshier@example.com', joinedAt: '2024-12-15', status: 'active' },
          ],
          description: 'ChatGPT Plus账号共享，无限制使用GPT-4',
          rules: ['轮流使用高峰时段', '不得修改密码', '按月平摊费用'],
          createdAt: '2024-12-15',
          updatedAt: '2024-12-20',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingCarpool(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEdit = (carpool: CarpoolProject) => {
    setEditingCarpool(carpool);
    form.setFieldsValue({
      ...carpool,
      service: carpool.serviceName,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await carpoolsService.delete(id);
      message.success('拼车项目删除成功');
      fetchCarpools();
    } catch (error) {
      message.error('删除失败');
    }
  };

  const handleSubmit = async (values: any) => {
    try {
      const selectedService = serviceOptions.find(s => s.value === values.service);
      const data = {
        ...values,
        serviceName: values.service,
        serviceIcon: selectedService?.icon,
        serviceCategory: selectedService?.category,
        sharedPrice: values.originalPrice / values.maxMembers,
      };
      
      if (editingCarpool) {
        await carpoolsService.update(editingCarpool.id, data);
        message.success('拼车项目更新成功');
      } else {
        await carpoolsService.create(data);
        message.success('拼车项目创建成功');
      }
      setIsModalOpen(false);
      fetchCarpools();
    } catch (error) {
      message.error('操作失败');
    }
  };

  const handleViewDetails = (carpool: CarpoolProject) => {
    setSelectedCarpool(carpool);
    setIsDetailModalOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'green';
      case 'full':
        return 'orange';
      case 'pending':
        return 'blue';
      case 'expired':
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
      case 'pending':
        return '待开始';
      case 'expired':
        return '已过期';
      default:
        return status;
    }
  };

  const getBillingCycleText = (cycle: string) => {
    switch (cycle) {
      case 'monthly':
        return '月付';
      case 'yearly':
        return '年付';
      case 'quarterly':
        return '季付';
      default:
        return cycle;
    }
  };

  const categories = ['all', ...Array.from(new Set(serviceOptions.map(s => s.category)))];

  const filteredCarpools = carpools.filter(carpool => {
    const matchesSearch = carpool.name.toLowerCase().includes(searchText.toLowerCase()) ||
      carpool.serviceName.toLowerCase().includes(searchText.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || carpool.serviceCategory === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const columns: ColumnsType<CarpoolProject> = [
    {
      title: '拼车项目',
      key: 'project',
      render: (_, record) => (
        <div className="flex items-center space-x-3">
          <span className="text-2xl">{record.serviceIcon}</span>
          <div>
            <div className="font-medium">{record.name}</div>
            <div className="text-sm text-gray-500">{record.serviceName} - {record.planType}</div>
          </div>
        </div>
      ),
    },
    {
      title: '费用',
      key: 'price',
      render: (_, record) => (
        <div>
          <div className="text-lg font-medium text-green-600">¥{record.sharedPrice}/{getBillingCycleText(record.billingCycle)}</div>
          <div className="text-sm text-gray-500 line-through">原价: ¥{record.originalPrice}</div>
          <div className="text-sm text-orange-500">节省 {((1 - record.sharedPrice * record.maxMembers / record.originalPrice) * 100).toFixed(0)}%</div>
        </div>
      ),
    },
    {
      title: '成员情况',
      key: 'members',
      render: (_, record) => (
        <div>
          <Progress
            percent={(record.currentMembers / record.maxMembers) * 100}
            steps={record.maxMembers}
            size="small"
            strokeColor={record.status === 'full' ? '#ff4d4f' : '#52c41a'}
          />
          <div className="text-sm mt-1">
            <TeamOutlined /> {record.currentMembers}/{record.maxMembers} 人
          </div>
        </div>
      ),
    },
    {
      title: '下次付费',
      dataIndex: 'nextBillingDate',
      key: 'nextBillingDate',
      render: (date) => new Date(date).toLocaleDateString('zh-CN'),
    },
    {
      title: '发起人',
      key: 'creator',
      render: (_, record) => (
        <Space>
          <Avatar size="small" icon={<UserOutlined />} />
          <span>{record.creator.name}</span>
          <CrownOutlined className="text-yellow-500" />
        </Space>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status)}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="text"
            size="small"
            onClick={() => handleViewDetails(record)}
          >
            详情
          </Button>
          <Button
            type="text"
            icon={<EditOutlined />}
            size="small"
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除这个拼车项目吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="text" danger icon={<DeleteOutlined />} size="small">
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="carpools-page">
      <Card title="拼车项目管理" className="mb-4">
        <div className="flex justify-between items-center mb-4">
          <Space>
            <Input
              placeholder="搜索项目名称或服务"
              prefix={<SearchOutlined />}
              style={{ width: 300 }}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <Select
              value={categoryFilter}
              onChange={setCategoryFilter}
              style={{ width: 120 }}
            >
              <Select.Option value="all">全部类别</Select.Option>
              {categories.slice(1).map(cat => (
                <Select.Option key={cat} value={cat}>{cat}</Select.Option>
              ))}
            </Select>
          </Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            创建拼车项目
          </Button>
        </div>
        <Table
          columns={columns}
          dataSource={filteredCarpools}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showTotal: (total) => `共 ${total} 个拼车项目`,
          }}
        />
      </Card>

      {/* 创建/编辑拼车项目 Modal */}
      <Modal
        title={editingCarpool ? '编辑拼车项目' : '创建拼车项目'}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ 
            billingCycle: 'monthly',
            status: 'active',
            maxMembers: 4,
          }}
        >
          <Form.Item
            name="name"
            label="项目名称"
            rules={[{ required: true, message: '请输入项目名称' }]}
          >
            <Input placeholder="例如：Netflix 高级家庭组" />
          </Form.Item>

          <Form.Item
            name="service"
            label="选择服务"
            rules={[{ required: true, message: '请选择服务' }]}
          >
            <Select placeholder="请选择订阅服务">
              {serviceOptions.map(service => (
                <Select.Option key={service.value} value={service.value}>
                  <Space>
                    <span>{service.icon}</span>
                    <span>{service.label}</span>
                    <Tag size="small">{service.category}</Tag>
                  </Space>
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="serviceImage"
            label="服务图片（可选）"
          >
            <Upload
              name="image"
              listType="picture-card"
              showUploadList={false}
              action="/api/v1/upload/image"
              beforeUpload={(file) => {
                const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
                if (!isJpgOrPng) {
                  message.error('只能上传 JPG/PNG 格式的图片!');
                }
                const isLt2M = file.size / 1024 / 1024 < 2;
                if (!isLt2M) {
                  message.error('图片大小不能超过 2MB!');
                }
                return isJpgOrPng && isLt2M;
              }}
              onChange={(info) => {
                if (info.file.status === 'done') {
                  form.setFieldsValue({ serviceImage: info.file.response.url });
                  message.success('图片上传成功');
                }
              }}
            >
              {form.getFieldValue('serviceImage') ? (
                <img src={form.getFieldValue('serviceImage')} alt="service" style={{ width: '100%' }} />
              ) : (
                <div>
                  <UploadOutlined />
                  <div style={{ marginTop: 8 }}>上传图片</div>
                </div>
              )}
            </Upload>
          </Form.Item>

          <Form.Item
            name="planType"
            label="套餐类型"
            rules={[{ required: true, message: '请输入套餐类型' }]}
          >
            <Input placeholder="例如：高级计划、家庭版、团队版" />
          </Form.Item>

          <Form.Item
            name="originalPrice"
            label="原价（每期）"
            rules={[{ required: true, message: '请输入原价' }]}
          >
            <InputNumber
              min={0}
              formatter={(value) => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => value!.replace(/¥\s?|(,*)/g, '')}
              style={{ width: '100%' }}
              placeholder="请输入每期原价"
            />
          </Form.Item>

          <Form.Item
            name="maxMembers"
            label="最大成员数"
            rules={[{ required: true, message: '请输入最大成员数' }]}
          >
            <InputNumber min={2} max={10} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="billingCycle"
            label="付费周期"
            rules={[{ required: true, message: '请选择付费周期' }]}
          >
            <Select>
              <Select.Option value="monthly">月付</Select.Option>
              <Select.Option value="quarterly">季付</Select.Option>
              <Select.Option value="yearly">年付</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select>
              <Select.Option value="active">进行中</Select.Option>
              <Select.Option value="full">已满员</Select.Option>
              <Select.Option value="pending">待开始</Select.Option>
              <Select.Option value="expired">已过期</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name="description" label="项目描述">
            <Input.TextArea rows={3} placeholder="描述项目特点、套餐内容等" />
          </Form.Item>

          <Form.Item className="mb-0 text-right">
            <Space>
              <Button onClick={() => setIsModalOpen(false)}>取消</Button>
              <Button type="primary" htmlType="submit">
                {editingCarpool ? '更新' : '创建'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* 拼车详情 Modal */}
      <Modal
        title="拼车项目详情"
        open={isDetailModalOpen}
        onCancel={() => setIsDetailModalOpen(false)}
        footer={null}
        width={700}
      >
        {selectedCarpool && (
          <div>
            <div className="mb-4 p-4 bg-gray-50 rounded">
              <div className="flex items-center space-x-4 mb-3">
                <span className="text-4xl">{selectedCarpool.serviceIcon}</span>
                <div>
                  <h3 className="text-xl font-medium">{selectedCarpool.name}</h3>
                  <p className="text-gray-600">{selectedCarpool.serviceName} - {selectedCarpool.planType}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                  <span className="text-gray-500">费用分摊：</span>
                  <span className="ml-2 text-lg font-medium text-green-600">
                    ¥{selectedCarpool.sharedPrice}/{getBillingCycleText(selectedCarpool.billingCycle)}
                  </span>
                  <span className="ml-2 text-sm text-gray-500 line-through">原价 ¥{selectedCarpool.originalPrice}</span>
                </div>
                <div>
                  <span className="text-gray-500">成员情况：</span>
                  <span className="ml-2">{selectedCarpool.currentMembers}/{selectedCarpool.maxMembers} 人</span>
                </div>
                <div>
                  <span className="text-gray-500">下次付费：</span>
                  <span className="ml-2">{new Date(selectedCarpool.nextBillingDate).toLocaleDateString('zh-CN')}</span>
                </div>
                <div>
                  <span className="text-gray-500">状态：</span>
                  <Tag className="ml-2" color={getStatusColor(selectedCarpool.status)}>
                    {getStatusText(selectedCarpool.status)}
                  </Tag>
                </div>
              </div>

              {selectedCarpool.description && (
                <div className="mt-4">
                  <p className="text-gray-600">{selectedCarpool.description}</p>
                </div>
              )}
            </div>

            <div className="mb-4">
              <h4 className="font-medium mb-2">发起人信息</h4>
              <div className="p-3 bg-blue-50 rounded flex items-center space-x-3">
                <Avatar icon={<UserOutlined />} />
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium">{selectedCarpool.creator.name}</span>
                    <CrownOutlined className="text-yellow-500" />
                  </div>
                  <div className="text-sm text-gray-600">{selectedCarpool.creator.email}</div>
                </div>
              </div>
            </div>

            {selectedCarpool.rules && selectedCarpool.rules.length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium mb-2">组内规则</h4>
                <ul className="list-disc list-inside space-y-1">
                  {selectedCarpool.rules.map((rule, index) => (
                    <li key={index} className="text-gray-600">{rule}</li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <h4 className="font-medium mb-2">成员列表 ({selectedCarpool.participants.length})</h4>
              <Table
                dataSource={selectedCarpool.participants}
                rowKey="id"
                pagination={false}
                size="small"
                columns={[
                  {
                    title: '成员',
                    key: 'user',
                    render: (_, record) => (
                      <Space>
                        <Avatar size="small" icon={<UserOutlined />} />
                        <span>{record.userName}</span>
                        {record.userId === selectedCarpool.creator.id && <CrownOutlined className="text-yellow-500" />}
                      </Space>
                    ),
                  },
                  {
                    title: '邮箱',
                    dataIndex: 'userEmail',
                    key: 'userEmail',
                  },
                  {
                    title: '加入时间',
                    dataIndex: 'joinedAt',
                    key: 'joinedAt',
                    render: (date) => new Date(date).toLocaleDateString('zh-CN'),
                  },
                  {
                    title: '状态',
                    dataIndex: 'status',
                    key: 'status',
                    render: (status) => (
                      <Tag color={status === 'active' ? 'green' : 'orange'}>
                        {status === 'active' ? '正常' : '待付费'}
                      </Tag>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}