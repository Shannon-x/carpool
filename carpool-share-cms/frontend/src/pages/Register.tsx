import { useState } from 'react';
import { Form, Input, Button, Checkbox, message, Divider } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined } from '@ant-design/icons';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';
import './Register.css';

interface RegisterForm {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  agree: boolean;
}

const Register = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { register } = useAuthStore();
  
  const redirectTo = location.state?.redirectTo || '/dashboard';

  const onFinish = async (values: RegisterForm) => {
    if (values.password !== values.confirmPassword) {
      message.error('两次输入的密码不一致');
      return;
    }

    if (!values.agree) {
      message.error('请同意服务条款和隐私政策');
      return;
    }

    setLoading(true);
    try {
      await register({
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password
      });
      
      message.success('注册成功！');
      navigate(redirectTo);
    } catch (error: any) {
      message.error(error.response?.data?.error || '注册失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-container">
        <div className="register-content">
          <div className="register-header">
            <Link to="/" className="logo">
              <svg width="48" height="48" viewBox="0 0 32 32" fill="none">
                <circle cx="16" cy="16" r="16" fill="url(#gradient)" />
                <path d="M10 16C10 12.6863 12.6863 10 16 10C19.3137 10 22 12.6863 22 16C22 19.3137 19.3137 22 16 22" stroke="white" strokeWidth="2" strokeLinecap="round"/>
                <defs>
                  <linearGradient id="gradient" x1="0" y1="0" x2="32" y2="32">
                    <stop stopColor="#007AFF" />
                    <stop offset="1" stopColor="#5856D6" />
                  </linearGradient>
                </defs>
              </svg>
            </Link>
            <h1 className="register-title">创建账号</h1>
            <p className="register-subtitle">加入我们，开始您的省钱之旅</p>
          </div>

          <Form
            name="register"
            className="register-form"
            onFinish={onFinish}
            layout="vertical"
            requiredMark={false}
          >
            <Form.Item
              name="name"
              rules={[{ required: true, message: '请输入您的姓名' }]}
            >
              <Input
                prefix={<UserOutlined />}
                placeholder="姓名"
                size="large"
                className="form-input"
              />
            </Form.Item>

            <Form.Item
              name="email"
              rules={[
                { required: true, message: '请输入邮箱' },
                { type: 'email', message: '请输入有效的邮箱地址' }
              ]}
            >
              <Input
                prefix={<MailOutlined />}
                placeholder="邮箱"
                size="large"
                className="form-input"
              />
            </Form.Item>

            <Form.Item
              name="phone"
              rules={[
                { required: true, message: '请输入手机号' },
                { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号' }
              ]}
            >
              <Input
                prefix={<PhoneOutlined />}
                placeholder="手机号"
                size="large"
                className="form-input"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[
                { required: true, message: '请输入密码' },
                { min: 8, message: '密码至少8位' }
              ]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="密码"
                size="large"
                className="form-input"
              />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              rules={[{ required: true, message: '请确认密码' }]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="确认密码"
                size="large"
                className="form-input"
              />
            </Form.Item>

            <Form.Item
              name="agree"
              valuePropName="checked"
            >
              <Checkbox>
                我同意 <Link to="/terms">服务条款</Link> 和 <Link to="/privacy">隐私政策</Link>
              </Checkbox>
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                size="large"
                className="register-button"
              >
                创建账号
              </Button>
            </Form.Item>
          </Form>

          <Divider plain>或</Divider>

          <div className="social-login">
            <Button size="large" block className="social-button">
              <img src="https://www.svgrepo.com/show/355037/google.svg" alt="Google" width="20" />
              使用 Google 注册
            </Button>
            <Button size="large" block className="social-button">
              <img src="https://www.svgrepo.com/show/512317/github-142.svg" alt="GitHub" width="20" />
              使用 GitHub 注册
            </Button>
          </div>

          <div className="register-footer">
            已有账号？
            <Link to="/login" state={{ redirectTo }}>立即登录</Link>
          </div>
        </div>

        <div className="register-visual">
          <div className="visual-content">
            <h2>加入超过 10,000 名用户</h2>
            <p>通过智能拼车，每月节省订阅费用</p>
            <div className="visual-stats">
              <div className="stat">
                <div className="stat-value">70%</div>
                <div className="stat-label">平均节省</div>
              </div>
              <div className="stat">
                <div className="stat-value">500+</div>
                <div className="stat-label">活跃拼车</div>
              </div>
              <div className="stat">
                <div className="stat-value">4.9</div>
                <div className="stat-label">用户评分</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;