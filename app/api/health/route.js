import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  const checks = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    checks: {}
  };

  try {
    // Проверка базы данных
    await prisma.$queryRaw`SELECT 1`;
    checks.checks.database = {
      status: 'up',
      responseTime: Date.now()
    };
  } catch (error) {
    checks.status = 'unhealthy';
    checks.checks.database = {
      status: 'down',
      error: error.message
    };
  }

  // Проверка памяти
  const memUsage = process.memoryUsage();
  checks.checks.memory = {
    status: 'up',
    heapUsed: `${(memUsage.heapUsed / 1024 / 1024).toFixed(2)} MB`,
    heapTotal: `${(memUsage.heapTotal / 1024 / 1024).toFixed(2)} MB`,
    rss: `${(memUsage.rss / 1024 / 1024).toFixed(2)} MB`
  };

  // Проверка uptime
  checks.checks.uptime = {
    status: 'up',
    seconds: process.uptime(),
    formatted: formatUptime(process.uptime())
  };

  const statusCode = checks.status === 'healthy' ? 200 : 503;
  
  return NextResponse.json(checks, { status: statusCode });
}

function formatUptime(seconds) {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  return `${days}d ${hours}h ${minutes}m ${secs}s`;
}
