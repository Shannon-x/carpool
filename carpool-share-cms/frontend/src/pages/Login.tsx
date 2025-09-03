import { useState } from 'react';
import { Form, Input, Button, Checkbox, message, Divider } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';
import './Login.css';

interface LoginForm {
  email: string;
  password: string;
  remember: boolean;
}

const Login = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthStore();
  
  const redirectTo = location.state?.redirectTo || '/dashboard';

  const onFinish = async (values: LoginForm) => {
    setLoading(true);
    try {
      await login({ email: values.email, password: values.password });
      message.success('登录成功！');
      navigate(redirectTo);
    } catch (error: any) {
      message.error(error.response?.data?.error || '登录失败，请检查邮箱和密码');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-content">
          <div className="login-header">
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
            <h1 className="login-title">欢迎回来</h1>
            <p className="login-subtitle">登录您的账号，继续拼车之旅</p>
          </div>

          <Form
            name="login"
            className="login-form"
            onFinish={onFinish}
            layout="vertical"
            requiredMark={false}
            initialValues={{ remember: true }}
          >
            <Form.Item
              name="email"
              rules={[
                { required: true, message: '请输入邮箱' },
                { type: 'email', message: '请输入有效的邮箱地址' }
              ]}
            >
              <Input
                prefix={<MailOutlined />}
                placeholder="邮箱地址"
                size="large"
                className="form-input"
                autoComplete="email"
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="密码"
                size="large"
                className="form-input"
                autoComplete="current-password"
              />
            </Form.Item>

            <Form.Item>
              <div className="form-options">
                <Form.Item name="remember" valuePropName="checked" noStyle>
                  <Checkbox>记住我</Checkbox>
                </Form.Item>
                <Link to="/forgot-password" className="forgot-link">
                  忘记密码？
                </Link>
              </div>
            </Form.Item>

            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                size="large"
                className="login-button"
              >
                登录
              </Button>
            </Form.Item>
          </Form>

          <Divider plain>或</Divider>

          <div className="social-login">
            <Button size="large" block className="social-button">
              <img src="https://www.svgrepo.com/show/355037/google.svg" alt="Google" width="20" />
              使用 Google 登录
            </Button>
            <Button size="large" block className="social-button">
              <img src="https://www.svgrepo.com/show/512317/github-142.svg" alt="GitHub" width="20" />
              使用 GitHub 登录
            </Button>
          </div>

          <div className="login-footer">
            还没有账号？
            <Link to="/register" state={{ redirectTo }}>立即注册</Link>
          </div>

          {/* Demo Account Info */}
          <div className="demo-info">
            <Divider plain>演示账号</Divider>
            <div className="demo-credentials">
              <div>邮箱: admin@cms.yun7.de</div>
              <div>密码: Admin@123456</div>
            </div>
          </div>
        </div>

        <div className="login-visual">
          <div className="visual-content">
            <h2>智能拼车，共享优惠</h2>
            <p>与数千名用户一起，通过拼车共享订阅服务</p>
            <div className="visual-features">
              <div className="feature">
                <div className="feature-icon">🔒</div>
                <div className="feature-text">
                  <h4>安全可靠</h4>
                  <p>平台担保，资金安全</p>
                </div>
              </div>
              <div className="feature">
                <div className="feature-icon">💰</div>
                <div className="feature-text">
                  <h4>节省费用</h4>
                  <p>每月节省高达70%</p>
                </div>
              </div>
              <div className="feature">
                <div className="feature-icon">⚡</div>
                <div className="feature-text">
                  <h4>快速匹配</h4>
                  <p>智能算法，秒速匹配</p>
                </div>
              </div>
            </div>
          </div>
          <div className="visual-bg"></div>
        </div>
      </div>
    </div>
  );
};

export default Login;