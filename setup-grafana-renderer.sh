#!/bin/bash

echo "🚀 Установка Grafana Image Renderer"
echo "===================================="
echo ""

# Цвета для вывода
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Шаг 1: Остановить Grafana
echo "1️⃣ Остановка Grafana..."
docker stop gocart_grafana 2>/dev/null || true
echo -e "${GREEN}✅ Grafana остановлен${NC}"
echo ""

# Шаг 2: Запустить Grafana Renderer
echo "2️⃣ Запуск Grafana Image Renderer..."
echo "   (Это может занять несколько минут при первом запуске)"
docker-compose up -d grafana-renderer

# Подождать пока образ скачается и контейнер запустится
echo "   Ожидание запуска renderer..."
for i in {1..60}; do
    if docker ps | grep -q "gocart_grafana_renderer"; then
        echo -e "${GREEN}✅ Renderer запущен${NC}"
        break
    fi
    echo -n "."
    sleep 2
done
echo ""

# Шаг 3: Запустить Grafana с новой конфигурацией
echo "3️⃣ Запуск Grafana с renderer..."
docker-compose up -d grafana

# Подождать пока Grafana запустится
echo "   Ожидание запуска Grafana..."
sleep 10

# Проверить статус
if docker ps | grep -q "gocart_grafana"; then
    echo -e "${GREEN}✅ Grafana запущен${NC}"
else
    echo -e "${RED}❌ Ошибка запуска Grafana${NC}"
    exit 1
fi
echo ""

# Шаг 4: Проверка renderer
echo "4️⃣ Проверка Grafana Renderer..."
sleep 5

RENDERER_STATUS=$(curl -s http://localhost:8085/ 2>/dev/null)
if echo "$RENDERER_STATUS" | grep -q "ok"; then
    echo -e "${GREEN}✅ Renderer работает (http://localhost:8085)${NC}"
else
    echo -e "${YELLOW}⚠️  Renderer еще запускается, подождите 30 секунд${NC}"
fi
echo ""

# Шаг 5: Проверка Grafana
echo "5️⃣ Проверка Grafana..."
GRAFANA_STATUS=$(curl -s http://localhost:3001/api/health 2>/dev/null)
if echo "$GRAFANA_STATUS" | grep -q "ok"; then
    echo -e "${GREEN}✅ Grafana работает (http://localhost:3001)${NC}"
else
    echo -e "${RED}❌ Grafana не отвечает${NC}"
    exit 1
fi
echo ""

# Шаг 6: Проверка интеграции
echo "6️⃣ Проверка интеграции renderer с Grafana..."
sleep 5

RENDERING_CONFIG=$(curl -s -u admin:admin2747 "http://localhost:3001/api/admin/settings" 2>/dev/null | grep -A 2 "rendering")
if echo "$RENDERING_CONFIG" | grep -q "grafana-renderer"; then
    echo -e "${GREEN}✅ Renderer интегрирован с Grafana${NC}"
else
    echo -e "${YELLOW}⚠️  Интеграция настраивается...${NC}"
fi
echo ""

# Шаг 7: Импорт dashboard (если еще не импортирован)
echo "7️⃣ Проверка dashboard..."
DASHBOARDS=$(curl -s -u admin:admin2747 "http://localhost:3001/api/search?type=dash-db" 2>/dev/null)
if echo "$DASHBOARDS" | grep -q "gocart"; then
    echo -e "${GREEN}✅ Dashboard уже импортирован${NC}"
    DASHBOARD_UID=$(echo "$DASHBOARDS" | grep -o '"uid":"[^"]*"' | head -1 | cut -d'"' -f4)
    echo "   Dashboard UID: $DASHBOARD_UID"
else
    echo "   Импорт dashboard..."
    curl -X POST http://localhost:3001/api/dashboards/db \
      -u admin:admin2747 \
      -H 'Content-Type: application/json' \
      -d @monitoring/grafana/dashboards/gocart-overview.json \
      -s > /dev/null 2>&1
    
    sleep 2
    DASHBOARDS=$(curl -s -u admin:admin2747 "http://localhost:3001/api/search?type=dash-db" 2>/dev/null)
    DASHBOARD_UID=$(echo "$DASHBOARDS" | grep -o '"uid":"[^"]*"' | head -1 | cut -d'"' -f4)
    echo -e "${GREEN}✅ Dashboard импортирован${NC}"
    echo "   Dashboard UID: $DASHBOARD_UID"
fi
echo ""

# Шаг 8: Тест рендеринга
echo "8️⃣ Тест рендеринга изображения..."
if [ -n "$DASHBOARD_UID" ]; then
    echo "   Рендеринг панели..."
    curl -s -u admin:admin2747 \
      "http://localhost:3001/render/d-solo/$DASHBOARD_UID/gocart-overview?orgId=1&panelId=2&width=1000&height=500&theme=dark&from=now-1h&to=now" \
      --output /tmp/grafana-render-test.png 2>/dev/null
    
    # Проверить файл
    if file /tmp/grafana-render-test.png | grep -q "PNG"; then
        echo -e "${GREEN}✅ Рендеринг работает!${NC}"
        echo "   Изображение сохранено: /tmp/grafana-render-test.png"
        ls -lh /tmp/grafana-render-test.png
    else
        echo -e "${YELLOW}⚠️  Рендеринг еще не готов${NC}"
        echo "   Renderer может потребовать еще 1-2 минуты для полной инициализации"
        echo "   Попробуйте запустить тест позже: ./test-grafana-render.sh"
    fi
else
    echo -e "${RED}❌ Dashboard UID не найден${NC}"
fi
echo ""

# Итоговая информация
echo "=================================="
echo "✅ Установка завершена!"
echo "=================================="
echo ""
echo "📊 Информация о сервисах:"
echo "   Grafana:         http://localhost:3001"
echo "   Renderer:        http://localhost:8085"
echo "   Username:        admin"
echo "   Password:        admin2747"
if [ -n "$DASHBOARD_UID" ]; then
    echo "   Dashboard UID:   $DASHBOARD_UID"
fi
echo ""
echo "🧪 Тестирование:"
echo "   ./test-grafana-render.sh"
echo ""
echo "📚 Документация:"
echo "   GRAFANA_RENDER_SOLUTION.md"
echo "   TELEGRAM_GRAFANA_N8N_INTEGRATION.md"
echo ""
echo "🔄 Если рендеринг не работает сразу:"
echo "   1. Подождите 1-2 минуты"
echo "   2. Запустите: ./test-grafana-render.sh"
echo "   3. Проверьте логи: docker logs gocart_grafana_renderer"
echo ""
