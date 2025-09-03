import React, { useState } from 'react';
import { Card, Form, Input, Button, Switch, Select, Alert, Divider, Space, Tag, Table } from 'antd';
import {
  SafetyOutlined,
  KeyOutlined,
  LockOutlined,
  GlobalOutlined,
  ClockCircleOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import './Security.css';

interface LoginRecord {
  id: string;
  ipAddress: string;
  location: string;
  browser: string;
  time: string;
  status: 'success' | 'failed';
}

const Security: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [ipWhitelistEnabled, setIpWhitelistEnabled] = useState(false);
  
  const loginRecords: LoginRecord[] = [
    {
      id: '1',
      ipAddress: '192.168.1.100',
      location: '上海市',
      browser: 'Chrome 120.0',
      time: '2024-01-25 14:30:00',
      status: 'success',
    },
    {
      id: '2',
      ipAddress: '10.0.0.50',
      location: '北京市',
      browser: 'Firefox 121.0',
      time: '2024-01-25 10:15:00',
      status: 'failed',
    },
  ];

  const handlePasswordChange = (values: any) => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      // 实际实现时调用API
    }, 1000);
  };

  const columns = [
    {
      title: 'IP地址',
      dataIndex: 'ipAddress',
      key: 'ipAddress',
    },
    {
      title: '位置',
      dataIndex: 'location',
      key: 'location',
    },
    {
      title: '浏览器',
      dataIndex: 'browser',
      key: 'browser',
    },
    {
      title: '时间',
      dataIndex: 'time',
      key: 'time',
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'success' ? 'success' : 'error'}>
          {status === 'success' ? '成功' : '失败'}
        </Tag>
      ),
    },
  ];

  return (
    <div className="security-page">
      <h1 className="page-title">
        <SafetyOutlined /> 安全设置
      </h1>

      <Alert
        message="安全提示"
        description="定期更改密码并启用双因素认证可以有效保护您的账户安全。"
        type="info"
        showIcon
        className="security-alert"
      />

      <Card title="修改密码" className="security-card">
        <Form
          layout="vertical"
          onFinish={handlePasswordChange}
          style={{ maxWidth: 400 }}
        >
          <Form.Item
            label="当前密码"
            name="currentPassword"
            rules={[{ required: true, message: '请输入当前密码' }]}
          >
            <Input.Password prefix={<LockOutlined />} />
          </Form.Item>
          
          <Form.Item
            label="新密码"
            name="newPassword"
            rules={[
              { required: true, message: '请输入新密码' },
              { min: 8, message: '密码至少8个字符' },
            ]}
          >
            <Input.Password prefix={<KeyOutlined />} />
          </Form.Item>
          
          <Form.Item
            label="确认新密码"
            name="confirmPassword"
            dependencies={['newPassword']}
            rules={[
              { required: true, message: '请确认新密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('两次输入的密码不一致'));
                },
              }),
            ]}
          >
            <Input.Password prefix={<KeyOutlined />} />
          </Form.Item>
          
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading}>
              更新密码
            </Button>
          </Form.Item>
        </Form>
      </Card>

      <Card title="双因素认证" className="security-card">
        <div className="two-factor-section">
          <div className="two-factor-info">
            <h4>增强账户安全性</h4>
            <p>启用双因素认证后，登录时需要输入手机验证码</p>
          </div>
          <Switch
            checked={twoFactorEnabled}
            onChange={setTwoFactorEnabled}
            checkedChildren="已启用"
            unCheckedChildren="已禁用"
          />
        </div>
      </Card>

      <Card title="IP白名单" className="security-card">
        <div className="ip-whitelist-section">
          <div className="whitelist-header">
            <div>
              <h4>限制访问IP</h4>
              <p>只允许白名单中的IP地址访问管理后台</p>
            </div>
            <Switch
              checked={ipWhitelistEnabled}
              onChange={setIpWhitelistEnabled}
              checkedChildren="已启用"
              unCheckedChildren="已禁用"
            />
          </div>
          
          {ipWhitelistEnabled && (
            <Form layout="inline" style={{ marginTop: 16 }}>
              <Form.Item>
                <Input placeholder="输入IP地址" prefix={<GlobalOutlined />} />
              </Form.Item>
              <Form.Item>
                <Button type="primary">添加</Button>
              </Form.Item>
            </Form>
          )}
        </div>
      </Card>

      <Card title="登录记录" className="security-card">
        <Table
          columns={columns}
          dataSource={loginRecords}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Card>

      <Card title="其他安全设置" className="security-card">
        <Space direction="vertical" style={{ width: '100%' }}>
          <div className="security-item">
            <span>会话超时时间</span>
            <Select defaultValue="30" style={{ width: 120 }}>
              <Select.Option value="15">15分钟</Select.Option>
              <Select.Option value="30">30分钟</Select.Option>
              <Select.Option value="60">1小时</Select.Option>
              <Select.Option value="120">2小时</Select.Option>
            </Select>
          </div>
          
          <div className="security-item">
            <span>密码过期策略</span>
            <Select defaultValue="90" style={{ width: 120 }}>
              <Select.Option value="30">30天</Select.Option>
              <Select.Option value="60">60天</Select.Option>
              <Select.Option value="90">90天</Select.Option>
              <Select.Option value="never">永不过期</Select.Option>
            </Select>
          </div>
          
          <div className="security-item">
            <span>登录失败锁定</span>
            <Select defaultValue="5" style={{ width: 180 }}>
              <Select.Option value="3">3次失败后锁定</Select.Option>
              <Select.Option value="5">5次失败后锁定</Select.Option>
              <Select.Option value="10">10次失败后锁定</Select.Option>
              <Select.Option value="never">不锁定</Select.Option>
            </Select>
          </div>
        </Space>
      </Card>
    </div>
  );
};

export default Security;