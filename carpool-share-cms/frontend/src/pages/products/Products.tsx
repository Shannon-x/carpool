import { useState } from 'react';
import { Table, Button, Card, Space, Tag, Input, Select, Modal, Form, InputNumber, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productService } from '@/services/product';
import { ProductCategory, BillingCycle } from '@/types/product';

const { Search } = Input;
const { Option } = Select;

export default function Products() {
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState<ProductCategory | undefined>();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [form] = Form.useForm();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['products', searchTerm, category],
    queryFn: () => productService.getProducts({ search: searchTerm, category }),
  });

  const createMutation = useMutation({
    mutationFn: productService.createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      message.success('产品创建成功');
      setIsModalVisible(false);
      form.resetFields();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: any) => productService.updateProduct(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      message.success('产品更新成功');
      setIsModalVisible(false);
      form.resetFields();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: productService.deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      message.success('产品删除成功');
    },
  });

  const handleSubmit = async (values: any) => {
    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, data: values });
    } else {
      createMutation.mutate(values);
    }
  };

  const handleEdit = (product: any) => {
    setEditingProduct(product);
    form.setFieldsValue(product);
    setIsModalVisible(true);
  };

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个产品吗？',
      onOk: () => deleteMutation.mutate(id),
    });
  };

  const columns = [
    {
      title: '产品名称',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: any) => (
        <Space>
          {record.logo && <img src={record.logo} alt={text} style={{ width: 24, height: 24 }} />}
          {text}
        </Space>
      ),
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      render: (category: ProductCategory) => {
        const categoryMap = {
          streaming: { text: '流媒体', color: 'blue' },
          software: { text: '软件', color: 'green' },
          cloud_service: { text: '云服务', color: 'orange' },
          education: { text: '教育', color: 'purple' },
          gaming: { text: '游戏', color: 'red' },
          other: { text: '其他', color: 'default' },
        };
        const config = categoryMap[category] || categoryMap.other;
        return <Tag color={config.color}>{config.text}</Tag>;
      },
    },
    {
      title: '原价',
      dataIndex: 'originalPrice',
      key: 'originalPrice',
      render: (price: number) => `¥${price}`,
    },
    {
      title: '计费周期',
      dataIndex: 'billingCycle',
      key: 'billingCycle',
      render: (cycle: BillingCycle) => {
        const cycleMap = {
          monthly: '月付',
          quarterly: '季付',
          semi_annually: '半年付',
          annually: '年付',
        };
        return cycleMap[cycle];
      },
    },
    {
      title: '最大座位',
      dataIndex: 'maxSeats',
      key: 'maxSeats',
    },
    {
      title: '状态',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? '启用' : '停用'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Button
            type="link"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.id)}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card
        title="产品管理"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingProduct(null);
              form.resetFields();
              setIsModalVisible(true);
            }}
          >
            添加产品
          </Button>
        }
      >
        <Space style={{ marginBottom: 16 }}>
          <Search
            placeholder="搜索产品"
            allowClear
            onSearch={setSearchTerm}
            style={{ width: 300 }}
            prefix={<SearchOutlined />}
          />
          <Select
            placeholder="选择分类"
            allowClear
            style={{ width: 150 }}
            onChange={setCategory}
          >
            <Option value="streaming">流媒体</Option>
            <Option value="software">软件</Option>
            <Option value="cloud_service">云服务</Option>
            <Option value="education">教育</Option>
            <Option value="gaming">游戏</Option>
            <Option value="other">其他</Option>
          </Select>
        </Space>

        <Table
          columns={columns}
          dataSource={data?.products}
          loading={isLoading}
          rowKey="id"
          pagination={{
            total: data?.pagination.total,
            pageSize: data?.pagination.limit,
            current: data?.pagination.page,
          }}
        />
      </Card>

      <Modal
        title={editingProduct ? '编辑产品' : '添加产品'}
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          form.resetFields();
        }}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="name"
            label="产品名称"
            rules={[{ required: true, message: '请输入产品名称' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item name="description" label="产品描述">
            <Input.TextArea rows={3} />
          </Form.Item>

          <Form.Item name="logo" label="产品Logo URL">
            <Input />
          </Form.Item>

          <Form.Item
            name="category"
            label="产品分类"
            rules={[{ required: true, message: '请选择产品分类' }]}
          >
            <Select>
              <Option value="streaming">流媒体</Option>
              <Option value="software">软件</Option>
              <Option value="cloud_service">云服务</Option>
              <Option value="education">教育</Option>
              <Option value="gaming">游戏</Option>
              <Option value="other">其他</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="originalPrice"
            label="原价"
            rules={[{ required: true, message: '请输入原价' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              precision={2}
              formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
            />
          </Form.Item>

          <Form.Item
            name="billingCycle"
            label="计费周期"
            rules={[{ required: true, message: '请选择计费周期' }]}
          >
            <Select>
              <Option value="monthly">月付</Option>
              <Option value="quarterly">季付</Option>
              <Option value="semi_annually">半年付</Option>
              <Option value="annually">年付</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="maxSeats"
            label="最大座位数"
            rules={[{ required: true, message: '请输入最大座位数' }]}
          >
            <InputNumber style={{ width: '100%' }} min={1} max={100} />
          </Form.Item>

          <Form.Item name="officialUrl" label="官方网址">
            <Input />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={createMutation.isPending || updateMutation.isPending}>
                {editingProduct ? '更新' : '创建'}
              </Button>
              <Button onClick={() => {
                setIsModalVisible(false);
                form.resetFields();
              }}>
                取消
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}