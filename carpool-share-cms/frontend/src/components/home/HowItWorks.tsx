import './HowItWorks.css';

const HowItWorks = () => {
  const steps = [
    {
      number: '01',
      title: '选择服务',
      description: '浏览热门订阅服务，选择您想要拼车的项目',
      image: '🔍'
    },
    {
      number: '02',
      title: '加入拼车',
      description: '查看拼车详情，一键加入合适的拼车小组',
      image: '🤝'
    },
    {
      number: '03',
      title: '安全支付',
      description: '通过平台担保支付，资金安全有保障',
      image: '💳'
    },
    {
      number: '04',
      title: '享受服务',
      description: '获取账号信息，开始享受优质订阅服务',
      image: '🎉'
    }
  ];

  return (
    <section className="how-it-works">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">如何开始</h2>
          <p className="section-subtitle">
            简单四步，立即开始您的省钱之旅
          </p>
        </div>
        
        <div className="steps-container">
          {steps.map((step, index) => (
            <div key={index} className="step-card">
              <div className="step-number">{step.number}</div>
              <div className="step-image">{step.image}</div>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-description">{step.description}</p>
              {index < steps.length - 1 && (
                <div className="step-connector">
                  <svg width="40" height="40" viewBox="0 0 40 40">
                    <path
                      d="M10 20 L30 20"
                      stroke="#007AFF"
                      strokeWidth="2"
                      strokeDasharray="3 3"
                    />
                    <path
                      d="M25 15 L30 20 L25 25"
                      stroke="#007AFF"
                      strokeWidth="2"
                      fill="none"
                    />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;