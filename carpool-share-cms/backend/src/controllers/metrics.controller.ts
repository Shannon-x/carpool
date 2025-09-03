import { Request, Response } from 'express';
import os from 'os';
import { AppDataSource } from '../config/database';
import { redis } from '../config/redis';

export const metricsHandler = async (req: Request, res: Response) => {
  try {
    // System metrics
    const systemMetrics = {
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      cpu: process.cpuUsage(),
      loadAverage: os.loadavg(),
      freeMemory: os.freemem(),
      totalMemory: os.totalmem(),
    };

    // Database metrics
    let dbMetrics = {};
    try {
      const dbStats = await AppDataSource.query('SELECT COUNT(*) FROM pg_stat_activity');
      dbMetrics = {
        activeConnections: dbStats[0].count,
        isConnected: AppDataSource.isInitialized,
      };
    } catch (error) {
      dbMetrics = {
        activeConnections: 0,
        isConnected: false,
        error: error.message,
      };
    }

    // Redis metrics
    let redisMetrics = {};
    try {
      const info = await redis.info();
      const lines = info.split('\r\n');
      const stats: any = {};
      
      lines.forEach(line => {
        const [key, value] = line.split(':');
        if (key && value) {
          stats[key] = value;
        }
      });

      redisMetrics = {
        connected_clients: stats.connected_clients,
        used_memory_human: stats.used_memory_human,
        total_commands_processed: stats.total_commands_processed,
      };
    } catch (error) {
      redisMetrics = {
        error: error.message,
      };
    }

    // Format as Prometheus metrics
    const metrics = `
# HELP nodejs_uptime_seconds Node.js uptime in seconds
# TYPE nodejs_uptime_seconds gauge
nodejs_uptime_seconds ${systemMetrics.uptime}

# HELP nodejs_memory_usage_bytes Node.js memory usage
# TYPE nodejs_memory_usage_bytes gauge
nodejs_memory_usage_bytes{type="rss"} ${systemMetrics.memory.rss}
nodejs_memory_usage_bytes{type="heapTotal"} ${systemMetrics.memory.heapTotal}
nodejs_memory_usage_bytes{type="heapUsed"} ${systemMetrics.memory.heapUsed}
nodejs_memory_usage_bytes{type="external"} ${systemMetrics.memory.external}

# HELP nodejs_cpu_usage_seconds Node.js CPU usage
# TYPE nodejs_cpu_usage_seconds counter
nodejs_cpu_usage_seconds{type="user"} ${systemMetrics.cpu.user / 1000000}
nodejs_cpu_usage_seconds{type="system"} ${systemMetrics.cpu.system / 1000000}

# HELP system_load_average System load average
# TYPE system_load_average gauge
system_load_average{interval="1m"} ${systemMetrics.loadAverage[0]}
system_load_average{interval="5m"} ${systemMetrics.loadAverage[1]}
system_load_average{interval="15m"} ${systemMetrics.loadAverage[2]}

# HELP database_connections Active database connections
# TYPE database_connections gauge
database_connections ${(dbMetrics as any).activeConnections || 0}

# HELP redis_connected_clients Redis connected clients
# TYPE redis_connected_clients gauge
redis_connected_clients ${(redisMetrics as any).connected_clients || 0}
`;

    res.set('Content-Type', 'text/plain');
    res.send(metrics);
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to collect metrics',
    });
  }
};