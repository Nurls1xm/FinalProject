#!/bin/bash

# GoCart Monitoring Setup
# Модуль 7: Наблюдаемость (11 баллов)

echo "📊 GoCart Monitoring Setup"
echo "=========================="
echo ""

# Проверка Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker не установлен"
    exit 1
fi

# Проверка переменных окружения
if [ -z "$TELEGRAM_BOT_TOKEN" ] || [ -z "$TELEGRAM_CHAT_ID" ]; then
    echo "⚠️  Telegram переменные не установлены"
    echo ""
    echo "Создайте Telegram бота:"
    echo "1. Откройте @BotFather в Telegram"
    echo "2. Отправьте /newbot"
    echo "3. Следуйте инструкциям"
    echo "4. Скопируйте токен"
    echo ""
    echo "Получите Chat ID:"
    echo "1. Откройте @userinfobot в Telegram"
    echo "2. Отправьте /start"
    echo "3. Скопируйте ваш ID"
    echo ""
    echo "Добавьте в .env файл:"
    echo "TELEGRAM_BOT_TOKEN=your_bot_token"
    echo "TELEGRAM_CHAT_ID=your_chat_id"
    echo ""
    read -p "Продолжить без Telegram бота? (y/n): " continue
    if [ "$continue" != "y" ]; then
        exit 1
    fi
fi

echo "1️⃣  Остановка существующих контейнеров..."
docker-compose -f docker-compose.monitoring.yml down
echo ""

echo "2️⃣  Создание директорий..."
mkdir -p prometheus grafana/dashboards grafana/provisioning alertmanager telegram-bot
echo ""

echo "3️⃣  Сборка образов..."
docker-compose -f docker-compose.monitoring.yml build
echo ""

echo "4️⃣  Запуск контейнеров..."
docker-compose -f docker-compose.monitoring.yml up -d
echo ""

echo "5️⃣  Ожидание запуска сервисов..."
sleep 10
echo ""

echo "6️⃣  Проверка статуса..."
docker-compose -f docker-compose.monitoring.yml ps
echo ""

echo "✅ Мониторинг успешно запущен!"
echo ""
echo "🌐 Доступные сервисы:"
echo "   - Prometheus: http://localhost:9090"
echo "   - Grafana: http://localhost:3001 (admin/admin2747)"
echo "   - AlertManager: http://localhost:9093"
echo "   - Node Exporter: http://localhost:9100/metrics"
echo "   - cAdvisor: http://localhost:8080"
echo ""
echo "🤖 Telegram Bot:"
echo "   Отправьте /start вашему боту"
echo "   Доступные команды: /status, /metrics, /cpu, /memory, /disk"
echo ""
echo "📝 Полезные команды:"
echo "   - Просмотр логов: docker-compose -f docker-compose.monitoring.yml logs -f"
echo "   - Остановка: docker-compose -f docker-compose.monitoring.yml down"
echo "   - Перезапуск: docker-compose -f docker-compose.monitoring.yml restart"
echo ""
