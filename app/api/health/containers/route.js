import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function GET() {
    try {
        // Получить список GoCart контейнеров
        const { stdout } = await execAsync(
            'docker ps -a --filter "name=gocart" --format "{{.Names}}|{{.Status}}|{{.State}}" 2>/dev/null || echo ""'
        );

        if (!stdout.trim()) {
            return NextResponse.json({
                success: true,
                containers: [],
                total: 0,
                running: 0,
                stopped: 0,
                message: 'No GoCart containers found'
            });
        }

        const lines = stdout.trim().split('\n');
        const containers = [];
        let runningCount = 0;
        let stoppedCount = 0;

        for (const line of lines) {
            const [name, status, state] = line.split('|');
            
            if (!name) continue;

            // Парсинг статуса
            const isRunning = state === 'running';
            const isHealthy = status.includes('healthy');
            const isUnhealthy = status.includes('unhealthy');
            const isStarting = status.includes('starting');

            // Извлечение времени работы
            let uptime = null;
            const uptimeMatch = status.match(/Up (.+?)(?:\s+\(|$)/);
            if (uptimeMatch) {
                uptime = uptimeMatch[1];
            }

            // Определение health статуса
            let health = null;
            if (isHealthy) health = 'healthy';
            else if (isUnhealthy) health = 'unhealthy';
            else if (isStarting) health = 'starting';

            containers.push({
                name: name.replace('gocart_', '').replace('gocart-', ''),
                fullName: name,
                status: state,
                statusText: status,
                health: health,
                uptime: uptime,
                isRunning: isRunning
            });

            if (isRunning) runningCount++;
            else stoppedCount++;
        }

        // Сортировка: сначала работающие, потом остановленные
        containers.sort((a, b) => {
            if (a.isRunning && !b.isRunning) return -1;
            if (!a.isRunning && b.isRunning) return 1;
            return a.name.localeCompare(b.name);
        });

        return NextResponse.json({
            success: true,
            containers: containers,
            total: containers.length,
            running: runningCount,
            stopped: stoppedCount,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('❌ Error getting container health:', error);
        
        return NextResponse.json({
            success: false,
            error: error.message,
            containers: [],
            total: 0,
            running: 0,
            stopped: 0
        }, { status: 500 });
    }
}
