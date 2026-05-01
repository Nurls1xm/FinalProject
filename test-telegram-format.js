#!/usr/bin/env node

const https = require('https');

const BOT_TOKEN = '8517664501:AAFen39sIvVy2xPYgEEUPCEkvH1o_Drr7Jg';
const CHAT_ID = '1046597510';
const API_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;

console.log('🧪 Тестирование нового формата Telegram сообщений\n');

// Тестовое сообщение в новом формате
const testMessage = `🏥 <b>CONTAINERS STATUS</b>

🟢 alertmanager
🟢 app
🟢 app-dev
🟢 cadvisor 💚
🟢 grafana
🟢 jenkins 💚
🟢 n8n 💚
🟢 nginx
🟢 nginx_exporter
🟢 node_exporter
🟢 postgres 💚
🟢 postgres_exporter
🟢 prometheus

━━━━━━━━━━━━━━━
📊 <b>SUMMARY</b>
🟢 Active: 13
🔴 Stopped: 0

🕐 <i>01.05.2026 • 16:25</i>`;

console.log('📤 Отправка тестового сообщения...\n');
console.log('Сообщение:');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log(testMessage);
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

const payload = {
    chat_id: CHAT_ID,
    text: testMessage,
    parse_mode: 'HTML'
};

const data = JSON.stringify(payload);

const options = {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
    }
};

const req = https.request(`${API_URL}/sendMessage`, options, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
        if (res.statusCode === 200) {
            console.log('✅ Сообщение отправлено успешно!');
            console.log('\n📱 Проверьте Telegram бот @gocartadminbot');
            console.log('   Должно прийти сообщение в новом формате с:');
            console.log('   - Жирными заголовками');
            console.log('   - Зелеными 🟢 и красными 🔴 кругами');
            console.log('   - Курсивной датой');
        } else {
            console.error('❌ Ошибка отправки (код ' + res.statusCode + '):');
            console.error(body);
        }
    });
});

req.on('error', (error) => {
    console.error('❌ Ошибка HTTP запроса:', error.message);
});

req.write(data);
req.end();
