import { useState, useEffect } from 'react';
import { Card, Form, Input, Button, message, Tabs, Space, Select, Switch, InputNumber, Divider } from 'antd';
import { SaveOutlined, MailOutlined, LinkOutlined, InfoCircleOutlined, NotificationOutlined } from '@ant-design/icons';
import { settingsService } from '@/services/settings';

const { TextArea } = Input;

interface SiteSettings {
  // 基本信息
  siteName: string;
  siteDescription: string;
  siteUrl: string;
  logoUrl?: string;
  faviconUrl?: string;
  
  // 底部链接
  footerLinks: {
    carpools: {
      title: string;
      links: Array<{ label: string; url: string; }>;
    };
    contact: {
      title: string;
      telegram?: string;
      email?: string;
      wechat?: string;
    };
    support: {
      title: string;
      helpCenter?: string;
      faq?: string;
      terms?: string;
    };
    social: {
      title: string;
      github?: string;
      twitter?: string;
      facebook?: string;
    };
  };
  
  // 版权信息
  copyright: string;
}

export default function SiteSettings() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const response = await settingsService.getSiteSettings();
      form.setFieldsValue(response.data);
    } catch (error) {
      // 使用默认值
      form.setFieldsValue({
        siteName: 'CarPool Share',
        siteDescription: '智能拼车共享平台',
        siteUrl: 'https://cms.yun7.de',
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
        },
        copyright: '© 2024 CarPool Share. All rights reserved.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (values: any) => {
    setSaving(true);
    try {
      await settingsService.updateSiteSettings(values);
      message.success('设置保存成功');
    } catch (error) {
      message.error('保存失败，请重试');
    } finally {
      setSaving(false);
    }
  };

  const tabItems = [
    {
      key: 'basic',
      label: '基本信息',
      children: (
        <>
          <Form.Item
            name="siteName"
            label="网站名称"
            rules={[{ required: true, message: '请输入网站名称' }]}
          >
            <Input placeholder="例如：CarPool Share" />
          </Form.Item>

          <Form.Item
            name="siteDescription"
            label="网站描述"
            rules={[{ required: true, message: '请输入网站描述' }]}
          >
            <TextArea rows={3} placeholder="简短描述您的拼车平台" />
          </Form.Item>

          <Form.Item
            name="siteUrl"
            label="网站URL"
            rules={[{ required: true, message: '请输入网站URL' }]}
          >
            <Input placeholder="https://cms.yun7.de" />
          </Form.Item>

          <Form.Item
            name="copyright"
            label="版权信息"
            rules={[{ required: true, message: '请输入版权信息' }]}
          >
            <Input placeholder="© 2024 CarPool Share. All rights reserved." />
          </Form.Item>
        </>
      ),
    },
    {
      key: 'footer',
      label: '底部链接',
      children: (
        <>
          <Divider orientation="left">拼车项目</Divider>
          <Form.Item
            name={['footerLinks', 'carpools', 'title']}
            label="栏目标题"
          >
            <Input placeholder="拼车项目" />
          </Form.Item>

          <Divider orientation="left">联系方式</Divider>
          <Form.Item
            name={['footerLinks', 'contact', 'title']}
            label="栏目标题"
          >
            <Input placeholder="联系方式" />
          </Form.Item>
          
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

          <Divider orientation="left">支持</Divider>
          <Form.Item
            name={['footerLinks', 'support', 'title']}
            label="栏目标题"
          >
            <Input placeholder="支持" />
          </Form.Item>
          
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

          <Divider orientation="left">社交媒体</Divider>
          <Form.Item
            name={['footerLinks', 'social', 'title']}
            label="栏目标题"
          >
            <Input placeholder="关注我们" />
          </Form.Item>
          
          <Form.Item
            name={['footerLinks', 'social', 'github']}
            label="GitHub"
          >
            <Input placeholder="https://github.com/your-repo/carpool-share-cms" prefix={<LinkOutlined />} />
          </Form.Item>
        </>
      ),
    },
  ];

  return (
    <div className="site-settings-page">
      <Card title="网站设置" loading={loading}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          autoComplete="off"
        >
          <Tabs items={tabItems} />
          
          <div style={{ marginTop: 24 }}>
            <Button type="primary" htmlType="submit" loading={saving} icon={<SaveOutlined />}>
              保存设置
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}