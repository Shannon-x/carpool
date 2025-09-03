module.exports = {
  apps: [{
    name: 'carpool-backend',
    script: './dist/full-server.js',
    instances: 'max',
    exec_mode: 'cluster',
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3001
    },
    error_file: './logs/pm2-error.log',
    out_file: './logs/pm2-out.log',
    log_file: './logs/pm2-combined.log',
    time: true,
    merge_logs: true,
    kill_timeout: 10000,
    listen_timeout: 10000,
    wait_ready: true,
    
    // 自动重启配置
    autorestart: true,
    max_restarts: 10,
    min_uptime: '10s',
    
    // 监控配置
    monitoring: {
      http: true,
      https: true,
      transactions: true
    },
    
    // 健康检查
    health_check: {
      interval: 30,
      path: '/health'
    }
  }]
};