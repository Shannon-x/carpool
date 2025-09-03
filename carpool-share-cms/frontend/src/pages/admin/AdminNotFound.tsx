import React from 'react';
import { Button, Result } from 'antd';
import { useNavigate } from 'react-router-dom';
import { LockOutlined } from '@ant-design/icons';

const AdminNotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #1e1e1e 0%, #2d2d2d 100%)'
    }}>
      <Result
        status="403"
        title="403"
        subTitle="访问受限"
        icon={<LockOutlined style={{ color: '#faad14' }} />}
        extra={
          <Button type="primary" onClick={() => navigate('/')}>
            返回首页
          </Button>
        }
        style={{ 
          background: 'white', 
          padding: '48px',
          borderRadius: '16px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
        }}
      />
    </div>
  );
};

export default AdminNotFound;