import { LockOutlined, TeamOutlined, SaveOutlined, RocketOutlined } from '@ant-design/icons';
import './Features.css';

const Features = () => {
  const features = [
    {
      icon: <SaveOutlined />,
      title: '节省高达70%',
      description: '通过拼车共享订阅服务，大幅降低每月的订阅支出',
      color: '#30D158'
    },
    {
      icon: <LockOutlined />,
      title: '安全可靠',
      description: '平台担保交易，智能合约保障，确保每一笔交易安全',
      color: '#007AFF'
    },
    {
      icon: <TeamOutlined />,
      title: '智能匹配',
      description: 'AI 算法匹配最适合的拼车伙伴，提高成功率',
      color: '#5856D6'
    },
    {
      icon: <RocketOutlined />,
      title: '一键管理',
      description: '统一管理所有订阅服务，到期自动提醒，续费无忧',
      color: '#FF2D55'
    }
  ];

  return (
    <section className="features">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">为什么选择我们</h2>
          <p className="section-subtitle">
            我们提供最安全、最便捷的订阅共享解决方案
          </p>
        </div>
        
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className="feature-card">
              <div className="feature-icon" style={{ background: feature.color }}>
                {feature.icon}
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;