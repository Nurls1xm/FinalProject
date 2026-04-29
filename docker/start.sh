#!/bin/bash

# GoCart Docker Start Script
# Модуль 5: Контейнеризация

echo "🚀 Starting GoCart Docker Environment..."
echo ""

# Проверка наличия Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker не установлен. Установите Docker: https://docs.docker.com/get-docker/"
    exit 1
fi

# Проверка наличия Docker Compose
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose не установлен. Установите Docker Compose."
    exit 1
fi

echo "✅ Docker и Docker Compose найдены"
echo ""

# Создание .env файла если его нет
if [ ! -f .env ]; then
    echo "📝 Создание .env файла из .env.example..."
    cp .env.example .env
    echo "✅ .env файл создан"
else
    echo "✅ .env файл уже существует"
fi
echo ""

# Остановка существующих контейнеров
echo "🛑 Остановка существующих контейнеров..."
docker-compose down
echo ""

# Сборка образов
echo "🔨 Сборка Docker образов..."
docker-compose build
echo ""

# Запуск контейнеров
echo "▶️  Запуск контейнеров..."
docker-compose up -d
echo ""

# Ожидание запуска сервисов
echo "⏳ Ожидание запуска сервисов..."
sleep 5
echo ""

# Проверка статуса
echo "📊 Статус контейнеров:"
docker-compose ps
echo ""

# Проверка здоровья PostgreSQL
echo "🔍 Проверка подключения к PostgreSQL..."
docker exec gocart-postgres pg_isready -U gocart_user -d gocart_db
echo ""

echo "✅ GoCart успешно запущен!"
echo ""
echo "🌐 Доступные сервисы:"
echo "   - Приложение (через Nginx): http://localhost"
echo "   - Приложение (прямой доступ): http://localhost:3000"
echo "   - PostgreSQL: localhost:5432"
echo "   - Redis: localhost:6379"
echo ""
echo "📝 Полезные команды:"
echo "   - Просмотр логов: docker-compose logs -f"
echo "   - Остановка: docker-compose down"
echo "   - Перезапуск: docker-compose restart"
echo ""
