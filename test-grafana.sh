#!/bin/bash

echo "🧪 Быстрая проверка Grafana"
echo "==========================="

# 1. Проверить Grafana
echo "1️⃣ Проверка Grafana..."
curl -s http://localhost:3001/api/health | grep -q "ok" && echo "✅ Grafana работает" || echo "❌ Grafana не работает"

# 2. Проверить авторизацию
echo ""
echo "2️⃣ Проверка авторизации..."
curl -s -u admin:admin2747 "http://localhost:3001/api/org" | grep -q "name" && echo "✅ Авторизация работает" || echo "❌ Неверные credentials"

# 3. Проверить data sources
echo ""
echo "3️⃣ Проверка Prometheus..."
curl -s -u admin:admin2747 "http://localhost:3001/api/datasources" | grep -q "Prometheus" && echo "✅ Prometheus настроен" || echo "❌ Prometheus не настроен"

# 4. Проверить дашборды
echo ""
echo "4️⃣ Проверка дашбордов..."
DASHBOARDS=$(curl -s -u admin:admin2747 "http://localhost:3001/api/search?type=dash-db" | wc -l)
echo "Найдено дашбордов: $DASHBOARDS"

if [ "$DASHBOARDS" -gt 2 ]; then
    echo "✅ Дашборды найдены"
    
    # 5. Показать список дашбордов
    echo ""
    echo "📊 Список дашбордов:"
    curl -s -u admin:admin2747 "http://localhost:3001/api/search?type=dash-db"
    
else
    echo "❌ Дашборды не найдены"
    echo ""
    echo "💡 Импортировать дашборд:"
    echo "curl -X POST http://localhost:3001/api/dashboards/db \\"
    echo "  -u admin:admin2747 \\"
    echo "  -H 'Content-Type: application/json' \\"
    echo "  -d @monitoring/grafana/dashboards/gocart-overview.json"
fi

echo ""
echo "✅ Проверка завершена!"
echo ""
echo "🌐 Grafana URL: http://localhost:3001"
echo "👤 Username: admin"
echo "🔑 Password: admin2747"
