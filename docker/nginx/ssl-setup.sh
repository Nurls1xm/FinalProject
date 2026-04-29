#!/bin/bash

# SSL Certificate Setup Script
# Часть Модуля 2: Безопасность и Сеть

echo "🔐 SSL Certificate Setup"
echo "========================"
echo ""

# Проверка прав root
if [ "$EUID" -ne 0 ]; then 
    echo "⚠️  Этот скрипт требует права root"
    echo "Запустите: sudo ./docker/nginx/ssl-setup.sh"
    exit 1
fi

# Запрос домена
read -p "Введите ваш домен (например: gocart.kz): " DOMAIN

if [ -z "$DOMAIN" ]; then
    echo "❌ Домен не указан"
    exit 1
fi

echo ""
echo "1️⃣  Установка Certbot..."
apt-get update
apt-get install -y certbot python3-certbot-nginx
echo ""

echo "2️⃣  Получение SSL сертификата для $DOMAIN..."
certbot --nginx -d $DOMAIN -d www.$DOMAIN --non-interactive --agree-tos --email admin@$DOMAIN
echo ""

echo "3️⃣  Настройка автоматического обновления сертификата..."
# Certbot автоматически добавляет задачу в cron
certbot renew --dry-run
echo ""

echo "4️⃣  Создание самоподписанного сертификата для разработки..."
mkdir -p docker/nginx/ssl
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout docker/nginx/ssl/key.pem \
    -out docker/nginx/ssl/cert.pem \
    -subj "/C=KZ/ST=Almaty/L=Almaty/O=GoCart/CN=localhost"
echo ""

echo "✅ SSL сертификаты настроены!"
echo ""
echo "📋 Информация:"
echo "   - Production сертификат: /etc/letsencrypt/live/$DOMAIN/"
echo "   - Development сертификат: docker/nginx/ssl/"
echo ""
echo "🔄 Автоматическое обновление:"
echo "   Certbot автоматически обновит сертификат за 30 дней до истечения"
echo ""
echo "🔍 Проверка сертификата:"
echo "   sudo certbot certificates"
echo ""
