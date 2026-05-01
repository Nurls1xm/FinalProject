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
GOCART_APP_URL = os.getenv('GOCART_APP_URL', 'http://app:3000')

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
        "📊 *Системные метрики:*\n"
        "/status - Статус всех сервисов\n"
        "/metrics - Текущие метрики\n"
        "/cpu - Загрузка CPU\n"
        "/memory - Использование памяти\n"
        "/disk - Использование диска\n"
        "/containers - Статус контейнеров\n"
        "/alerts - Активные алерты\n\n"
        "🌐 *Метрики сайта:*\n"
        "/website - Общая статистика сайта\n"
        "/orders - Статистика заказов\n"
        "/revenue - Выручка\n"
        "/errors - Ошибки приложения\n"
        "/users - Активные пользователи\n"
        "/pages - Просмотры страниц\n\n"
        "/help - Помощь",
        parse_mode='Markdown'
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
        "📊 *Системные команды:*\n"
        "/status - Статус всех сервисов\n"
        "/metrics - Текущие метрики (CPU, RAM, Disk)\n"
        "/cpu - Загрузка процессора\n"
        "/memory - Использование памяти\n"
        "/disk - Свободное место на диске\n"
        "/containers - Статус Docker контейнеров\n"
        "/alerts - Активные алерты\n\n"
        "🌐 *Команды сайта:*\n"
        "/website - Общая статистика сайта\n"
        "/orders - Статистика заказов и выручка\n"
        "/revenue - Детальная информация о выручке\n"
        "/errors - Ошибки и проблемы приложения\n"
        "/users - Активные пользователи\n"
        "/pages - Просмотры страниц\n\n"
        "*Автоматические уведомления:*\n"
        "Бот автоматически отправляет уведомления при:\n"
        "• Высокой загрузке CPU (>80%)\n"
        "• Высоком использовании памяти (>85%)\n"
        "• Малом свободном месте (<15%)\n"
        "• Недоступности сервисов\n"
        "• Ошибках в приложении\n"
        "• Новых заказах на сайте\n",
        parse_mode='Markdown'
    )

async def website(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Команда /website - общая статистика сайта"""
    try:
        response = requests.get(f'{GOCART_APP_URL}/api/metrics?format=json')
        data = response.json()
        
        total_requests = data['requests']['total']
        success_rate = (data['requests']['success'] / total_requests * 100) if total_requests > 0 else 0
        error_rate = (data['requests']['errors'] / total_requests * 100) if total_requests > 0 else 0
        rpm = data['requests']['lastMinute'].__len__() if isinstance(data['requests'].get('lastMinute'), list) else 0
        
        message = (
            f"🌐 *Статистика сайта GoCart:*\n\n"
            f"📊 *Запросы:*\n"
            f"• Всего: {total_requests}\n"
            f"• Успешных: {data['requests']['success']} ({success_rate:.1f}%)\n"
            f"• Ошибок: {data['requests']['errors']} ({error_rate:.1f}%)\n"
            f"• В минуту: {rpm}\n\n"
            f"👥 *Пользователи:*\n"
            f"• Активных: {data['users']['active']}\n"
            f"• Всего: {data['users']['total']}\n\n"
            f"🛒 *Заказы:*\n"
            f"• Всего: {data['orders']['total']}\n"
            f"• В обработке: {data['orders']['pending']}\n"
            f"• Завершено: {data['orders']['completed']}\n"
            f"• Выручка: {data['orders']['revenue']:,.0f}₸\n"
        )
        
        await update.message.reply_text(message, parse_mode='Markdown')
    except Exception as e:
        logger.error(f"Error in website command: {e}")
        await update.message.reply_text("❌ Ошибка получения статистики сайта")

async def orders(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Команда /orders - статистика заказов"""
    try:
        response = requests.get(f'{GOCART_APP_URL}/api/metrics?format=json')
        data = response.json()
        
        orders_data = data['orders']
        completion_rate = (orders_data['completed'] / orders_data['total'] * 100) if orders_data['total'] > 0 else 0
        avg_order = orders_data['revenue'] / orders_data['completed'] if orders_data['completed'] > 0 else 0
        
        message = (
            f"🛒 *Статистика заказов:*\n\n"
            f"📦 *Заказы:*\n"
            f"• Всего: {orders_data['total']}\n"
            f"• В обработке: {orders_data['pending']}\n"
            f"• Завершено: {orders_data['completed']}\n"
            f"• Процент завершения: {completion_rate:.1f}%\n\n"
            f"💰 *Финансы:*\n"
            f"• Общая выручка: {orders_data['revenue']:,.0f}₸\n"
            f"• Средний чек: {avg_order:,.0f}₸\n"
        )
        
        await update.message.reply_text(message, parse_mode='Markdown')
    except Exception as e:
        logger.error(f"Error in orders command: {e}")
        await update.message.reply_text("❌ Ошибка получения статистики заказов")

async def revenue(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Команда /revenue - выручка"""
    try:
        response = requests.get(f'{GOCART_APP_URL}/api/metrics?format=json')
        data = response.json()
        
        revenue = data['orders']['revenue']
        completed = data['orders']['completed']
        avg_order = revenue / completed if completed > 0 else 0
        
        emoji = '🟢' if revenue > 1000000 else '🟡' if revenue > 500000 else '🔴'
        
        message = (
            f"{emoji} *Выручка GoCart:*\n\n"
            f"💰 *Общая выручка:* {revenue:,.0f}₸\n"
            f"📦 *Завершенных заказов:* {completed}\n"
            f"💳 *Средний чек:* {avg_order:,.0f}₸\n"
        )
        
        await update.message.reply_text(message, parse_mode='Markdown')
    except Exception as e:
        logger.error(f"Error in revenue command: {e}")
        await update.message.reply_text("❌ Ошибка получения данных о выручке")

async def errors(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Команда /errors - ошибки приложения"""
    try:
        response = requests.get(f'{GOCART_APP_URL}/api/metrics?format=json')
        data = response.json()
        
        total_requests = data['requests']['total']
        errors_count = data['requests']['errors']
        error_rate = (errors_count / total_requests * 100) if total_requests > 0 else 0
        
        emoji = '🔴' if error_rate > 5 else '🟡' if error_rate > 1 else '🟢'
        
        message = (
            f"{emoji} *Ошибки приложения:*\n\n"
            f"❌ *Всего ошибок:* {errors_count}\n"
            f"📊 *Процент ошибок:* {error_rate:.2f}%\n"
            f"✅ *Успешных запросов:* {data['requests']['success']}\n"
            f"📈 *Всего запросов:* {total_requests}\n"
        )
        
        if error_rate > 5:
            message += "\n⚠️ *Внимание!* Высокий процент ошибок!"
        elif error_rate < 1:
            message += "\n✅ Приложение работает стабильно"
        
        await update.message.reply_text(message, parse_mode='Markdown')
    except Exception as e:
        logger.error(f"Error in errors command: {e}")
        await update.message.reply_text("❌ Ошибка получения данных об ошибках")

async def users(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Команда /users - активные пользователи"""
    try:
        response = requests.get(f'{GOCART_APP_URL}/api/metrics?format=json')
        data = response.json()
        
        active = data['users']['active']
        total = data['users']['total']
        
        message = (
            f"👥 *Пользователи GoCart:*\n\n"
            f"🟢 *Активных сейчас:* {active}\n"
            f"📊 *Всего зарегистрировано:* {total}\n"
        )
        
        await update.message.reply_text(message, parse_mode='Markdown')
    except Exception as e:
        logger.error(f"Error in users command: {e}")
        await update.message.reply_text("❌ Ошибка получения данных о пользователях")

async def pages(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Команда /pages - просмотры страниц"""
    try:
        response = requests.get(f'{GOCART_APP_URL}/api/metrics?format=json')
        data = response.json()
        
        pages_data = data['pages']
        total_views = sum(pages_data.values())
        
        message = (
            f"📄 *Просмотры страниц:*\n\n"
            f"🏠 Главная: {pages_data['home']}\n"
            f"🛍️ Магазин: {pages_data['shop']}\n"
            f"🛒 Корзина: {pages_data['cart']}\n"
            f"📦 Товары: {pages_data['product']}\n\n"
            f"📊 *Всего просмотров:* {total_views}\n"
        )
        
        await update.message.reply_text(message, parse_mode='Markdown')
    except Exception as e:
        logger.error(f"Error in pages command: {e}")
        await update.message.reply_text("❌ Ошибка получения данных о просмотрах")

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
    
    # Команды для мониторинга сайта
    application.add_handler(CommandHandler("website", website))
    application.add_handler(CommandHandler("orders", orders))
    application.add_handler(CommandHandler("revenue", revenue))
    application.add_handler(CommandHandler("errors", errors))
    application.add_handler(CommandHandler("users", users))
    application.add_handler(CommandHandler("pages", pages))
    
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
