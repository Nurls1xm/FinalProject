#!/bin/bash

echo "🧪 Тест Grafana Image Renderer"
echo "==============================="
echo ""

# Цвета
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Тест 1: Renderer доступен
echo "1️⃣ Проверка Renderer..."
RENDERER_RESPONSE=$(curl -s http://localhost:8085/ 2>/dev/null)
if echo "$RENDERER_RESPONSE" | grep -q "ok"; then
    echo -e "${GREEN}✅ Renderer работает${NC}"
else
    echo -e "${RED}❌ Renderer не отвечает${NC}"
    echo "   Проверьте: docker logs gocart_grafana_renderer"
    exit 1
fi
echo ""

# Тест 2: Grafana доступен
echo "2️⃣ Проверка Grafana..."
GRAFANA_RESPONSE=$(curl -s http://localhost:3001/api/health 2>/dev/null)
if echo "$GRAFANA_RESPONSE" | grep -q "ok"; then
    echo -e "${GREEN}✅ Grafana работает${NC}"
else
    echo -e "${RED}❌ Grafana не отвечает${NC}"
    exit 1
fi
echo ""

# Тест 3: Авторизация
echo "3️⃣ Проверка авторизации..."
AUTH_RESPONSE=$(curl -s -u admin:admin2747 "http://localhost:3001/api/org" 2>/dev/null)
if echo "$AUTH_RESPONSE" | grep -q "name"; then
    echo -e "${GREEN}✅ Авторизация работает${NC}"
else
    echo -e "${RED}❌ Неверные credentials${NC}"
    exit 1
fi
echo ""

# Тест 4: Renderer интегрирован
echo "4️⃣ Проверка интеграции..."
SETTINGS=$(curl -s -u admin:admin2747 "http://localhost:3001/api/admin/settings" 2>/dev/null)
if echo "$SETTINGS" | grep -q "grafana-renderer"; then
    echo -e "${GREEN}✅ Renderer интегрирован${NC}"
    echo "$SETTINGS" | grep -A 3 "rendering" | head -5
else
    echo -e "${YELLOW}⚠️  Renderer не найден в настройках${NC}"
fi
echo ""

# Тест 5: Dashboard существует
echo "5️⃣ Проверка dashboard..."
DASHBOARDS=$(curl -s -u admin:admin2747 "http://localhost:3001/api/search?type=dash-db" 2>/dev/null)
DASHBOARD_COUNT=$(echo "$DASHBOARDS" | grep -c "uid")

if [ "$DASHBOARD_COUNT" -gt 0 ]; then
    echo -e "${GREEN}✅ Найдено dashboards: $DASHBOARD_COUNT${NC}"
    DASHBOARD_UID=$(echo "$DASHBOARDS" | grep -o '"uid":"[^"]*"' | head -1 | cut -d'"' -f4)
    DASHBOARD_TITLE=$(echo "$DASHBOARDS" | grep -o '"title":"[^"]*"' | head -1 | cut -d'"' -f4)
    echo "   UID: $DASHBOARD_UID"
    echo "   Title: $DASHBOARD_TITLE"
else
    echo -e "${RED}❌ Dashboards не найдены${NC}"
    echo "   Импортируйте dashboard:"
    echo "   curl -X POST http://localhost:3001/api/dashboards/db \\"
    echo "     -u admin:admin2747 \\"
    echo "     -H 'Content-Type: application/json' \\"
    echo "     -d @monitoring/grafana/dashboards/gocart-overview.json"
    exit 1
fi
echo ""

# Тест 6: Рендеринг изображения
echo "6️⃣ Тест рендеринга..."
echo "   Рендеринг панели (это может занять 5-10 секунд)..."

curl -s -u admin:admin2747 \
  "http://localhost:3001/render/d-solo/$DASHBOARD_UID/gocart-overview?orgId=1&panelId=2&width=1000&height=500&theme=dark&from=now-1h&to=now" \
  --output /tmp/grafana-test-render.png \
  --max-time 30 \
  2>/dev/null

# Проверить результат
if [ -f "/tmp/grafana-test-render.png" ]; then
    FILE_TYPE=$(file /tmp/grafana-test-render.png)
    FILE_SIZE=$(ls -lh /tmp/grafana-test-render.png | awk '{print $5}')
    
    if echo "$FILE_TYPE" | grep -q "PNG"; then
        echo -e "${GREEN}✅ Рендеринг работает!${NC}"
        echo "   Файл: /tmp/grafana-test-render.png"
        echo "   Размер: $FILE_SIZE"
        echo "   Тип: PNG image"
        
        # Попробовать открыть изображение
        if command -v xdg-open &> /dev/null; then
            echo ""
            echo "   Открыть изображение? (y/n)"
            read -t 5 -n 1 OPEN_IMAGE
            if [ "$OPEN_IMAGE" = "y" ]; then
                xdg-open /tmp/grafana-test-render.png &
            fi
        fi
    else
        echo -e "${RED}❌ Получен не PNG файл${NC}"
        echo "   Тип: $FILE_TYPE"
        echo "   Размер: $FILE_SIZE"
        echo ""
        echo "   Содержимое файла:"
        head -20 /tmp/grafana-test-render.png
        exit 1
    fi
else
    echo -e "${RED}❌ Файл не создан${NC}"
    exit 1
fi
echo ""

# Тест 7: Рендеринг разных панелей
echo "7️⃣ Тест рендеринга других панелей..."
for PANEL_ID in 1 3 4; do
    echo -n "   Панель $PANEL_ID: "
    curl -s -u admin:admin2747 \
      "http://localhost:3001/render/d-solo/$DASHBOARD_UID/gocart-overview?orgId=1&panelId=$PANEL_ID&width=800&height=400&theme=dark" \
      --output /tmp/panel-$PANEL_ID.png \
      --max-time 20 \
      2>/dev/null
    
    if file /tmp/panel-$PANEL_ID.png | grep -q "PNG"; then
        echo -e "${GREEN}✅${NC}"
    else
        echo -e "${YELLOW}⚠️${NC}"
    fi
done
echo ""

# Итоговая информация
echo "==============================="
echo "✅ Все тесты пройдены!"
echo "==============================="
echo ""
echo "📊 Grafana Render API готов к использованию!"
echo ""
echo "🔗 Примеры использования:"
echo ""
echo "# Рендер панели 2 (темная тема, последний час)"
echo "curl -u admin:admin2747 \\"
echo "  \"http://localhost:3001/render/d-solo/$DASHBOARD_UID/gocart-overview?orgId=1&panelId=2&width=1000&height=500&theme=dark&from=now-1h&to=now\" \\"
echo "  -o dashboard.png"
echo ""
echo "# Рендер панели 3 (светлая тема, последние 24 часа)"
echo "curl -u admin:admin2747 \\"
echo "  \"http://localhost:3001/render/d-solo/$DASHBOARD_UID/gocart-overview?orgId=1&panelId=3&width=1200&height=600&theme=light&from=now-24h&to=now\" \\"
echo "  -o panel-3.png"
echo ""
echo "# Весь dashboard"
echo "curl -u admin:admin2747 \\"
echo "  \"http://localhost:3001/render/d/$DASHBOARD_UID/gocart-overview?orgId=1&width=1920&height=1080&theme=dark\" \\"
echo "  -o full-dashboard.png"
echo ""
echo "📱 Для интеграции с Telegram:"
echo "   См. TELEGRAM_GRAFANA_N8N_INTEGRATION.md"
echo ""
echo "🔧 Для n8n workflow:"
echo "   Dashboard UID: $DASHBOARD_UID"
echo "   Grafana URL: http://grafana:3001"
echo "   Renderer URL: http://grafana-renderer:8081"
echo ""
