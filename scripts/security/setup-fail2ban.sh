#!/bin/bash

# GoCart - Fail2Ban Setup Script
# Защита от брутфорс атак и автоматическая блокировка подозрительных IP

set -e

echo "🛡️ Настройка Fail2Ban для GoCart..."

# Проверка прав root
if [ "$EUID" -ne 0 ]; then 
    echo "❌ Запустите скрипт с правами root: sudo $0"
    exit 1
fi

# Установка Fail2Ban
if ! command -v fail2ban-client &> /dev/null; then
    echo "📦 Установка Fail2Ban..."
    apt-get update
    apt-get install -y fail2ban
fi

# Создание локальной конфигурации
echo "📝 Создание конфигурации Fail2Ban..."

cat > /etc/fail2ban/jail.local << 'EOF'
[DEFAULT]
# Время бана в секундах (10 минут)
bantime = 600

# Время поиска неудачных попыток (10 минут)
findtime = 600

# Количество неудачных попыток до бана
maxretry = 5

# Email уведомления (настройте при необходимости)
destemail = admin@gocart.kz
sendername = Fail2Ban-GoCart
action = %(action_)s

# SSH Protection
[sshd]
enabled = true
port = 22
filter = sshd
logpath = /var/log/auth.log
maxretry = 3
bantime = 3600

# Nginx HTTP Auth
[nginx-http-auth]
enabled = true
port = http,https
filter = nginx-http-auth
logpath = /var/log/nginx/error.log
maxretry = 3

# Nginx Limit Request
[nginx-limit-req]
enabled = true
port = http,https
filter = nginx-limit-req
logpath = /var/log/nginx/error.log
maxretry = 10
findtime = 60
bantime = 600

# Nginx Bad Bots
[nginx-badbots]
enabled = true
port = http,https
filter = nginx-badbots
logpath = /var/log/nginx/access.log
maxretry = 2
bantime = 86400

# Nginx No Script
[nginx-noscript]
enabled = true
port = http,https
filter = nginx-noscript
logpath = /var/log/nginx/access.log
maxretry = 6

# Nginx Proxy
[nginx-noproxy]
enabled = true
port = http,https
filter = nginx-noproxy
logpath = /var/log/nginx/access.log
maxretry = 2
EOF

# Создание фильтра для Next.js API
echo "📝 Создание фильтра для Next.js API..."

cat > /etc/fail2ban/filter.d/nextjs-api.conf << 'EOF'
[Definition]
# Fail2Ban filter для Next.js API
failregex = ^<HOST> .* "(GET|POST|PUT|DELETE) /api/.* HTTP/.*" (401|403|429) .*$
ignoreregex =
EOF

# Добавление jail для Next.js API
cat >> /etc/fail2ban/jail.local << 'EOF'

# Next.js API Protection
[nextjs-api]
enabled = true
port = http,https
filter = nextjs-api
logpath = /var/log/nginx/access.log
maxretry = 10
findtime = 300
bantime = 1800
EOF

# Перезапуск Fail2Ban
echo "🔄 Перезапуск Fail2Ban..."
systemctl restart fail2ban
systemctl enable fail2ban

# Проверка статуса
echo ""
echo "✅ Fail2Ban настроен успешно!"
echo ""
echo "📊 Статус Fail2Ban:"
fail2ban-client status

echo ""
echo "🔍 Активные jail'ы:"
fail2ban-client status | grep "Jail list" | sed 's/.*://g' | tr ',' '\n' | while read jail; do
    if [ ! -z "$jail" ]; then
        echo "  - $jail"
    fi
done

echo ""
echo "💡 Полезные команды:"
echo "   - Статус всех jail: sudo fail2ban-client status"
echo "   - Статус конкретного jail: sudo fail2ban-client status sshd"
echo "   - Разбанить IP: sudo fail2ban-client set sshd unbanip IP_ADDRESS"
echo "   - Забанить IP вручную: sudo fail2ban-client set sshd banip IP_ADDRESS"
echo "   - Просмотр логов: sudo tail -f /var/log/fail2ban.log"
