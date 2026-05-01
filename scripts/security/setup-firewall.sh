#!/bin/bash

# GoCart - UFW Firewall Setup Script
# Настройка межсетевого экрана для защиты сервера

set -e

echo "🔒 Настройка UFW Firewall для GoCart..."

# Проверка прав root
if [ "$EUID" -ne 0 ]; then 
    echo "❌ Запустите скрипт с правами root: sudo $0"
    exit 1
fi

# Установка UFW если не установлен
if ! command -v ufw &> /dev/null; then
    echo "📦 Установка UFW..."
    apt-get update
    apt-get install -y ufw
fi

# Сброс правил UFW (осторожно!)
echo "🔄 Сброс правил UFW..."
ufw --force reset

# Политика по умолчанию: запретить входящие, разрешить исходящие
echo "📋 Установка политик по умолчанию..."
ufw default deny incoming
ufw default allow outgoing

# Разрешить SSH (важно! иначе потеряете доступ)
echo "✅ Разрешение SSH (порт 22)..."
ufw allow 22/tcp comment 'SSH Access'

# Разрешить HTTP
echo "✅ Разрешение HTTP (порт 80)..."
ufw allow 80/tcp comment 'HTTP Web Traffic'

# Разрешить HTTPS
echo "✅ Разрешение HTTPS (порт 443)..."
ufw allow 443/tcp comment 'HTTPS Web Traffic'

# Разрешить PostgreSQL (только с localhost или определенных IP)
echo "✅ Разрешение PostgreSQL (порт 5433)..."
ufw allow from 127.0.0.1 to any port 5433 proto tcp comment 'PostgreSQL Local'
# Раскомментируйте для удаленного доступа с определенного IP:
# ufw allow from YOUR_IP_ADDRESS to any port 5433 proto tcp comment 'PostgreSQL Remote'

# Разрешить Next.js dev server (только для разработки)
echo "✅ Разрешение Next.js (порт 3000)..."
ufw allow 3000/tcp comment 'Next.js Application'

# Ограничение попыток подключения SSH (защита от брутфорса)
echo "🛡️ Настройка защиты SSH от брутфорса..."
ufw limit 22/tcp comment 'SSH Rate Limiting'

# Включение UFW
echo "🚀 Включение UFW..."
ufw --force enable

# Показать статус
echo ""
echo "✅ UFW Firewall настроен успешно!"
echo ""
echo "📊 Текущий статус UFW:"
ufw status verbose

echo ""
echo "⚠️  ВАЖНО:"
echo "   - SSH доступ разрешен на порту 22"
echo "   - HTTP/HTTPS доступ разрешен на портах 80/443"
echo "   - PostgreSQL доступен только локально на порту 5433"
echo "   - Все остальные входящие соединения заблокированы"
echo ""
echo "💡 Для просмотра правил: sudo ufw status numbered"
echo "💡 Для удаления правила: sudo ufw delete [номер]"
echo "💡 Для отключения UFW: sudo ufw disable"
