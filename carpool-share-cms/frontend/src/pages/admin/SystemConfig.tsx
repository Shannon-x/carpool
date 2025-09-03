import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Card, message, Tabs, Space, Alert, Divider } from 'antd';
import { MailOutlined, RobotOutlined, DollarOutlined } from '@ant-design/icons';
import axios from '../../services/axios';

const { TabPane } = Tabs;

const SystemConfig: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [testingSmtp, setTestingSmtp] = useState(false);
  const [testingTelegram, setTestingTelegram] = useState(false);
  const [smtpForm] = Form.useForm();
  const [telegramForm] = Form.useForm();
  const [stripeForm] = Form.useForm();

  // 加载配置
  useEffect(() => {
    loadConfigs();
  }, []);

  const loadConfigs = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('/api/v1/system/configs');
      if (data.success) {
        smtpForm.setFieldsValue(data.data.smtp);
        telegramForm.setFieldsValue(data.data.telegram);
        stripeForm.setFieldsValue(data.data.stripe);
      }
    } catch (error) {
      message.error('加载配置失败');
    } finally {
      setLoading(false);
    }
  };

  // 测试SMTP
  const handleTestSmtp = async () => {
    try {
      const values = await smtpForm.validateFields();
      if (!values.testEmail) {
        message.error('请输入测试邮箱地址');
        return;
      }

      setTestingSmtp(true);
      const { data } = await axios.post('/api/v1/system/test-smtp', {
        ...values,
        secure: values.port === '465',
      });

      if (data.success) {
        message.success('测试邮件发送成功，请检查邮箱');
      } else {
        message.error(data.message);
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || '测试失败');
    } finally {
      setTestingSmtp(false);
    }
  };

  // 测试Telegram
  const handleTestTelegram = async () => {
    try {
      const values = await telegramForm.validateFields();
      if (!values.testChatId) {
        message.error('请输入测试 Chat ID');
        return;
      }

      setTestingTelegram(true);
      const { data } = await axios.post('/api/v1/system/test-telegram', {
        botToken: values.botToken,
        chatId: values.testChatId,
      });

      if (data.success) {
        message.success('测试消息发送成功，请检查Telegram');
      } else {
        message.error(data.message);
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || '测试失败');
    } finally {
      setTestingTelegram(false);
    }
  };

  // 保存配置
  const handleSaveConfig = async (type: string, form: any) => {
    try {
      const values = await form.validateFields();
      const { data } = await axios.post('/api/v1/system/save-config', {
        type,
        config: values,
      });

      if (data.success) {
        message.success(data.message);
        if (data.note) {
          message.info(data.note, 5);
        }
      }
    } catch (error) {
      message.error('保存配置失败');
    }
  };

  return (
    <div>
      <h1>系统配置</h1>
      
      <Alert
        message="配置说明"
        description="修改配置后需要重启服务才能生效。敏感信息（如密码、密钥）在保存后将被加密存储。"
        type="info"
        showIcon
        style={{ marginBottom: 24 }}
      />

      <Tabs defaultActiveKey="smtp">
        <TabPane 
          tab={
            <span>
              <MailOutlined />
              邮件服务 (SMTP)
            </span>
          } 
          key="smtp"
        >
          <Card>
            <Form
              form={smtpForm}
              layout="vertical"
              initialValues={{
                port: '587',
                secure: false,
              }}
            >
              <Form.Item
                label="SMTP 服务器"
                name="host"
                rules={[{ required: true, message: '请输入SMTP服务器地址' }]}
              >
                <Input placeholder="smtp.gmail.com" />
              </Form.Item>

              <Form.Item
                label="端口"
                name="port"
                rules={[{ required: true, message: '请输入端口号' }]}
              >
                <Input placeholder="587" />
              </Form.Item>

              <Form.Item
                label="用户名"
                name="user"
                rules={[{ required: true, message: '请输入用户名' }]}
              >
                <Input placeholder="your-email@gmail.com" />
              </Form.Item>

              <Form.Item
                label="密码"
                name="password"
                rules={[{ required: true, message: '请输入密码' }]}
              >
                <Input.Password placeholder="应用专用密码" />
              </Form.Item>

              <Divider>测试配置</Divider>

              <Form.Item
                label="测试邮箱"
                name="testEmail"
                extra="输入一个邮箱地址来测试SMTP配置"
              >
                <Input placeholder="test@example.com" />
              </Form.Item>

              <Space>
                <Button 
                  type="primary" 
                  onClick={() => handleSaveConfig('smtp', smtpForm)}
                >
                  保存配置
                </Button>
                <Button 
                  onClick={handleTestSmtp}
                  loading={testingSmtp}
                >
                  发送测试邮件
                </Button>
              </Space>
            </Form>
          </Card>
        </TabPane>

        <TabPane 
          tab={
            <span>
              <RobotOutlined />
              Telegram Bot
            </span>
          } 
          key="telegram"
        >
          <Card>
            <Form
              form={telegramForm}
              layout="vertical"
            >
              <Form.Item
                label="Bot Token"
                name="botToken"
                rules={[{ required: true, message: '请输入Bot Token' }]}
                extra="从 @BotFather 获取的 Bot Token"
              >
                <Input.Password placeholder="123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11" />
              </Form.Item>

              <Form.Item
                label="Webhook URL"
                name="webhookUrl"
                extra="用于接收Telegram消息的Webhook地址"
              >
                <Input placeholder="https://cms.yun7.de/api/v1/webhook/telegram" />
              </Form.Item>

              <Divider>测试配置</Divider>

              <Form.Item
                label="测试 Chat ID"
                name="testChatId"
                extra="输入一个Chat ID来测试Bot配置（可以是您的个人Chat ID）"
              >
                <Input placeholder="123456789" />
              </Form.Item>

              <Alert
                message="如何获取 Chat ID？"
                description={
                  <ol>
                    <li>在Telegram中搜索并启动您的Bot</li>
                    <li>发送任意消息给Bot</li>
                    <li>访问 https://api.telegram.org/bot{'{'}您的Bot Token{'}'}/getUpdates</li>
                    <li>在返回的JSON中找到 chat.id</li>
                  </ol>
                }
                type="info"
                style={{ marginBottom: 16 }}
              />

              <Space>
                <Button 
                  type="primary" 
                  onClick={() => handleSaveConfig('telegram', telegramForm)}
                >
                  保存配置
                </Button>
                <Button 
                  onClick={handleTestTelegram}
                  loading={testingTelegram}
                >
                  发送测试消息
                </Button>
              </Space>
            </Form>
          </Card>
        </TabPane>

        <TabPane 
          tab={
            <span>
              <DollarOutlined />
              支付配置 (Stripe)
            </span>
          } 
          key="stripe"
        >
          <Card>
            <Form
              form={stripeForm}
              layout="vertical"
            >
              <Form.Item
                label="Secret Key"
                name="secretKey"
                rules={[{ required: true, message: '请输入Secret Key' }]}
                extra="Stripe Dashboard 中的 Secret Key"
              >
                <Input.Password placeholder="sk_test_..." />
              </Form.Item>

              <Form.Item
                label="Webhook Secret"
                name="webhookSecret"
                extra="Stripe Webhook 端点的签名密钥"
              >
                <Input.Password placeholder="whsec_..." />
              </Form.Item>

              <Alert
                message="Webhook 配置"
                description={`请在 Stripe Dashboard 中配置 Webhook 端点为: https://cms.yun7.de/api/v1/payments/stripe/webhook`}
                type="info"
                style={{ marginBottom: 16 }}
              />

              <Button 
                type="primary" 
                onClick={() => handleSaveConfig('stripe', stripeForm)}
              >
                保存配置
              </Button>
            </Form>
          </Card>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default SystemConfig;