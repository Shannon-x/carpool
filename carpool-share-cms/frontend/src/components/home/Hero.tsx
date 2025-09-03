import { Link } from 'react-router-dom';
import { Button } from 'antd';
import './Hero.css';

const Hero = () => {
  return (
    <section className="hero">
      <div className="hero-content">
        <h1 className="hero-title">
          <span className="hero-gradient">智能拼车</span>
          <br />
          共享订阅，省钱有道
        </h1>
        <p className="hero-subtitle">
          与志同道合的人一起拼车订阅 Netflix、Spotify、Adobe 等服务
          <br />
          每月节省高达 70% 的订阅费用
        </p>
        <div className="hero-actions">
          <Link to="/register">
            <Button type="primary" size="large" className="hero-cta-primary">
              免费开始
            </Button>
          </Link>
          <Link to="/dashboard/carpools">
            <Button size="large" className="hero-cta-secondary">
              浏览拼车项目
            </Button>
          </Link>
        </div>
        <div className="hero-stats">
          <div className="stat-item">
            <div className="stat-number">10,000+</div>
            <div className="stat-label">活跃用户</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">¥2.5M</div>
            <div className="stat-label">累计节省</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">500+</div>
            <div className="stat-label">拼车项目</div>
          </div>
        </div>
      </div>
      <div className="hero-visual">
        <div className="floating-cards">
          <div className="float-card netflix">
            <img src="https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg" alt="Netflix" />
            <span>4人拼车</span>
          </div>
          <div className="float-card spotify">
            <img src="https://upload.wikimedia.org/wikipedia/commons/1/19/Spotify_logo_without_text.svg" alt="Spotify" />
            <span>6人拼车</span>
          </div>
          <div className="float-card adobe">
            <img src="https://upload.wikimedia.org/wikipedia/commons/c/c2/Adobe_XD_CC_icon.svg" alt="Adobe" />
            <span>2人拼车</span>
          </div>
          <div className="float-card youtube">
            <img src="https://upload.wikimedia.org/wikipedia/commons/0/09/YouTube_full-color_icon_%282017%29.svg" alt="YouTube" />
            <span>5人拼车</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;