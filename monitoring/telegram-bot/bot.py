#!/usr/bin/env python3
"""
GoCart Telegram Monitoring Bot
Модуль 7: Наблюдаемость
"""

import os
import logging
import requests
from datetime import datetime
from telegram import Update
from telegram.ext import Application, CommandHandler, ContextTypes
from aiohttp import web

# Настройка логирования
logging.basicConfig(
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    level=logging.INFO
)
logger = logging.getLogger(__name__)

# Конфигурация
BOT_TOKEN = os.getenv('TELEGRAM_BOT_TOKEN')
CHAT_ID = os.getenv('TELEGRAM_CHAT_ID')
PROMETHEUS_URL = os.getenv('PROMETHEUS_URL', 'http://prometheus:9090')

# Эмодзи для статусов
EMOJI = {
    'critical': '🔴',
    'warning': '⚠️',
    'info': 'ℹ️',
    'resolved': '✅',
    'cpu': '💻',
    'memory': '🧠',
    'disk': '💾',
    'network': '🌐',
    'database': '🗄️',
    'container': '🐳'
}

async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Команда /start"""
    await update.message.reply_text(
        "🤖 GoCart Monitoring Bot\n\n"
        "Доступные команды:\n"
        "/status - Статус всех сервисов\n"
        "/metrics - Текущие метрики\n"
        "/cpu - Загрузка CPU\n"
        "/memory - Использование памяти\n"
        "/disk - Использование диска\n"
        "/containers - Статус контейнеров\n"
        "/alerts - Активные алерты\n"
        "/help - Помощь"
    )

async def status(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Команда /status - статус всех сервисов"""
    try:
        response = requests.get(f'{PROMETHEUS_URL}/api/v1/query?query=up')
        data = response.json()
        
        message = "📊 *Статус сервисов:*\n\n"
        
        for result in data['data']['result']:
            job = result['metric'].get('job', 'unknown')
            instance = result['metric'].get('instance', 'unknown')
            status_value = result['value'][1]
            
            status_emoji = '✅' if status_value == '1' else '❌'
            message += f"{status_emoji} *{job}* ({instance})\n"
        
        await update.message.reply_text(message, parse_mode='Markdown')
    except Exception as e:
        logger.error(f"Error in status command: {e}")
        await update.message.reply_text("❌ Ошибка получения статуса")

async def metrics(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Команда /metrics - текущие метрики"""
    try:
        # CPU
        cpu_query = '100 - (avg(rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100)'
        cpu_response = requests.get(f'{PROMETHEUS_URL}/api/v1/query?query={cpu_query}')
        cpu_value = float(cpu_response.json()['data']['result'][0]['value'][1])
        
        # Memory
        mem_query = '(1 - (node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes)) * 100'
        mem_response = requests.get(f'{PROMETHEUS_URL}/api/v1/query?query={mem_query}')
        mem_value = float(mem_response.json()['data']['result'][0]['value'][1])
        
        # Disk
        disk_query = '(node_filesystem_avail_bytes{mountpoint="/"} / node_filesystem_size_bytes{mountpoint="/"}) * 100'
        disk_response = requests.get(f'{PROMETHEUS_URL}/api/v1/query?query={disk_query}')
        disk_value = float(disk_response.json()['data']['result'][0]['value'][1])
        
        message = (
            f"📊 *Текущие метрики:*\n\n"
            f"{EMOJI['cpu']} *CPU:* {cpu_value:.1f}%\n"
            f"{EMOJI['memory']} *Memory:* {mem_value:.1f}%\n"
            f"{EMOJI['disk']} *Disk Free:* {disk_value:.1f}%\n"
        )
        
        await update.message.reply_text(message, parse_mode='Markdown')
    except Exception as e:
        logger.error(f"Error in metrics command: {e}")
        await update.message.reply_text("❌ Ошибка получения метрик")

async def cpu(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Команда /cpu - загрузка CPU"""
    try:
        query = '100 - (avg(rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100)'
        response = requests.get(f'{PROMETHEUS_URL}/api/v1/query?query={query}')
        value = float(response.json()['data']['result'][0]['value'][1])
        
        emoji = EMOJI['critical'] if value > 80 else EMOJI['warning'] if value > 60 else EMOJI['info']
        
        message = f"{emoji} *CPU Usage:* {value:.1f}%"
        await update.message.reply_text(message, parse_mode='Markdown')
    except Exception as e:
        logger.error(f"Error in cpu command: {e}")
        await update.message.reply_text("❌ Ошибка получения данных CPU")

async def memory(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Команда /memory - использование памяти"""
    try:
        query = '(1 - (node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes)) * 100'
        response = requests.get(f'{PROMETHEUS_URL}/api/v1/query?query={query}')
        value = float(response.json()['data']['result'][0]['value'][1])
        
        emoji = EMOJI['critical'] if value > 85 else EMOJI['warning'] if value > 70 else EMOJI['info']
        
        message = f"{emoji} *Memory Usage:* {value:.1f}%"
        await update.message.reply_text(message, parse_mode='Markdown')
    except Exception as e:
        logger.error(f"Error in memory command: {e}")
        await update.message.reply_text("❌ Ошибка получения данных памяти")

async def disk(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Команда /disk - использование диска"""
    try:
        query = '(node_filesystem_avail_bytes{mountpoint="/"} / node_filesystem_size_bytes{mountpoint="/"}) * 100'
        response = requests.get(f'{PROMETHEUS_URL}/api/v1/query?query={query}')
        value = float(response.json()['data']['result'][0]['value'][1])
        
        emoji = EMOJI['critical'] if value < 10 else EMOJI['warning'] if value < 20 else EMOJI['info']
        
        message = f"{emoji} *Disk Free:* {value:.1f}%"
        await update.message.reply_text(message, parse_mode='Markdown')
    except Exception as e:
        logger.error(f"Error in disk command: {e}")
        await update.message.reply_text("❌ Ошибка получения данных диска")

async def containers(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Команда /containers - статус контейнеров"""
    try:
        query = 'container_last_seen'
        response = requests.get(f'{PROMETHEUS_URL}/api/v1/query?query={query}')
        
        message = f"{EMOJI['container']} *Docker Containers:*\n\n"
        
        for result in response.json()['data']['result']:
            name = result['metric'].get('name', 'unknown')
            if name != 'unknown':
                message += f"✅ {name}\n"
        
        await update.message.reply_text(message, parse_mode='Markdown')
    except Exception as e:
        logger.error(f"Error in containers command: {e}")
        await update.message.reply_text("❌ Ошибка получения статуса контейнеров")

async def alerts(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Команда /alerts - активные алерты"""
    try:
        response = requests.get(f'{PROMETHEUS_URL}/api/v1/alerts')
        data = response.json()
        
        active_alerts = [a for a in data['data']['alerts'] if a['state'] == 'firing']
        
        if not active_alerts:
            await update.message.reply_text("✅ Нет активных алертов")
            return
        
        message = f"{EMOJI['warning']} *Активные алерты:*\n\n"
        
        for alert in active_alerts:
            name = alert['labels'].get('alertname', 'Unknown')
            severity = alert['labels'].get('severity', 'info')
            emoji = EMOJI.get(severity, EMOJI['info'])
            message += f"{emoji} *{name}*\n"
        
        await update.message.reply_text(message, parse_mode='Markdown')
    except Exception as e:
        logger.error(f"Error in alerts command: {e}")
        await update.message.reply_text("❌ Ошибка получения алертов")

async def help_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Команда /help"""
    await update.message.reply_text(
        "🤖 *GoCart Monitoring Bot*\n\n"
        "*Команды:*\n"
        "/status - Статус всех сервисов\n"
        "/metrics - Текущие метрики (CPU, RAM, Disk)\n"
        "/cpu - Загрузка процессора\n"
        "/memory - Использование памяти\n"
        "/disk - Свободное место на диске\n"
        "/containers - Статус Docker контейнеров\n"
        "/alerts - Активные алерты\n\n"
        "*Автоматические уведомления:*\n"
        "Бот автоматически отправляет уведомления при:\n"
        "• Высокой загрузке CPU (>80%)\n"
        "• Высоком использовании памяти (>85%)\n"
        "• Малом свободном месте (<15%)\n"
        "• Недоступности сервисов\n"
        "• Ошибках в приложении\n",
        parse_mode='Markdown'
    )

# Webhook для AlertManager
async def handle_alert(request):
    """Обработка алертов от AlertManager"""
    try:
        data = await request.json()
        
        for alert in data.get('alerts', []):
            status = alert.get('status')
            labels = alert.get('labels', {})
            annotations = alert.get('annotations', {})
            
            alertname = labels.get('alertname', 'Unknown')
            severity = labels.get('severity', 'info')
            summary = annotations.get('summary', 'No summary')
            description = annotations.get('description', '')
            
            emoji = EMOJI.get(severity, EMOJI['info'])
            if status == 'resolved':
                emoji = EMOJI['resolved']
            
            message = (
                f"{emoji} *{alertname}*\n"
                f"*Severity:* {severity}\n"
                f"*Status:* {status}\n\n"
                f"{summary}\n"
            )
            
            if description:
                message += f"\n_{description}_"
            
            # Отправка в Telegram
            bot_token = BOT_TOKEN
            chat_id = CHAT_ID
            url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
            
            requests.post(url, json={
                'chat_id': chat_id,
                'text': message,
                'parse_mode': 'Markdown'
            })
        
        return web.Response(text='OK')
    except Exception as e:
        logger.error(f"Error handling alert: {e}")
        return web.Response(text='Error', status=500)

def main():
    """Запуск бота"""
    # Telegram Bot
    application = Application.builder().token(BOT_TOKEN).build()
    
    # Регистрация команд
    application.add_handler(CommandHandler("start", start))
    application.add_handler(CommandHandler("status", status))
    application.add_handler(CommandHandler("metrics", metrics))
    application.add_handler(CommandHandler("cpu", cpu))
    application.add_handler(CommandHandler("memory", memory))
    application.add_handler(CommandHandler("disk", disk))
    application.add_handler(CommandHandler("containers", containers))
    application.add_handler(CommandHandler("alerts", alerts))
    application.add_handler(CommandHandler("help", help_command))
    
    # Webhook сервер для AlertManager
    app = web.Application()
    app.router.add_post('/alert', handle_alert)
    app.router.add_post('/alert/critical', handle_alert)
    
    # Запуск
    logger.info("Starting GoCart Monitoring Bot...")
    
    # Запуск webhook сервера в отдельном потоке
    web.run_app(app, host='0.0.0.0', port=8000)
    
    # Запуск Telegram бота
    application.run_polling()

if __name__ == '__main__':
    main()
