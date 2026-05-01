#!/bin/bash

# GoCart - Telegram Webhook Setup Script
# Настройка webhook для Telegram бота

set -e

echo "🤖 Настройка Telegram Webhook для GoCart..."

# Проверка переменных окружения
if [ -z "$TELEGRAM_BOT_TOKEN" ]; then
    echo "❌ TELEGRAM_BOT_TOKEN не установлен"
    echo "Загрузка из .env файла..."
    
    if [ -f .env ]; then
        export $(cat .env | grep TELEGRAM_BOT_TOKEN | xargs)
    else
        echo "❌ Файл .env не найден"
        exit 1
    fi
fi

if [ -z "$TELEGRAM_BOT_TOKEN" ]; then
    echo "❌ TELEGRAM_BOT_TOKEN не найден в .env"
    exit 1
fi

echo "✅ Bot Token найден"

# Запрос URL для webhook
echo ""
echo "📝 Введите URL для webhook (например: https://your-domain.com/api/telegram/webhook)"
echo "   Или оставьте пустым для использования ngrok URL"
read -p "Webhook URL: " WEBHOOK_URL

if [ -z "$WEBHOOK_URL" ]; then
    echo ""
    echo "⚠️  Для локальной разработки используйте ngrok:"
    echo "   1. Установите ngrok: https://ngrok.com/"
    echo "   2. Запустите: ngrok http 3000"
    echo "   3. Скопируйте HTTPS URL"
    echo "   4. Запустите этот скрипт снова с URL"
    echo ""
    echo "Пример URL: https://abc123.ngrok.io/api/telegram/webhook"
    exit 0
fi

# Установка webhook
echo ""
echo "🔧 Установка webhook..."

RESPONSE=$(curl -s -X POST "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/setWebhook" \
    -H "Content-Type: application/json" \
    -d "{\"url\": \"${WEBHOOK_URL}\"}")

echo "$RESPONSE"

# Проверка результата
if echo "$RESPONSE" | grep -q '"ok":true'; then
    echo ""
    echo "✅ Webhook успешно установлен!"
    echo "📍 URL: $WEBHOOK_URL"
    
    # Получить информацию о webhook
    echo ""
    echo "📊 Информация о webhook:"
    curl -s "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getWebhookInfo" | jq '.'
    
    echo ""
    echo "🎉 Готово! Теперь бот будет получать обновления через webhook"
    echo ""
    echo "💡 Доступные команды:"
    echo "   /health - Проверка состояния контейнеров"
    echo "   /status - Проверка состояния контейнеров (алиас)"
    echo "   /help   - Список команд"
    echo "   /start  - Начать работу"
else
    echo ""
    echo "❌ Ошибка при установке webhook"
    echo "Проверьте:"
    echo "  - Правильность Bot Token"
    echo "  - Доступность URL"
    echo "  - URL должен быть HTTPS"
fi
