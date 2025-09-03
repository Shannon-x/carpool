import { useState, useEffect } from 'react';
import { Table, Card, Button, Space, Tag, Input, Select, Modal, Form, message, Avatar, Tooltip } from 'antd';
import { UserOutlined, SearchOutlined, EditOutlined, DeleteOutlined, CheckCircleOutlined, CloseCircleOutlined, CrownOutlined } from '@ant-design/icons';
import { api } from '@/services/api';
import './index.css';

interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: 'super_admin' | 'admin' | 'organizer' | 'member';
  avatar?: string;
  creditScore: number;
  realNameVerified: boolean;
  createdAt: string;
  status?: 'active' | 'inactive' | 'banned';
}

export default function CustomerManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form] = Form.useForm();
  
  useEffect(() => {
    fetchUsers();
  }, []);
  
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/users');
      setUsers(response.data.items || []);
    } catch (error) {
      message.error('获取用户列表失败');
    } finally {
      setLoading(false);
    }
  };
  
  const handleEdit = (user: User) => {
    setEditingUser(user);
    form.setFieldsValue(user);
    setIsModalOpen(true);
  };
  
  const handleDelete = async (userId: string) => {
    try {
      await api.delete(`/users/${userId}`);
      message.success('删除成功');
      fetchUsers();
    } catch (error) {
      message.error('删除失败');
    }
  };
  
  const handleSubmit = async (values: any) => {
    try {
      if (editingUser) {
        await api.put(`/users/${editingUser.id}`, values);
        message.success('更新成功');
      } else {
        await api.post('/users', values);
        message.success('创建成功');
      }
      setIsModalOpen(false);
      form.resetFields();
      fetchUsers();
    } catch (error) {
      message.error('操作失败');
    }
  };
  
  const getRoleTag = (role: string) => {
    const roleMap = {
      super_admin: { color: 'red', text: '超级管理员', icon: <CrownOutlined /> },
      admin: { color: 'orange', text: '管理员' },
      organizer: { color: 'blue', text: '发起人' },
      member: { color: 'green', text: '普通用户' }
    };
    
    const roleInfo = roleMap[role as keyof typeof roleMap] || { color: 'default', text: role };
    
    return (
      <Tag color={roleInfo.color}>
        {roleInfo.icon} {roleInfo.text}
      </Tag>
    );
  };
  
  const getCreditScoreColor = (score: number) => {
    if (score >= 90) return '#52c41a';
    if (score >= 70) return '#faad14';
    return '#f5222d';
  };
  
  const filteredUsers = users.filter(user => {
    const matchesSearch = !searchText || 
      user.name.toLowerCase().includes(searchText.toLowerCase()) ||
      user.email.toLowerCase().includes(searchText.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });
  
  const columns = [
    {
      title: '用户信息',
      dataIndex: 'name',
      key: 'userInfo',
      render: (_: any, record: User) => (
        <Space>
          <Avatar src={record.avatar} icon={<UserOutlined />} />
          <div>
            <div style={{ fontWeight: 500 }}>{record.name}</div>
            <div style={{ fontSize: '12px', color: '#666' }}>{record.email}</div>
          </div>
        </Space>
      ),
    },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => getRoleTag(role),
    },
    {
      title: '信用分',
      dataIndex: 'creditScore',
      key: 'creditScore',
      render: (score: number) => (
        <span style={{ color: getCreditScoreColor(score), fontWeight: 600 }}>
          {score}
        </span>
      ),
    },
    {
      title: '实名认证',
      dataIndex: 'realNameVerified',
      key: 'realNameVerified',
      render: (verified: boolean) => (
        verified ? 
        <Tag color="success" icon={<CheckCircleOutlined />}>已认证</Tag> :
        <Tag color="default" icon={<CloseCircleOutlined />}>未认证</Tag>
      ),
    },
    {
      title: '注册时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string = 'active') => {
        const statusMap = {
          active: { color: 'success', text: '正常' },
          inactive: { color: 'default', text: '未激活' },
          banned: { color: 'error', text: '已封禁' }
        };
        const statusInfo = statusMap[status as keyof typeof statusMap] || statusMap.active;
        return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: User) => (
        <Space size="middle">
          <Tooltip title="编辑">
            <Button 
              type="link" 
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
            />
          </Tooltip>
          <Tooltip title="删除">
            <Button 
              type="link" 
              danger
              icon={<DeleteOutlined />}
              onClick={() => {
                Modal.confirm({
                  title: '确认删除',
                  content: `确定要删除用户 ${record.name} 吗？`,
                  onOk: () => handleDelete(record.id),
                });
              }}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];
  
  return (
    <div className="customer-management-page">
      <Card title="客户管理">
        <div className="table-toolbar">
          <Space>
            <Input
              placeholder="搜索用户名或邮箱"
              prefix={<SearchOutlined />}
              style={{ width: 300 }}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <Select
              value={roleFilter}
              onChange={setRoleFilter}
              style={{ width: 150 }}
            >
              <Select.Option value="all">全部角色</Select.Option>
              <Select.Option value="super_admin">超级管理员</Select.Option>
              <Select.Option value="admin">管理员</Select.Option>
              <Select.Option value="organizer">发起人</Select.Option>
              <Select.Option value="member">普通用户</Select.Option>
            </Select>
          </Space>
          <Button type="primary" onClick={() => {
            setEditingUser(null);
            form.resetFields();
            setIsModalOpen(true);
          }}>
            添加用户
          </Button>
        </div>
        
        <Table
          columns={columns}
          dataSource={filteredUsers}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showTotal: (total) => `共 ${total} 个用户`,
          }}
        />
      </Card>
      
      <Modal
        title={editingUser ? '编辑用户' : '添加用户'}
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false);
          form.resetFields();
        }}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="name"
            label="用户名"
            rules={[{ required: true, message: '请输入用户名' }]}
          >
            <Input placeholder="请输入用户名" />
          </Form.Item>
          
          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { required: true, message: '请输入邮箱' },
              { type: 'email', message: '请输入有效的邮箱地址' }
            ]}
          >
            <Input placeholder="请输入邮箱" />
          </Form.Item>
          
          <Form.Item
            name="phone"
            label="手机号"
          >
            <Input placeholder="请输入手机号" />
          </Form.Item>
          
          <Form.Item
            name="role"
            label="角色"
            rules={[{ required: true, message: '请选择角色' }]}
          >
            <Select>
              <Select.Option value="member">普通用户</Select.Option>
              <Select.Option value="organizer">发起人</Select.Option>
              <Select.Option value="admin">管理员</Select.Option>
              <Select.Option value="super_admin">超级管理员</Select.Option>
            </Select>
          </Form.Item>
          
          <Form.Item
            name="status"
            label="状态"
            initialValue="active"
          >
            <Select>
              <Select.Option value="active">正常</Select.Option>
              <Select.Option value="inactive">未激活</Select.Option>
              <Select.Option value="banned">已封禁</Select.Option>
            </Select>
          </Form.Item>
          
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {editingUser ? '更新' : '创建'}
              </Button>
              <Button onClick={() => {
                setIsModalOpen(false);
                form.resetFields();
              }}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}