#!/bin/bash

echo "🧪 Тестирование n8n Workflow для GoCart"
echo "========================================"
echo ""

# Цвета
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Проверка что n8n работает
echo -e "${BLUE}Проверка n8n...${NC}"
if curl -s http://localhost:5679/healthz | grep -q "ok"; then
    echo -e "${GREEN}✅ n8n работает${NC}"
else
    echo -e "${RED}❌ n8n не работает${NC}"
    exit 1
fi
echo ""

# Тест 1: Telegram Health Check
echo -e "${YELLOW}Тест 1: Telegram /health команда${NC}"
echo "Отправка запроса на /webhook/telegram..."
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "http://localhost:5679/webhook/telegram" \
  -H "Content-Type: application/json" \
  -d '{
    "message": {
      "text": "/health",
      "chat": {"id": 1046597510}
    }
  }')

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)

if [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✅ Успешно (HTTP $HTTP_CODE)${NC}"
    echo "Ответ: $BODY"
else
    echo -e "${RED}❌ Ошибка (HTTP $HTTP_CODE)${NC}"
    echo "Ответ: $BODY"
fi
echo ""
sleep 2

# Тест 2: Новый заказ
echo -e "${YELLOW}Тест 2: Новый заказ${NC}"
echo "Отправка заказа на /webhook/order..."
ORDER_ID="TEST-$(date +%s)"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "http://localhost:5679/webhook/order" \
  -H "Content-Type: application/json" \
  -d '{
    "body": {
      "order": {
        "id": "'$ORDER_ID'",
        "userId": "user123",
        "total": 25000,
        "customer": {
          "name": "Айдос Тестов",
          "phone": "+77001234567"
        }
      }
    }
  }')

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)

if [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✅ Успешно (HTTP $HTTP_CODE)${NC}"
    echo "Ответ: $BODY"
    echo "ID заказа: $ORDER_ID"
else
    echo -e "${RED}❌ Ошибка (HTTP $HTTP_CODE)${NC}"
    echo "Ответ: $BODY"
fi
echo ""
sleep 2

# Тест 3: Alert
echo -e "${YELLOW}Тест 3: Тестовый алерт${NC}"
echo "Отправка алерта на /webhook/alert..."
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "http://localhost:5679/webhook/alert" \
  -H "Content-Type: application/json" \
  -d '{
    "body": {
      "alerts": [{
        "labels": {
          "alertname": "TestAlert",
          "severity": "warning"
        },
        "annotations": {
          "summary": "🧪 Тестовый алерт",
          "description": "Это тестовое сообщение из скрипта проверки"
        }
      }]
    }
  }')

HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | head -n-1)

if [ "$HTTP_CODE" = "200" ]; then
    echo -e "${GREEN}✅ Успешно (HTTP $HTTP_CODE)${NC}"
    echo "Ответ: $BODY"
else
    echo -e "${RED}❌ Ошибка (HTTP $HTTP_CODE)${NC}"
    echo "Ответ: $BODY"
fi
echo ""

# Итоги
echo "========================================"
echo -e "${GREEN}✅ Тесты завершены!${NC}"
echo ""
echo "📱 Проверьте Telegram бот - должны прийти 3 сообщения:"
echo "   1. Статус контейнеров (от /health)"
echo "   2. Уведомление о новом заказе"
echo "   3. Тестовый алерт"
echo ""
echo "🔍 Проверьте executions в n8n:"
echo "   http://localhost:5679/executions"
echo ""
echo "📊 Проверьте заказ в базе данных:"
echo "   psql -U gocart_user -d gocart_db -p 5433 -c \"SELECT * FROM orders WHERE id='$ORDER_ID';\""
