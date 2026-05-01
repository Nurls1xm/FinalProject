#!/bin/bash

echo "🧪 Тестирование упрощённого n8n Workflow"
echo "========================================"
echo ""

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Тест 1: Health check
echo -e "${YELLOW}Тест 1: Health Check (Telegram)${NC}"
curl -X POST "http://localhost:5679/webhook/telegram" \
  -H "Content-Type: application/json" \
  -d '{
    "message": {
      "text": "/health",
      "chat": {"id": 1046597510}
    }
  }'
echo -e "\n"

sleep 2

# Тест 2: Новый заказ
echo -e "${YELLOW}Тест 2: Новый заказ${NC}"
curl -X POST "http://localhost:5679/webhook/order" \
  -H "Content-Type: application/json" \
  -d '{
    "body": {
      "order": {
        "id": "TEST-'$(date +%s)'",
        "userId": "user123",
        "total": 25000,
        "customer": {
          "name": "Айдос Тестов",
          "phone": "+77001234567"
        }
      }
    }
  }'
echo -e "\n"

sleep 2

# Тест 3: Alert
echo -e "${YELLOW}Тест 3: Alert${NC}"
curl -X POST "http://localhost:5679/webhook/alert" \
  -H "Content-Type: application/json" \
  -d '{
    "body": {
      "alerts": [{
        "labels": {
          "alertname": "HighCPU",
          "severity": "warning"
        },
        "annotations": {
          "description": "CPU usage is high"
        }
      }]
    }
  }'
echo -e "\n"

echo -e "${GREEN}✅ Тесты завершены!${NC}"
echo ""
echo "📱 Проверьте Telegram бот - должны прийти 3 сообщения"
echo "🔍 Executions: http://localhost:5679/executions"
