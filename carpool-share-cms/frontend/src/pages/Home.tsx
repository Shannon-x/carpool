import { Link } from 'react-router-dom';
import { Button } from 'antd';
import { RightOutlined, GithubOutlined } from '@ant-design/icons';
import Hero from '@/components/home/Hero';
import ActiveCarpools from '@/components/home/ActiveCarpools';
import Features from '@/components/home/Features';
import HowItWorks from '@/components/home/HowItWorks';
import './Home.css';

const Home = () => {
  return (
    <div className="home-page">
      {/* Navigation */}
      <nav className="home-nav">
        <div className="nav-container">
          <div className="nav-logo">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <circle cx="16" cy="16" r="16" fill="url(#gradient)" />
              <path d="M10 16C10 12.6863 12.6863 10 16 10C19.3137 10 22 12.6863 22 16C22 19.3137 19.3137 22 16 22" stroke="white" strokeWidth="2" strokeLinecap="round"/>
              <defs>
                <linearGradient id="gradient" x1="0" y1="0" x2="32" y2="32">
                  <stop stopColor="#007AFF" />
                  <stop offset="1" stopColor="#5856D6" />
                </linearGradient>
              </defs>
            </svg>
            <span>CarPool Share</span>
          </div>
          
          <div className="nav-menu">
            <Link to="/carpools" className="nav-link">浏览拼车</Link>
            <Link to="/how-it-works" className="nav-link">如何使用</Link>
            <Link to="/pricing" className="nav-link">价格</Link>
            <Link to="/about" className="nav-link">关于我们</Link>
          </div>
          
          <div className="nav-actions">
            <Link to="/login" className="nav-link">登录</Link>
            <Link to="/register">
              <Button type="primary" className="nav-cta">
                开始使用
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <Hero />

      {/* Active Carpools Section */}
      <section className="section-active-carpools">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">正在进行的拼车</h2>
            <p className="section-subtitle">
              加入活跃的拼车小组，与志同道合的人一起分享订阅服务
            </p>
          </div>
          <ActiveCarpools />
          <div className="section-footer">
            <Link to="/carpools">
              <Button type="link" className="view-all-btn">
                查看所有拼车 <RightOutlined />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <Features />

      {/* How It Works Section */}
      <HowItWorks />

      {/* CTA Section */}
      <section className="section-cta">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title">准备好开始节省订阅费用了吗？</h2>
            <p className="cta-subtitle">
              加入数千名用户，通过拼车共享订阅服务，每月节省高达70%的费用
            </p>
            <div className="cta-actions">
              <Link to="/register">
                <Button type="primary" size="large" className="cta-primary">
                  立即注册
                </Button>
              </Link>
              <Link to="/carpools">
                <Button size="large" className="cta-secondary">
                  浏览拼车
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-section">
              <h4>拼车项目</h4>
              <Link to="/dashboard/carpools">浏览项目</Link>
              <Link to="/dashboard/carpools">创建项目</Link>
              <Link to="/dashboard/carpools">我的拼车</Link>
            </div>
            <div className="footer-section">
              <h4>联系方式</h4>
              <a href="https://t.me/yourtelgram" target="_blank" rel="noopener noreferrer">Telegram</a>
              <a href="mailto:support@carpoolshare.com">邮箱联系</a>
              <Link to="/contact">在线留言</Link>
            </div>
            <div className="footer-section">
              <h4>支持</h4>
              <Link to="/help">帮助中心</Link>
              <Link to="/faq">常见问题</Link>
              <Link to="/terms">服务条款</Link>
            </div>
            <div className="footer-section">
              <h4>关注我们</h4>
              <div className="social-links">
                <a href="https://github.com/your-repo/carpool-share-cms" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                  <GithubOutlined style={{ fontSize: '24px' }} />
                </a>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2024 CarPool Share. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;