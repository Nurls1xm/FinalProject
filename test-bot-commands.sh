#!/bin/bash

echo "🧪 Тестирование Telegram Bot команд"
echo "===================================="
echo ""

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Проверка статуса бота
echo -e "${BLUE}📊 Статус бота:${NC}"
pm2 status gocart-bot
echo ""

# Проверка API endpoint
echo -e "${YELLOW}🔍 Тест 1: Проверка API endpoint${NC}"
echo "GET http://localhost:3000/api/health/containers"
curl -s http://localhost:3000/api/health/containers | head -c 200
echo "..."
echo ""
echo ""

# Проверка логов бота
echo -e "${YELLOW}📋 Тест 2: Последние логи бота${NC}"
pm2 logs gocart-bot --lines 15 --nostream
echo ""

# Инструкции для ручного теста
echo -e "${GREEN}✅ Автоматические тесты завершены!${NC}"
echo ""
echo -e "${BLUE}📱 Ручной тест в Telegram:${NC}"
echo "1. Откройте бот @gocartadminbot"
echo "2. Отправьте команду: /health"
echo "3. Должно прийти сообщение со списком контейнеров"
echo ""
echo "Команды для тестирования:"
echo "  /start  - приветствие"
echo "  /help   - список команд"
echo "  /health - статус контейнеров"
echo "  /status - статус контейнеров"
echo ""
echo -e "${GREEN}🎯 Если все работает - бот исправлен на 100%!${NC}"
