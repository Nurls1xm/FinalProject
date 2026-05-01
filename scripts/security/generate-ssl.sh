#!/bin/bash

# GoCart - SSL Certificate Generator
# Генерация самоподписанных SSL сертификатов для разработки
# Для продакшена используйте Let's Encrypt (certbot)

set -e

echo "🔐 Генерация SSL сертификатов для GoCart..."

# Создание директории для сертификатов
mkdir -p nginx/ssl

# Генерация приватного ключа и сертификата
echo "📝 Создание самоподписанного сертификата..."
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout nginx/ssl/key.pem \
    -out nginx/ssl/cert.pem \
    -subj "/C=KZ/ST=Astana/L=Astana/O=GoCart/OU=IT/CN=localhost"

# Установка правильных прав доступа
chmod 600 nginx/ssl/key.pem
chmod 644 nginx/ssl/cert.pem

echo ""
echo "✅ SSL сертификаты созданы успешно!"
echo ""
echo "📁 Расположение файлов:"
echo "   - Приватный ключ: nginx/ssl/key.pem"
echo "   - Сертификат: nginx/ssl/cert.pem"
echo ""
echo "⚠️  ВАЖНО:"
echo "   - Это самоподписанный сертификат для разработки"
echo "   - Браузеры будут показывать предупреждение о безопасности"
echo "   - Для продакшена используйте Let's Encrypt:"
echo "     sudo certbot --nginx -d yourdomain.com"
echo ""
echo "🔧 Для активации HTTPS:"
echo "   1. Раскомментируйте HTTPS server блок в nginx/nginx.conf"
echo "   2. Перезапустите Nginx: docker-compose restart nginx"
