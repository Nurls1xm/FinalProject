#!/bin/bash

# Security Setup Script
# Модуль 2: Безопасность и Сеть - 10 баллов

echo "🔒 GoCart Security Setup"
echo "========================"
echo ""

# Проверка прав root
if [ "$EUID" -ne 0 ]; then 
    echo "⚠️  Этот скрипт требует права root"
    echo "Запустите: sudo ./scripts/security-setup.sh"
    exit 1
fi

echo "1️⃣  Обновление системы..."
apt-get update && apt-get upgrade -y
echo ""

echo "2️⃣  Установка необходимых пакетов..."
apt-get install -y ufw fail2ban nginx certbot python3-certbot-nginx
echo ""

echo "3️⃣  Настройка UFW Firewall..."
# Разрешаем SSH
ufw allow 22/tcp
# Разрешаем HTTP и HTTPS
ufw allow 80/tcp
ufw allow 443/tcp
# Разрешаем PostgreSQL (только локально)
ufw allow from 127.0.0.1 to any port 5432
# Включаем firewall
ufw --force enable
ufw status
echo ""

echo "4️⃣  Настройка Fail2Ban..."
# Создаем конфигурацию для Nginx
cat > /etc/fail2ban/jail.local << 'EOF'
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 5
destemail = admin@gocart.kz
sendername = Fail2Ban
action = %(action_mwl)s

[sshd]
enabled = true
port = 22
logpath = /var/log/auth.log

[nginx-http-auth]
enabled = true
port = http,https
logpath = /var/log/nginx/error.log

[nginx-noscript]
enabled = true
port = http,https
logpath = /var/log/nginx/access.log

[nginx-badbots]
enabled = true
port = http,https
logpath = /var/log/nginx/access.log

[nginx-noproxy]
enabled = true
port = http,https
logpath = /var/log/nginx/access.log
EOF

# Перезапускаем Fail2Ban
systemctl restart fail2ban
systemctl enable fail2ban
echo ""

echo "5️⃣  Настройка SSH (hardening)..."
# Бэкап оригинального конфига
cp /etc/ssh/sshd_config /etc/ssh/sshd_config.backup

# Применяем безопасные настройки
sed -i 's/#PermitRootLogin yes/PermitRootLogin no/' /etc/ssh/sshd_config
sed -i 's/#PasswordAuthentication yes/PasswordAuthentication yes/' /etc/ssh/sshd_config
sed -i 's/#PubkeyAuthentication yes/PubkeyAuthentication yes/' /etc/ssh/sshd_config
sed -i 's/X11Forwarding yes/X11Forwarding no/' /etc/ssh/sshd_config

# Добавляем дополнительные настройки безопасности
cat >> /etc/ssh/sshd_config << 'EOF'

# Security hardening
Protocol 2
MaxAuthTries 3
MaxSessions 2
ClientAliveInterval 300
ClientAliveCountMax 2
AllowUsers kpunep2747
EOF

# Перезапускаем SSH
systemctl restart sshd
echo ""

echo "6️⃣  Копирование Nginx конфигурации..."
if [ -f docker/nginx/nginx.conf ]; then
    cp docker/nginx/nginx.conf /etc/nginx/nginx.conf
    nginx -t && systemctl restart nginx
    echo "✅ Nginx конфигурация обновлена"
else
    echo "⚠️  Файл docker/nginx/nginx.conf не найден"
fi
echo ""

echo "7️⃣  Настройка автоматического резервного копирования..."
mkdir -p /var/backups/gocart

# Создаем скрипт для бэкапа
cat > /usr/local/bin/gocart-backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/var/backups/gocart"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="gocart_db"
DB_USER="gocart_user"

# Бэкап PostgreSQL
PGPASSWORD=gocart_password pg_dump -U $DB_USER -h localhost $DB_NAME > $BACKUP_DIR/db_backup_$DATE.sql

# Удаляем бэкапы старше 7 дней
find $BACKUP_DIR -name "db_backup_*.sql" -mtime +7 -delete

echo "Backup completed: db_backup_$DATE.sql"
EOF

chmod +x /usr/local/bin/gocart-backup.sh

# Добавляем в cron (ежедневно в 2:00 AM)
(crontab -l 2>/dev/null; echo "0 2 * * * /usr/local/bin/gocart-backup.sh") | crontab -
echo "✅ Автоматический бэкап настроен (ежедневно в 2:00 AM)"
echo ""

echo "8️⃣  Создание пользователя для приложения..."
if ! id "gocart" &>/dev/null; then
    useradd -r -s /bin/false gocart
    echo "✅ Пользователь 'gocart' создан"
else
    echo "ℹ️  Пользователь 'gocart' уже существует"
fi
echo ""

echo "✅ Настройка безопасности завершена!"
echo ""
echo "📋 Что было настроено:"
echo "   ✓ UFW Firewall (порты 22, 80, 443)"
echo "   ✓ Fail2Ban (защита от брутфорса)"
echo "   ✓ SSH Hardening (отключен root login)"
echo "   ✓ Nginx Reverse Proxy"
echo "   ✓ Автоматический бэкап БД"
echo "   ✓ Непривилегированный пользователь"
echo ""
echo "🔐 Следующие шаги:"
echo "   1. Настройте SSL сертификаты:"
echo "      sudo certbot --nginx -d yourdomain.com"
echo ""
echo "   2. Проверьте статус Fail2Ban:"
echo "      sudo fail2ban-client status"
echo ""
echo "   3. Проверьте статус Firewall:"
echo "      sudo ufw status"
echo ""
echo "   4. Проверьте бэкапы:"
echo "      ls -lh /var/backups/gocart/"
echo ""
