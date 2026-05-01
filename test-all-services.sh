#!/bin/bash

echo "🧪 Тестирование ВСЕХ сервисов GoCart"
echo "====================================="
echo ""

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

# Счетчики
TOTAL=0
SUCCESS=0
FAILED=0

# Функция для проверки HTTP сервиса
check_http() {
    local name=$1
    local url=$2
    TOTAL=$((TOTAL + 1))
    
    echo -n "Проверка $name... "
    if curl -s -f -m 5 "$url" > /dev/null 2>&1; then
        echo -e "${GREEN}✅ OK${NC}"
        SUCCESS=$((SUCCESS + 1))
    else
        echo -e "${RED}❌ FAILED${NC}"
        FAILED=$((FAILED + 1))
    fi
}

# Функция для проверки порта
check_port() {
    local name=$1
    local port=$2
    TOTAL=$((TOTAL + 1))
    
    echo -n "Проверка $name (порт $port)... "
    if nc -z localhost $port 2>/dev/null; then
        echo -e "${GREEN}✅ OK${NC}"
        SUCCESS=$((SUCCESS + 1))
    else
        echo -e "${RED}❌ FAILED${NC}"
        FAILED=$((FAILED + 1))
    fi
}

echo -e "${BLUE}📊 Основное приложение:${NC}"
check_http "Dev Server" "http://localhost:3000/api/health"
check_http "Docker App" "http://localhost:3002/api/health"
echo ""

echo -e "${BLUE}📈 Мониторинг:${NC}"
check_http "Grafana" "http://localhost:3001/api/health"
check_http "Prometheus" "http://localhost:9090/-/healthy"
check_http "Alertmanager" "http://localhost:9093/-/healthy"
check_http "Node Exporter" "http://localhost:9100/metrics"
check_http "cAdvisor" "http://localhost:8081/healthz"
check_http "PostgreSQL Exporter" "http://localhost:9187/metrics"
check_http "Nginx Exporter" "http://localhost:9113/metrics"
echo ""

echo -e "${BLUE}🔧 Инфраструктура:${NC}"
check_port "Nginx" 8888
check_port "Jenkins" 8082
check_port "n8n" 5679
echo ""

echo -e "${BLUE}🗄️ База данных:${NC}"
check_port "PostgreSQL (локальный)" 5433
check_port "PostgreSQL (Docker)" 5434
echo ""

echo -e "${BLUE}🐳 Docker контейнеры:${NC}"
CONTAINERS=$(docker ps --filter "name=gocart" --format "{{.Names}}" | wc -l)
echo "Запущено контейнеров: $CONTAINERS"
if [ $CONTAINERS -ge 12 ]; then
    echo -e "${GREEN}✅ Все контейнеры работают!${NC}"
    SUCCESS=$((SUCCESS + 1))
else
    echo -e "${YELLOW}⚠️  Запущено меньше контейнеров чем ожидалось${NC}"
    FAILED=$((FAILED + 1))
fi
TOTAL=$((TOTAL + 1))
echo ""

echo -e "${BLUE}🤖 Telegram Bot:${NC}"
if pm2 status gocart-bot | grep -q "online"; then
    echo -e "${GREEN}✅ Telegram Bot работает${NC}"
    SUCCESS=$((SUCCESS + 1))
else
    echo -e "${RED}❌ Telegram Bot не работает${NC}"
    FAILED=$((FAILED + 1))
fi
TOTAL=$((TOTAL + 1))
echo ""

# Итоги
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "${BLUE}📊 ИТОГИ:${NC}"
echo "Всего проверок: $TOTAL"
echo -e "${GREEN}Успешно: $SUCCESS${NC}"
echo -e "${RED}Ошибок: $FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}🎉 ВСЕ СЕРВИСЫ РАБОТАЮТ ИДЕАЛЬНО!${NC}"
    echo ""
    echo "📱 Теперь проверьте Telegram Bot:"
    echo "   Отправьте команду: /health"
    echo "   Должно показать все $CONTAINERS контейнеров"
else
    echo -e "${YELLOW}⚠️  Некоторые сервисы не работают${NC}"
    echo "Проверьте логи: docker-compose logs"
fi

echo ""
echo "🔗 Быстрый доступ:"
echo "   Dev Server:  http://localhost:3000"
echo "   Docker App:  http://localhost:3002"
echo "   Grafana:     http://localhost:3001 (admin/admin2747)"
echo "   Prometheus:  http://localhost:9090"
echo "   Jenkins:     http://localhost:8082"
echo "   n8n:         http://localhost:5679"
echo "   cAdvisor:    http://localhost:8081"
