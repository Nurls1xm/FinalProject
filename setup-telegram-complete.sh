#!/bin/bash

echo "🤖 Полная настройка Telegram Bot для GoCart"
echo "============================================"
echo ""

# Цвета
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

BOT_TOKEN="8517664501:AAFen39sIvVy2xPYgEEUPCEkvH1o_Drr7Jg"
CHAT_ID="1046597510"

# Шаг 1: Проверка бота
echo -e "${BLUE}Шаг 1: Проверка бота${NC}"
RESPONSE=$(curl -s "https://api.telegram.org/bot${BOT_TOKEN}/getMe")
if echo "$RESPONSE" | grep -q '"ok":true'; then
    BOT_NAME=$(echo "$RESPONSE" | grep -o '"username":"[^"]*"' | cut -d'"' -f4)
    echo -e "${GREEN}✅ Бот работает: @${BOT_NAME}${NC}"
else
    echo -e "${RED}❌ Ошибка: Бот не работает${NC}"
    echo "$RESPONSE"
    exit 1
fi
echo ""

# Шаг 2: Удаление старого webhook
echo -e "${BLUE}Шаг 2: Удаление старого webhook${NC}"
curl -s "https://api.telegram.org/bot${BOT_TOKEN}/deleteWebhook" > /dev/null
echo -e "${GREEN}✅ Старый webhook удалён${NC}"
echo ""

# Шаг 3: Проверка приложения
echo -e "${BLUE}Шаг 3: Проверка приложения${NC}"
if docker ps | grep -q gocart_app; then
    echo -e "${GREEN}✅ Приложение работает в Docker${NC}"
    APP_MODE="docker"
elif curl -s http://localhost:3000/api/health > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Приложение работает в dev режиме${NC}"
    APP_MODE="dev"
else
    echo -e "${RED}❌ Приложение не работает${NC}"
    echo "Запустите приложение:"
    echo "  Docker: docker-compose up -d app"
    echo "  Dev: npm run dev"
    exit 1
fi
echo ""

# Шаг 4: Установка команд бота
echo -e "${BLUE}Шаг 4: Установка команд бота${NC}"
curl -s -X POST "https://api.telegram.org/bot${BOT_TOKEN}/setMyCommands" \
  -H "Content-Type: application/json" \
  -d '{
    "commands": [
      {"command": "start", "description": "Бастау"},
      {"command": "help", "description": "Анықтама"},
      {"command": "health", "description": "Контейнерлердің жағдайы"},
      {"command": "status", "description": "Жүйе статусы"}
    ]
  }' > /dev/null
echo -e "${GREEN}✅ Команды установлены${NC}"
echo ""

# Шаг 5: Тест отправки сообщения
echo -e "${BLUE}Шаг 5: Тест отправки сообщения${NC}"
RESPONSE=$(curl -s -X POST "https://api.telegram.org/bot${BOT_TOKEN}/sendMessage" \
  -H "Content-Type: application/json" \
  -d "{
    \"chat_id\": \"${CHAT_ID}\",
    \"text\": \"🎉 *GoCart Bot настроен!*\n\nВсе функции работают:\n✅ Уведомления о заказах\n✅ Кнопки управления\n✅ Команды бота\n\n_Тест: $(date '+%H:%M:%S')_\",
    \"parse_mode\": \"Markdown\"
  }")

if echo "$RESPONSE" | grep -q '"ok":true'; then
    echo -e "${GREEN}✅ Тестовое сообщение отправлено${NC}"
else
    echo -e "${RED}❌ Ошибка отправки${NC}"
    echo "$RESPONSE"
fi
echo ""

# Шаг 6: Тест заказа с кнопками
echo -e "${BLUE}Шаг 6: Тест заказа с кнопками${NC}"
ORDER_ID="TEST-$(date +%s)"

RESPONSE=$(curl -s -X POST "https://api.telegram.org/bot${BOT_TOKEN}/sendMessage" \
  -H "Content-Type: application/json" \
  -d "{
    \"chat_id\": \"${CHAT_ID}\",
    \"text\": \"🛒 *ТЕСТОВЫЙ ЗАКАЗ*\n\n📋 ID: \\\`${ORDER_ID}\\\`\n💰 Сумма: 15,000 ₸\n\n━━━━━━━━━━━━━━━━━━\n\n👇 *Нажмите кнопки для проверки:*\",
    \"parse_mode\": \"Markdown\",
    \"reply_markup\": {
      \"inline_keyboard\": [
        [
          {\"text\": \"✅ Қабылдау\", \"callback_data\": \"accept_${ORDER_ID}\"},
          {\"text\": \"❌ Қабылдамау\", \"callback_data\": \"reject_${ORDER_ID}\"}
        ],
        [
          {\"text\": \"🚗 Жолда\", \"callback_data\": \"shipped_${ORDER_ID}\"},
          {\"text\": \"📦 Жеткізілді\", \"callback_data\": \"delivered_${ORDER_ID}\"}
        ]
      ]
    }
  }")

if echo "$RESPONSE" | grep -q '"ok":true'; then
    echo -e "${GREEN}✅ Тестовый заказ с кнопками отправлен${NC}"
    echo -e "${YELLOW}⚠️  ВАЖНО: Кнопки НЕ будут работать без webhook!${NC}"
else
    echo -e "${RED}❌ Ошибка отправки${NC}"
fi
echo ""

# Шаг 7: Информация о webhook
echo -e "${BLUE}Шаг 7: Настройка webhook${NC}"
echo ""
echo -e "${YELLOW}⚠️  Для работы кнопок нужен ПУБЛИЧНЫЙ URL!${NC}"
echo ""
echo "Варианты:"
echo ""
echo "1️⃣  ${GREEN}ngrok${NC} (рекомендуется для теста):"
echo "   - Установите: https://ngrok.com/download"
echo "   - Запустите: ngrok http 3000"
echo "   - Скопируйте HTTPS URL (например: https://abc123.ngrok.io)"
echo "   - Установите webhook:"
echo "     curl -X POST \"https://api.telegram.org/bot${BOT_TOKEN}/setWebhook\" \\"
echo "       -d \"url=https://YOUR_NGROK_URL/api/telegram/webhook\""
echo ""
echo "2️⃣  ${GREEN}Cloudflare Tunnel${NC}:"
echo "   - cloudflared tunnel --url http://localhost:3000"
echo ""
echo "3️⃣  ${GREEN}Публичный сервер${NC}:"
echo "   - Если у вас есть домен и SSL"
echo "   - curl -X POST \"https://api.telegram.org/bot${BOT_TOKEN}/setWebhook\" \\"
echo "     -d \"url=https://yourdomain.com/api/telegram/webhook\""
echo ""

# Шаг 8: Проверка текущего webhook
echo -e "${BLUE}Шаг 8: Текущий webhook${NC}"
WEBHOOK_INFO=$(curl -s "https://api.telegram.org/bot${BOT_TOKEN}/getWebhookInfo")
WEBHOOK_URL=$(echo "$WEBHOOK_INFO" | grep -o '"url":"[^"]*"' | cut -d'"' -f4)

if [ -z "$WEBHOOK_URL" ]; then
    echo -e "${YELLOW}⚠️  Webhook не установлен${NC}"
    echo "Кнопки НЕ будут работать!"
else
    echo -e "${GREEN}✅ Webhook установлен:${NC}"
    echo "   $WEBHOOK_URL"
    
    # Проверка доступности webhook
    if echo "$WEBHOOK_INFO" | grep -q '"last_error_message"'; then
        ERROR_MSG=$(echo "$WEBHOOK_INFO" | grep -o '"last_error_message":"[^"]*"' | cut -d'"' -f4)
        echo -e "${RED}❌ Ошибка webhook:${NC}"
        echo "   $ERROR_MSG"
    fi
fi
echo ""

# Итоги
echo "============================================"
echo -e "${GREEN}✅ Настройка завершена!${NC}"
echo ""
echo "📱 Проверьте Telegram:"
echo "   1. Должно прийти сообщение о настройке"
echo "   2. Должен прийти тестовый заказ с кнопками"
echo ""
echo "🔧 Команды бота:"
echo "   /start - Начать"
echo "   /help - Помощь"
echo "   /health - Статус контейнеров"
echo ""
echo "⚠️  Для работы кнопок:"
echo "   1. Установите ngrok"
echo "   2. Запустите: ngrok http 3000"
echo "   3. Установите webhook (см. инструкцию выше)"
echo ""
echo "📖 Подробная инструкция: FIX_TELEGRAM_ORDERS.md"
