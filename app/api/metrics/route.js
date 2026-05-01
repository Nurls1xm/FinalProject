import { NextResponse } from 'next/server';

// Simple in-memory metrics storage
let metrics = {
    http_requests_total: 0,
    http_requests_success: 0,
    http_requests_error: 0,
    orders_total: 0,
    users_total: 0,
    uptime_seconds: 0,
};

const startTime = Date.now();

export async function GET(request) {
    try {
        // Update uptime
        metrics.uptime_seconds = Math.floor((Date.now() - startTime) / 1000);

        // Get database stats if available
        try {
            const prisma = (await import('@/lib/prisma')).default;
            
            const [ordersCount, usersCount] = await Promise.all([
                prisma.order.count(),
                prisma.user.count(),
            ]);
            
            metrics.orders_total = ordersCount;
            metrics.users_total = usersCount;
        } catch (dbError) {
            console.warn('DB metrics unavailable:', dbError.message);
        }

        // Format metrics in Prometheus format
        const prometheusMetrics = `
# HELP http_requests_total Total number of HTTP requests
# TYPE http_requests_total counter
http_requests_total{app="gocart"} ${metrics.http_requests_total}

# HELP http_requests_success Total number of successful HTTP requests
# TYPE http_requests_success counter
http_requests_success{app="gocart"} ${metrics.http_requests_success}

# HELP http_requests_error Total number of failed HTTP requests
# TYPE http_requests_error counter
http_requests_error{app="gocart"} ${metrics.http_requests_error}

# HELP orders_total Total number of orders
# TYPE orders_total gauge
orders_total{app="gocart"} ${metrics.orders_total}

# HELP users_total Total number of users
# TYPE users_total gauge
users_total{app="gocart"} ${metrics.users_total}

# HELP app_uptime_seconds Application uptime in seconds
# TYPE app_uptime_seconds counter
app_uptime_seconds{app="gocart"} ${metrics.uptime_seconds}

# HELP nodejs_version_info Node.js version
# TYPE nodejs_version_info gauge
nodejs_version_info{version="${process.version}",app="gocart"} 1
`.trim();

        return new NextResponse(prometheusMetrics, {
            headers: {
                'Content-Type': 'text/plain; version=0.0.4',
            },
        });
    } catch (error) {
        console.error('Error generating metrics:', error);
        return new NextResponse('# Error generating metrics', {
            status: 500,
            headers: {
                'Content-Type': 'text/plain',
            },
        });
    }
}

// Increment request counter (can be called from middleware)
export function incrementMetric(metric, value = 1) {
    if (metrics[metric] !== undefined) {
        metrics[metric] += value;
    }
}
