#!/bin/bash

echo "🧪 Тестирование Telegram уведомлений о заказах"
echo "=============================================="
echo ""

# Цвета
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Проверка переменных окружения
echo -e "${YELLOW}Проверка переменных окружения...${NC}"
if grep -q "TELEGRAM_BOT_TOKEN" .env && grep -q "TELEGRAM_CHAT_ID" .env; then
    echo -e "${GREEN}✅ Переменные найдены в .env${NC}"
    source .env
else
    echo -e "${RED}❌ Переменные не найдены в .env${NC}"
    exit 1
fi
echo ""

# Тест 1: Прямая отправка в Telegram API
echo -e "${YELLOW}Тест 1: Прямая отправка в Telegram API${NC}"
echo "Отправка тестового сообщения..."

RESPONSE=$(curl -s -X POST "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage" \
  -H "Content-Type: application/json" \
  -d "{
    \"chat_id\": \"${TELEGRAM_CHAT_ID}\",
    \"text\": \"🧪 Тестовое сообщение от GoCart\\n\\nЭто проверка работы Telegram Bot API\",
    \"parse_mode\": \"Markdown\"
  }")

if echo "$RESPONSE" | grep -q '"ok":true'; then
    echo -e "${GREEN}✅ Сообщение отправлено успешно${NC}"
    echo "Проверьте Telegram!"
else
    echo -e "${RED}❌ Ошибка отправки${NC}"
    echo "Ответ: $RESPONSE"
fi
echo ""
sleep 2

# Тест 2: Создание тестового заказа через API
echo -e "${YELLOW}Тест 2: Создание тестового заказа через API${NC}"
echo "Отправка POST запроса на /api/orders..."

ORDER_ID="TEST-$(date +%s)"

RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "http://localhost:3000/api/orders" \
  -H "Content-Type: application/json" \
  -d "{
    \"userId\": \"test-user-123\",
    \"storeId\": \"test-store-123\",
    \"addressId\": \"test-address-123\",
    \"paymentMethod\": \"COD\",
    \"total\": 15000,
    \"comment\": \"Тестовый заказ для проверки Telegram уведомлений\",
    \"items\": [
      {
        \"productId\": \"test-product-1\",
        \"quantity\": 2,
        \"price\": 5000,
        \"product\": {
          \"id\": \"test-product-1\",
          \"name\": \"Тестовый товар 1\",
          \"images\": [\"/assets/product_img1.png\"]
        }
      },
      {
        \"productId\": \"test-product-2\",
        \"quantity\": 1,
        \"price\": 5000,
        \"product\": {
          \"id\": \"test-product-2\",
          \"name\": \"Тестовый товар 2\",
          \"images\": [\"/assets/product_img2.png\"]
        }
      }
    ]
  }")

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)

if [ "$HTTP_CODE" = "201" ]; then
    echo -e "${GREEN}✅ Заказ создан (HTTP $HTTP_CODE)${NC}"
    echo "Ответ: $BODY"
    echo ""
    echo -e "${GREEN}📱 Проверьте Telegram - должно прийти уведомление о заказе!${NC}"
else
    echo -e "${RED}❌ Ошибка создания заказа (HTTP $HTTP_CODE)${NC}"
    echo "Ответ: $BODY"
fi
echo ""

# Тест 3: Проверка логов приложения
echo -e "${YELLOW}Тест 3: Проверка логов приложения${NC}"
echo "Последние 20 строк логов (ищем Telegram):"
echo "---"
docker logs gocart_app --tail 20 2>&1 | grep -i "telegram\|хабарлама\|notification" || echo "Логи не найдены"
echo "---"
echo ""

# Итоги
echo "=============================================="
echo -e "${GREEN}✅ Тесты завершены!${NC}"
echo ""
echo "📱 Проверьте Telegram бот:"
echo "   1. Должно прийти тестовое сообщение"
echo "   2. Должно прийти уведомление о заказе с кнопками"
echo ""
echo "🔍 Если сообщения не пришли:"
echo "   1. Проверьте логи: docker logs gocart_app --tail 50"
echo "   2. Проверьте что приложение запущено: docker ps | grep gocart_app"
echo "   3. Проверьте переменные окружения в контейнере:"
echo "      docker exec gocart_app env | grep TELEGRAM"
