import { NextResponse } from 'next/server';

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

export async function POST(request) {
    try {
        const alerts = await request.json();
        
        if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
            console.warn('⚠️ Telegram credentials not configured');
            return NextResponse.json({ error: 'Telegram not configured' }, { status: 500 });
        }

        console.log('📨 Received alerts:', alerts);

        // Process each alert
        for (const alert of alerts.alerts || []) {
            const status = alert.status; // firing or resolved
            const severity = alert.labels.severity || 'info';
            const alertname = alert.labels.alertname;
            const instance = alert.labels.instance || 'unknown';
            const description = alert.annotations.description || 'No description';
            const value = alert.annotations.value || '';

            // Emoji based on severity
            let emoji = '📊';
            if (severity === 'critical') emoji = '🚨';
            else if (severity === 'warning') emoji = '⚠️';
            else if (status === 'resolved') emoji = '✅';

            // Build message
            let message = `${emoji} *${status.toUpperCase()}*\n\n`;
            message += `*Alert:* ${alertname}\n`;
            message += `*Severity:* ${severity.toUpperCase()}\n`;
            message += `*Instance:* ${instance}\n`;
            if (value) message += `*Value:* ${value}\n`;
            message += `\n${description}\n`;
            
            if (status === 'firing') {
                message += `\n🕐 Started: ${new Date(alert.startsAt).toLocaleString('ru-RU')}`;
            } else {
                message += `\n✅ Resolved: ${new Date(alert.endsAt).toLocaleString('ru-RU')}`;
            }

            // Send to Telegram
            await sendTelegramMessage(message);
        }

        return NextResponse.json({ success: true, count: alerts.alerts?.length || 0 });
    } catch (error) {
        console.error('❌ Error processing alerts:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

async function sendTelegramMessage(message) {
    try {
        const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                chat_id: TELEGRAM_CHAT_ID,
                text: message,
                parse_mode: 'Markdown',
            })
        });

        const data = await response.json();
        
        if (data.ok) {
            console.log('✅ Alert sent to Telegram');
        } else {
            console.error('❌ Telegram error:', data.description);
        }
    } catch (error) {
        console.error('❌ Error sending to Telegram:', error);
    }
}
