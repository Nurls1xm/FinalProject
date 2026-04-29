#!/bin/bash

# Database Setup Script
# Модуль 3: Данные (БД) - 20 баллов

echo "🗄️  GoCart Database Setup"
echo "========================"
echo ""

# Проверка наличия .env файла
if [ ! -f .env ]; then
    echo "📝 Создание .env файла..."
    cp .env.example .env
    echo "✅ .env файл создан"
    echo ""
fi

# Проверка DATABASE_URL
if ! grep -q "DATABASE_URL" .env; then
    echo "⚠️  DATABASE_URL не найден в .env файле"
    echo "Добавьте следующую строку в .env:"
    echo 'DATABASE_URL="postgresql://gocart_user:gocart_password@localhost:5432/gocart_db"'
    exit 1
fi

echo "1️⃣  Генерация Prisma Client..."
npx prisma generate
echo ""

echo "2️⃣  Применение миграций к базе данных..."
npx prisma db push
echo ""

echo "3️⃣  Заполнение базы данных тестовыми данными..."
npm run prisma:seed
echo ""

echo "✅ База данных успешно настроена!"
echo ""
echo "📊 Доступные команды:"
echo "   - npm run prisma:studio    # Открыть Prisma Studio (GUI для БД)"
echo "   - npm run prisma:migrate   # Создать новую миграцию"
echo "   - npm run prisma:seed      # Заполнить БД данными"
echo ""
echo "🔗 Подключение к БД:"
echo "   Host: localhost"
echo "   Port: 5432"
echo "   Database: gocart_db"
echo "   User: gocart_user"
echo "   Password: gocart_password"
echo ""
