#!/bin/bash

echo "🧪 Тестирование n8n Workflow для GoCart"
echo "========================================"
echo ""

# Цвета для вывода
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

WEBHOOK_URL="http://localhost:5679/webhook/gocart-webhook"

# Тест 1: Новый заказ
echo -e "${YELLOW}Тест 1: Отправка нового заказа${NC}"
echo "--------------------------------"
curl -X POST "$WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "order",
    "order": {
      "id": "TEST-'$(date +%s)'",
      "userId": "user123",
      "total": 15000,
      "customer": {
        "name": "Тестовый Клиент",
        "phone": "+77001234567"
      },
      "items": [
        {
          "name": "Тестовый товар 1",
          "quantity": 2,
          "price": 5000
        },
        {
          "name": "Тестовый товар 2",
          "quantity": 1,
          "price": 5000
        }
      ]
    }
  }'
echo ""
echo ""

# Тест 2: Telegram команда /health
echo -e "${YELLOW}Тест 2: Команда /health${NC}"
echo "--------------------------------"
curl -X POST "$WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "telegram",
    "message": {
      "text": "/health",
      "chat": {
        "id": 1046597510
      }
    }
  }'
echo ""
echo ""

# Тест 3: Telegram команда /help
echo -e "${YELLOW}Тест 3: Команда /help${NC}"
echo "--------------------------------"
curl -X POST "$WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "telegram",
    "message": {
      "text": "/help",
      "chat": {
        "id": 1046597510
      }
    }
  }'
echo ""
echo ""

# Тест 4: Critical Alert
echo -e "${YELLOW}Тест 4: Critical Alert${NC}"
echo "--------------------------------"
curl -X POST "$WEBHOOK_URL" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "alert",
    "alerts": [
      {
        "labels": {
          "alertname": "TestAlert",
          "severity": "critical",
          "instance": "test-server:9090"
        },
        "annotations": {
          "description": "Это тестовый критический алерт"
        }
      }
    ]
  }'
echo ""
echo ""

echo -e "${GREEN}✅ Все тесты отправлены!${NC}"
echo ""
echo "📊 Проверьте:"
echo "  1. Telegram бот должен отправить 4 сообщения"
echo "  2. В n8n → Executions должны появиться 4 выполнения"
echo "  3. В PostgreSQL должен появиться тестовый заказ"
echo ""
echo "🔍 Просмотр executions: http://localhost:5679/executions"
