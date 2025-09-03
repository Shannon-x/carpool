import { Outlet } from 'react-router-dom';
import { Layout } from 'antd';

const { Content } = Layout;

export default function AuthLayout() {
  return (
    <Layout className="min-h-screen">
      <Content className="flex items-center justify-center bg-gray-50">
        <div className="w-full max-w-md p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">拼车合租管理平台</h1>
            <p className="mt-2 text-gray-600">高效管理您的共享订阅</p>
          </div>
          <Outlet />
        </div>
      </Content>
    </Layout>
  );
}