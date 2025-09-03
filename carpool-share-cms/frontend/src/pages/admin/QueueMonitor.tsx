import { useState } from 'react';
import { Card, Row, Col, Statistic, Table, Button, Space, Tag, Progress, Modal, message } from 'antd';
import { 
  ReloadOutlined, 
  PauseCircleOutlined, 
  PlayCircleOutlined,
  DeleteOutlined,
  RedoOutlined 
} from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queueService } from '@/services/queue';

const queueColors = {
  email: '#1890ff',
  notification: '#52c41a',
  payment: '#fa8c16',
  scheduled: '#722ed1',
};

export default function QueueMonitor() {
  const [selectedQueue, setSelectedQueue] = useState<string | null>(null);
  const [jobStatus, setJobStatus] = useState('waiting');
  const queryClient = useQueryClient();

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['queue-stats'],
    queryFn: queueService.getQueuesStats,
    refetchInterval: 5000,
  });

  const { data: queueDetails, isLoading: detailsLoading } = useQuery({
    queryKey: ['queue-details', selectedQueue, jobStatus],
    queryFn: () => selectedQueue ? queueService.getQueueDetails(selectedQueue, jobStatus) : null,
    enabled: !!selectedQueue,
    refetchInterval: 5000,
  });

  const pauseMutation = useMutation({
    mutationFn: ({ queue, pause }: { queue: string; pause: boolean }) =>
      queueService.toggleQueuePause(queue, pause),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queue-stats'] });
      message.success('队列状态已更新');
    },
  });

  const retryMutation = useMutation({
    mutationFn: ({ queue, jobIds }: { queue: string; jobIds: string[] }) =>
      queueService.retryFailedJobs(queue, jobIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queue-details'] });
      message.success('任务已重试');
    },
  });

  const cleanMutation = useMutation({
    mutationFn: ({ queue, status }: { queue: string; status: string }) =>
      queueService.cleanQueue(queue, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['queue-stats'] });
      queryClient.invalidateQueries({ queryKey: ['queue-details'] });
      message.success('队列已清理');
    },
  });

  const handleCleanQueue = (queue: string) => {
    Modal.confirm({
      title: '确认清理队列',
      content: '确定要清理已完成的任务吗？',
      onOk: () => cleanMutation.mutate({ queue, status: 'completed' }),
    });
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 100,
    },
    {
      title: '任务名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '数据',
      dataIndex: 'data',
      key: 'data',
      render: (data: any) => (
        <pre style={{ margin: 0, maxWidth: 300, overflow: 'auto' }}>
          {JSON.stringify(data, null, 2)}
        </pre>
      ),
    },
    {
      title: '进度',
      dataIndex: 'progress',
      key: 'progress',
      render: (progress: number) => <Progress percent={progress} size="small" />,
    },
    {
      title: '尝试次数',
      dataIndex: 'attemptsMade',
      key: 'attemptsMade',
    },
    {
      title: '创建时间',
      dataIndex: 'timestamp',
      key: 'timestamp',
      render: (timestamp: number) => new Date(timestamp).toLocaleString(),
    },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space>
          {jobStatus === 'failed' && (
            <Button
              size="small"
              icon={<RedoOutlined />}
              onClick={() => retryMutation.mutate({ 
                queue: selectedQueue!, 
                jobIds: [record.id] 
              })}
            >
              重试
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Card title="队列监控" className="mb-4">
        <Row gutter={[16, 16]}>
          {stats && typeof stats === 'object' && Object.entries(stats).map(([name, stat]: [string, any]) => {
            if (!stat || typeof stat !== 'object') return null;
            return (
              <Col xs={24} sm={12} lg={6} key={name}>
                <Card
                  hoverable
                  onClick={() => setSelectedQueue(name)}
                  style={{ 
                    borderColor: selectedQueue === name ? queueColors[name as keyof typeof queueColors] : undefined,
                    borderWidth: selectedQueue === name ? 2 : 1,
                  }}
                >
                  <h3 style={{ color: queueColors[name as keyof typeof queueColors] || '#1890ff' }}>
                    {stat.displayName || stat.name || name.toUpperCase()}
                  </h3>
                  <Row gutter={[8, 8]}>
                    <Col span={12}>
                      <Statistic title="等待中" value={stat.waiting || 0} />
                    </Col>
                    <Col span={12}>
                      <Statistic title="活跃" value={stat.active || 0} />
                    </Col>
                    <Col span={12}>
                      <Statistic title="完成" value={stat.completed || 0} />
                    </Col>
                    <Col span={12}>
                      <Statistic title="失败" value={stat.failed || 0} valueStyle={{ color: '#ff4d4f' }} />
                    </Col>
                  </Row>
                  <Progress percent={stat.progress || 0} showInfo={false} />
                  <div className="mt-2">
                    <Space>
                      <Button
                        size="small"
                        icon={stat.paused ? <PlayCircleOutlined /> : <PauseCircleOutlined />}
                        onClick={(e) => {
                          e.stopPropagation();
                          pauseMutation.mutate({ queue: name, pause: !stat.paused });
                        }}
                      >
                        {stat.paused ? '恢复' : '暂停'}
                      </Button>
                      <Button
                        size="small"
                        icon={<DeleteOutlined />}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCleanQueue(name);
                        }}
                      >
                        清理
                      </Button>
                    </Space>
                </div>
              </Card>
            </Col>
          );
          })}
        </Row>
      </Card>

      {selectedQueue && (
        <Card 
          title={`${selectedQueue.toUpperCase()} 队列详情`}
          extra={
            <Space>
              <Tag color={queueColors[selectedQueue as keyof typeof queueColors]}>
                {queueDetails?.length || 0} 个任务
              </Tag>
              <Button icon={<ReloadOutlined />} onClick={() => queryClient.invalidateQueries({ queryKey: ['queue-details'] })}>
                刷新
              </Button>
            </Space>
          }
        >
          <Space className="mb-4">
            {['waiting', 'active', 'completed', 'failed', 'delayed'].map(status => (
              <Button
                key={status}
                type={jobStatus === status ? 'primary' : 'default'}
                onClick={() => setJobStatus(status)}
              >
                {status.toUpperCase()}
              </Button>
            ))}
          </Space>

          <Table
            columns={columns}
            dataSource={queueDetails || []}
            loading={detailsLoading}
            rowKey="id"
            size="small"
          />
        </Card>
      )}
    </div>
  );
}