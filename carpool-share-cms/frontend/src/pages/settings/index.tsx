import { useState, useEffect } from 'react';
import { Card, Form, Input, Switch, Button, Select, InputNumber, Tabs, Space, message, Divider, Upload, Spin } from 'antd';
import { SaveOutlined, UploadOutlined, MailOutlined, BellOutlined, SafetyOutlined, DatabaseOutlined, GlobalOutlined, LoadingOutlined, LinkOutlined } from '@ant-design/icons';
import type { UploadProps } from 'antd';
import { settingsService } from '@/services/settings';
import type { GeneralSettings, EmailSettings, NotificationSettings, SecuritySettings, DatabaseSettings, DatabaseInfo } from '@/services/settings';

const { TabPane } = Tabs;

export default function Settings() {
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('general');
  const [databaseInfo, setDatabaseInfo] = useState<DatabaseInfo | null>(null);
  
  const [generalForm] = Form.useForm();
  const [emailForm] = Form.useForm();
  const [notificationForm] = Form.useForm();
  const [securityForm] = Form.useForm();
  const [databaseForm] = Form.useForm();

  useEffect(() => {
    loadSettings();
  }, [activeTab]);

  const loadSettings = async () => {
    setInitialLoading(true);
    try {
      switch (activeTab) {
        case 'general':
          const generalData = await settingsService.getGeneralSettings();
          generalForm.setFieldsValue(generalData.data);
          break;
        case 'email':
          const emailData = await settingsService.getEmailSettings();
          emailForm.setFieldsValue(emailData.data);
          break;
        case 'notification':
          const notificationData = await settingsService.getNotificationSettings();
          notificationForm.setFieldsValue(notificationData.data);
          break;
        case 'security':
          const securityData = await settingsService.getSecuritySettings();
          securityForm.setFieldsValue(securityData.data);
          break;
        case 'database':
          const databaseData = await settingsService.getDatabaseSettings();
          databaseForm.setFieldsValue(databaseData.data);
          const dbInfo = await settingsService.getDatabaseInfo();
          setDatabaseInfo(dbInfo.data);
          break;
      }
    } catch (error) {
      // 如果API失败，使用默认值
      setDefaultValues();
    } finally {
      setInitialLoading(false);
    }
  };

  const setDefaultValues = () => {
    switch (activeTab) {
      case 'general':
        generalForm.setFieldsValue({
          siteName: 'CarPool Share CMS',
          siteDescription: '高效的拼车合租管理系统',
          siteUrl: 'https://cms.yun7.de',
          language: 'zh-CN',
          timezone: 'Asia/Shanghai',
          dateFormat: 'YYYY-MM-DD',
          timeFormat: 'HH:mm:ss',
        });
        break;
      case 'email':
        emailForm.setFieldsValue({
          smtpHost: 'smtp.gmail.com',
          smtpPort: 587,
          smtpSecure: true,
          emailFrom: 'noreply@cms.yun7.de',
          emailFromName: 'CarPool Share CMS',
        });
        break;
      case 'notification':
        notificationForm.setFieldsValue({
          enableEmailNotifications: true,
          enableSmsNotifications: false,
          enablePushNotifications: true,
          notifyNewUser: true,
          notifyNewCarpool: true,
          notifyJoinCarpool: true,
          notifyCarpoolFull: true,
          notifyCarpoolCancelled: true,
        });
        break;
      case 'security':
        securityForm.setFieldsValue({
          passwordMinLength: 8,
          passwordRequireUppercase: true,
          passwordRequireLowercase: true,
          passwordRequireNumbers: true,
          passwordRequireSpecial: false,
          sessionTimeout: 30,
          maxLoginAttempts: 5,
          lockoutDuration: 30,
          enableTwoFactor: false,
          enableCaptcha: true,
        });
        break;
      case 'database':
        databaseForm.setFieldsValue({
          dbBackupEnabled: true,
          dbBackupFrequency: 'daily',
          dbBackupRetention: 7,
          dbOptimizeEnabled: true,
          dbOptimizeFrequency: 'weekly',
        });
        setDatabaseInfo({
          type: 'PostgreSQL',
          version: '15',
          size: '128 MB',
          tableCount: 12,
          recordCount: 5432,
          lastBackup: '2024-12-24 10:30:00',
        });
        break;
    }
  };

  // 通用设置
  const handleGeneralSubmit = async (values: GeneralSettings) => {
    setLoading(true);
    try {
      await settingsService.updateGeneralSettings(values);
      message.success('通用设置保存成功');
    } catch (error) {
      message.error('保存失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 邮件设置
  const handleEmailSubmit = async (values: EmailSettings) => {
    setLoading(true);
    try {
      await settingsService.updateEmailSettings(values);
      message.success('邮件设置保存成功');
    } catch (error) {
      message.error('保存失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleTestEmail = async () => {
    const values = emailForm.getFieldsValue();
    if (!values.emailFrom) {
      message.error('请先配置发件人邮箱');
      return;
    }
    
    setLoading(true);
    try {
      await settingsService.testEmail(values.emailFrom);
      message.success('测试邮件已发送，请检查邮箱');
    } catch (error) {
      message.error('发送测试邮件失败');
    } finally {
      setLoading(false);
    }
  };

  // 通知设置
  const handleNotificationSubmit = async (values: NotificationSettings) => {
    setLoading(true);
    try {
      await settingsService.updateNotificationSettings(values);
      message.success('通知设置保存成功');
    } catch (error) {
      message.error('保存失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 安全设置
  const handleSecuritySubmit = async (values: SecuritySettings) => {
    setLoading(true);
    try {
      await settingsService.updateSecuritySettings(values);
      message.success('安全设置保存成功');
    } catch (error) {
      message.error('保存失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 数据库设置
  const handleDatabaseSubmit = async (values: DatabaseSettings) => {
    setLoading(true);
    try {
      await settingsService.updateDatabaseSettings(values);
      message.success('数据库设置保存成功');
    } catch (error) {
      message.error('保存失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleBackupDatabase = async () => {
    setLoading(true);
    try {
      await settingsService.backupDatabase();
      message.success('数据库备份已开始');
      // 重新加载数据库信息
      const dbInfo = await settingsService.getDatabaseInfo();
      setDatabaseInfo(dbInfo.data);
    } catch (error) {
      message.error('备份失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleOptimizeDatabase = async () => {
    setLoading(true);
    try {
      await settingsService.optimizeDatabase();
      message.success('数据库优化已完成');
    } catch (error) {
      message.error('优化失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const uploadProps: UploadProps = {
    beforeUpload: (file) => {
      const isImage = file.type.startsWith('image/');
      if (!isImage) {
        message.error('只能上传图���文件！');
        return false;
      }
      const isLt2M = file.size / 1024 / 1024 < 2;
      if (!isLt2M) {
        message.error('图片大小不能超过 2MB！');
        return false;
      }
      return true;
    },
    showUploadList: false,
  };

  const handleLogoUpload = async (info: any) => {
    if (info.file.status === 'uploading') {
      setLoading(true);
      return;
    }
    
    try {
      const response = await settingsService.uploadLogo(info.file.originFileObj);
      generalForm.setFieldValue('logo', response.data.url);
      message.success('Logo上传成功');
    } catch (error) {
      message.error('Logo上传失败');
    } finally {
      setLoading(false);
    }
  };

  const handleFaviconUpload = async (info: any) => {
    if (info.file.status === 'uploading') {
      setLoading(true);
      return;
    }
    
    try {
      const response = await settingsService.uploadFavicon(info.file.originFileObj);
      generalForm.setFieldValue('favicon', response.data.url);
      message.success('Favicon上传成功');
    } catch (error) {
      message.error('Favicon上传失败');
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="settings-page">
      <Card title="系统设置">
        <Tabs activeKey={activeTab} onChange={setActiveTab}>
          <TabPane tab={<span><GlobalOutlined /> 通用设置</span>} key="general">
            <Form
              form={generalForm}
              layout="vertical"
              onFinish={handleGeneralSubmit}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Form.Item
                  name="siteName"
                  label="网站名称"
                  rules={[{ required: true, message: '请输入网站名称' }]}
                >
                  <Input placeholder="请输入网站名称" />
                </Form.Item>

                <Form.Item
                  name="siteUrl"
                  label="网站URL"
                  rules={[{ required: true, message: '请输入网站URL' }]}
                >
                  <Input placeholder="https://example.com" />
                </Form.Item>

                <Form.Item
                  name="siteDescription"
                  label="网站描述"
                  className="md:col-span-2"
                >
                  <Input.TextArea rows={3} placeholder="请输入网站描述" />
                </Form.Item>

                <Form.Item name="logo" label="网站Logo">
                  <Upload 
                    {...uploadProps} 
                    onChange={handleLogoUpload}
                    maxCount={1}
                  >
                    <Button icon={<UploadOutlined />} loading={loading}>
                      上传Logo
                    </Button>
                  </Upload>
                </Form.Item>

                <Form.Item name="favicon" label="网站图标">
                  <Upload 
                    {...uploadProps} 
                    onChange={handleFaviconUpload}
                    maxCount={1}
                  >
                    <Button icon={<UploadOutlined />} loading={loading}>
                      上传Favicon
                    </Button>
                  </Upload>
                </Form.Item>

                <Form.Item name="language" label="默认语言">
                  <Select>
                    <Select.Option value="zh-CN">简体中文</Select.Option>
                    <Select.Option value="en-US">English</Select.Option>
                  </Select>
                </Form.Item>

                <Form.Item name="timezone" label="时区">
                  <Select>
                    <Select.Option value="Asia/Shanghai">亚洲/上海</Select.Option>
                    <Select.Option value="Asia/Hong_Kong">亚洲/香港</Select.Option>
                    <Select.Option value="UTC">UTC</Select.Option>
                  </Select>
                </Form.Item>

                <Form.Item name="dateFormat" label="日期格式">
                  <Select>
                    <Select.Option value="YYYY-MM-DD">YYYY-MM-DD</Select.Option>
                    <Select.Option value="DD/MM/YYYY">DD/MM/YYYY</Select.Option>
                    <Select.Option value="MM/DD/YYYY">MM/DD/YYYY</Select.Option>
                  </Select>
                </Form.Item>

                <Form.Item name="timeFormat" label="时间格式">
                  <Select>
                    <Select.Option value="HH:mm:ss">24小时制</Select.Option>
                    <Select.Option value="hh:mm:ss A">12小时制</Select.Option>
                  </Select>
                </Form.Item>
              </div>

              <Divider />

              <Form.Item>
                <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />}>
                  保存设置
                </Button>
              </Form.Item>
            </Form>
          </TabPane>

          <TabPane tab={<span><MailOutlined /> 邮件设置</span>} key="email">
            <Form
              form={emailForm}
              layout="vertical"
              onFinish={handleEmailSubmit}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Form.Item
                  name="smtpHost"
                  label="SMTP服务器"
                  rules={[{ required: true, message: '请��入SMTP服务器' }]}
                >
                  <Input placeholder="smtp.gmail.com" />
                </Form.Item>

                <Form.Item
                  name="smtpPort"
                  label="SMTP端��"
                  rules={[{ required: true, message: '请输入SMTP端口' }]}
                >
                  <InputNumber min={1} max={65535} style={{ width: '100%' }} />
                </Form.Item>

                <Form.Item
                  name="smtpUser"
                  label="SMTP用户名"
                  rules={[{ required: true, message: '请输入SMTP用户名' }]}
                >
                  <Input placeholder="your-email@gmail.com" />
                </Form.Item>

                <Form.Item
                  name="smtpPassword"
                  label="SMTP密码"
                  rules={[{ required: true, message: '请输入SMTP密码' }]}
                >
                  <Input.Password placeholder="请输入SMTP密码" />
                </Form.Item>

                <Form.Item
                  name="emailFrom"
                  label="发件人邮箱"
                  rules={[
                    { required: true, message: '请输入发件人邮箱' },
                    { type: 'email', message: '请输入有效的邮箱地址' },
                  ]}
                >
                  <Input placeholder="noreply@example.com" />
                </Form.Item>

                <Form.Item
                  name="emailFromName"
                  label="发件人名称"
                  rules={[{ required: true, message: '请输入发件人名称' }]}
                >
                  <Input placeholder="网站名称" />
                </Form.Item>

                <Form.Item
                  name="smtpSecure"
                  label="使用SSL/TLS"
                  valuePropName="checked"
                >
                  <Switch />
                </Form.Item>

                <Form.Item>
                  <Button type="default" onClick={handleTestEmail} loading={loading}>
                    发送测试邮件
                  </Button>
                </Form.Item>
              </div>

              <Divider />

              <Form.Item>
                <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />}>
                  保存设置
                </Button>
              </Form.Item>
            </Form>
          </TabPane>

          <TabPane tab={<span><BellOutlined /> 通知设置</span>} key="notification">
            <Form
              form={notificationForm}
              layout="vertical"
              onFinish={handleNotificationSubmit}
            >
              <div className="space-y-4">
                <div>
                  <h4 className="text-base font-medium mb-3">通知渠道</h4>
                  <Space direction="vertical" className="w-full">
                    <Form.Item name="enableEmailNotifications" valuePropName="checked">
                      <Switch checkedChildren="开启" unCheckedChildren="关闭" /> 邮件通知
                    </Form.Item>
                    <Form.Item name="enableSmsNotifications" valuePropName="checked">
                      <Switch checkedChildren="开启" unCheckedChildren="关闭" /> 短信通知
                    </Form.Item>
                    <Form.Item name="enablePushNotifications" valuePropName="checked">
                      <Switch checkedChildren="开启" unCheckedChildren="关闭" /> 推送通知
                    </Form.Item>
                  </Space>
                </div>

                <Divider />

                <div>
                  <h4 className="text-base font-medium mb-3">通知场景</h4>
                  <Space direction="vertical" className="w-full">
                    <Form.Item name="notifyNewUser" valuePropName="checked">
                      <Switch checkedChildren="开启" unCheckedChildren="关闭" /> 新用户注册
                    </Form.Item>
                    <Form.Item name="notifyNewCarpool" valuePropName="checked">
                      <Switch checkedChildren="开启" unCheckedChildren="关闭" /> 新拼车创建
                    </Form.Item>
                    <Form.Item name="notifyJoinCarpool" valuePropName="checked">
                      <Switch checkedChildren="开启" unCheckedChildren="关闭" /> 用户加入拼车
                    </Form.Item>
                    <Form.Item name="notifyCarpoolFull" valuePropName="checked">
                      <Switch checkedChildren="开启" unCheckedChildren="关闭" /> 拼车满员
                    </Form.Item>
                    <Form.Item name="notifyCarpoolCancelled" valuePropName="checked">
                      <Switch checkedChildren="开启" unCheckedChildren="关闭" /> 拼车取消
                    </Form.Item>
                  </Space>
                </div>
              </div>

              <Divider />

              <Form.Item>
                <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />}>
                  保存设置
                </Button>
              </Form.Item>
            </Form>
          </TabPane>

          <TabPane tab={<span><SafetyOutlined /> 安全设置</span>} key="security">
            <Form
              form={securityForm}
              layout="vertical"
              onFinish={handleSecuritySubmit}
            >
              <div className="space-y-4">
                <div>
                  <h4 className="text-base font-medium mb-3">密码策略</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Form.Item
                      name="passwordMinLength"
                      label="最小密码长度"
                    >
                      <InputNumber min={6} max={32} style={{ width: '100%' }} />
                    </Form.Item>
                    <div className="space-y-2">
                      <Form.Item name="passwordRequireUppercase" valuePropName="checked">
                        <Switch checkedChildren="是" unCheckedChildren="否" /> 需要大写字母
                      </Form.Item>
                      <Form.Item name="passwordRequireLowercase" valuePropName="checked">
                        <Switch checkedChildren="是" unCheckedChildren="否" /> 需要小写字母
                      </Form.Item>
                      <Form.Item name="passwordRequireNumbers" valuePropName="checked">
                        <Switch checkedChildren="是" unCheckedChildren="否" /> 需要数字
                      </Form.Item>
                      <Form.Item name="passwordRequireSpecial" valuePropName="checked">
                        <Switch checkedChildren="是" unCheckedChildren="否" /> 需要特殊字符
                      </Form.Item>
                    </div>
                  </div>
                </div>

                <Divider />

                <div>
                  <h4 className="text-base font-medium mb-3">登录安全</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Form.Item
                      name="sessionTimeout"
                      label="会话超时时间（分钟）"
                    >
                      <InputNumber min={5} max={1440} style={{ width: '100%' }} />
                    </Form.Item>
                    <Form.Item
                      name="maxLoginAttempts"
                      label="最大登录尝试次数"
                    >
                      <InputNumber min={3} max={10} style={{ width: '100%' }} />
                    </Form.Item>
                    <Form.Item
                      name="lockoutDuration"
                      label="锁定时长（分钟）"
                    >
                      <InputNumber min={5} max={60} style={{ width: '100%' }} />
                    </Form.Item>
                    <div className="space-y-2">
                      <Form.Item name="enableTwoFactor" valuePropName="checked">
                        <Switch checkedChildren="开启" unCheckedChildren="关闭" /> 双因素认证
                      </Form.Item>
                      <Form.Item name="enableCaptcha" valuePropName="checked">
                        <Switch checkedChildren="开启" unCheckedChildren="关闭" /> 验证码
                      </Form.Item>
                    </div>
                  </div>
                </div>
              </div>

              <Divider />

              <Form.Item>
                <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />}>
                  保存设置
                </Button>
              </Form.Item>
            </Form>
          </TabPane>

          <TabPane tab={<span><DatabaseOutlined /> 数据库设置</span>} key="database">
            <Form
              form={databaseForm}
              layout="vertical"
              onFinish={handleDatabaseSubmit}
            >
              <div className="space-y-4">
                <div>
                  <h4 className="text-base font-medium mb-3">数据库备份</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Form.Item name="dbBackupEnabled" valuePropName="checked">
                      <Switch checkedChildren="开启" unCheckedChildren="关闭" /> 自动备份
                    </Form.Item>
                    <Form.Item
                      name="dbBackupFrequency"
                      label="备份频率"
                    >
                      <Select>
                        <Select.Option value="hourly">每小时</Select.Option>
                        <Select.Option value="daily">每天</Select.Option>
                        <Select.Option value="weekly">每周</Select.Option>
                        <Select.Option value="monthly">每月</Select.Option>
                      </Select>
                    </Form.Item>
                    <Form.Item
                      name="dbBackupRetention"
                      label="备份保留天数"
                    >
                      <InputNumber min={1} max={365} style={{ width: '100%' }} />
                    </Form.Item>
                    <Form.Item>
                      <Button 
                        type="default" 
                        onClick={handleBackupDatabase}
                        loading={loading}
                      >
                        立即备份
                      </Button>
                    </Form.Item>
                  </div>
                </div>

                <Divider />

                <div>
                  <h4 className="text-base font-medium mb-3">数据库优化</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Form.Item name="dbOptimizeEnabled" valuePropName="checked">
                      <Switch checkedChildren="开启" unCheckedChildren="关闭" /> 自动优化
                    </Form.Item>
                    <Form.Item
                      name="dbOptimizeFrequency"
                      label="优化频率"
                    >
                      <Select>
                        <Select.Option value="daily">每天</Select.Option>
                        <Select.Option value="weekly">每周</Select.Option>
                        <Select.Option value="monthly">每月</Select.Option>
                      </Select>
                    </Form.Item>
                    <Form.Item>
                      <Button 
                        type="default"
                        onClick={handleOptimizeDatabase}
                        loading={loading}
                      >
                        立即优化
                      </Button>
                    </Form.Item>
                  </div>
                </div>

                <Divider />

                <div>
                  <h4 className="text-base font-medium mb-3">数据库信息</h4>
                  {databaseInfo && (
                    <div className="bg-gray-50 p-4 rounded">
                      <div className="space-y-2 text-sm">
                        <div>数据库类型：{databaseInfo.type} {databaseInfo.version}</div>
                        <div>数据库大小：{databaseInfo.size}</div>
                        <div>表数量：{databaseInfo.tableCount}</div>
                        <div>记录总数：{databaseInfo.recordCount.toLocaleString()}</div>
                        <div>最后备份：{databaseInfo.lastBackup}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <Divider />

              <Form.Item>
                <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />}>
                  保存设置
                </Button>
              </Form.Item>
            </Form>
          </TabPane>

          <TabPane tab={<span><LinkOutlined /> 网站设置</span>} key="site">
            <Form
              layout="vertical"
              onFinish={async (values) => {
                setLoading(true);
                try {
                  await settingsService.updateSiteSettings(values);
                  message.success('网站设置保存成功');
                } catch (error) {
                  message.error('保存失败，请稍后重试');
                } finally {
                  setLoading(false);
                }
              }}
              initialValues={{
                footerLinks: {
                  carpools: {
                    title: '拼车项目',
                    links: [
                      { label: '浏览项目', url: '/dashboard/carpools' },
                      { label: '创建项目', url: '/dashboard/carpools' },
                      { label: '我的拼车', url: '/dashboard/carpools' }
                    ]
                  },
                  contact: {
                    title: '联系方式',
                    telegram: 'https://t.me/yourtelgram',
                    email: 'support@carpoolshare.com'
                  },
                  support: {
                    title: '支持',
                    helpCenter: '/help',
                    faq: '/faq',
                    terms: '/terms'
                  },
                  social: {
                    title: '关注我们',
                    github: 'https://github.com/your-repo/carpool-share-cms'
                  }
                }
              }}
            >
              <div className="space-y-4">
                <Divider orientation="left">联系方式</Divider>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Form.Item
                    name={['footerLinks', 'contact', 'telegram']}
                    label="Telegram"
                  >
                    <Input placeholder="https://t.me/yourtelgram" prefix={<LinkOutlined />} />
                  </Form.Item>
                  
                  <Form.Item
                    name={['footerLinks', 'contact', 'email']}
                    label="邮箱"
                  >
                    <Input placeholder="support@carpoolshare.com" prefix={<MailOutlined />} />
                  </Form.Item>
                </div>

                <Divider orientation="left">支持链接</Divider>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Form.Item
                    name={['footerLinks', 'support', 'helpCenter']}
                    label="帮助中心链接"
                  >
                    <Input placeholder="/help" />
                  </Form.Item>
                  
                  <Form.Item
                    name={['footerLinks', 'support', 'faq']}
                    label="常见问题链接"
                  >
                    <Input placeholder="/faq" />
                  </Form.Item>
                  
                  <Form.Item
                    name={['footerLinks', 'support', 'terms']}
                    label="服务条款链接"
                  >
                    <Input placeholder="/terms" />
                  </Form.Item>
                </div>

                <Divider orientation="left">社交媒体</Divider>
                <Form.Item
                  name={['footerLinks', 'social', 'github']}
                  label="GitHub"
                >
                  <Input placeholder="https://github.com/your-repo/carpool-share-cms" prefix={<LinkOutlined />} />
                </Form.Item>
              </div>

              <Divider />

              <Form.Item>
                <Button type="primary" htmlType="submit" loading={loading} icon={<SaveOutlined />}>
                  保存设置
                </Button>
              </Form.Item>
            </Form>
          </TabPane>
        </Tabs>
      </Card>
    </div>
  );
}