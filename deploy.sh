#!/bin/bash

# GoCart - Quick Deploy Script
# Быстрое развертывание всего проекта

set -e

# Цвета
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}"
echo "╔════════════════════════════════════════╗"
echo "║         GoCart Deployment Tool        ║"
echo "║    E-commerce Platform with DevOps    ║"
echo "╚════════════════════════════════════════╝"
echo -e "${NC}"

# Функция для проверки установки Docker
check_docker() {
    if ! command -v docker &> /dev/null; then
        echo -e "${RED}❌ Docker не установлен${NC}"
        echo -e "${YELLOW}💡 Установите Docker: https://docs.docker.com/get-docker/${NC}"
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        echo -e "${RED}❌ Docker Compose не установлен${NC}"
        echo -e "${YELLOW}💡 Установите Docker Compose${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✅ Docker и Docker Compose установлены${NC}"
}

# Функция для проверки .env файла
check_env() {
    if [ ! -f .env ]; then
        echo -e "${RED}❌ Файл .env не найден${NC}"
        echo -e "${YELLOW}💡 Создайте .env файл на основе .env.example${NC}"
        exit 1
    fi
    echo -e "${GREEN}✅ Файл .env найден${NC}"
}

# Функция для остановки контейнеров
stop_containers() {
    echo -e "${YELLOW}🛑 Остановка контейнеров...${NC}"
    docker-compose down
    echo -e "${GREEN}✅ Контейнеры остановлены${NC}"
}

# Функция для запуска контейнеров
start_containers() {
    echo -e "${YELLOW}🚀 Запуск контейнеров...${NC}"
    docker-compose up -d
    echo -e "${GREEN}✅ Контейнеры запущены${NC}"
}

# Функция для просмотра логов
view_logs() {
    echo -e "${YELLOW}📋 Просмотр логов...${NC}"
    docker-compose logs -f
}

# Функция для проверки статуса
check_status() {
    echo -e "${YELLOW}📊 Статус контейнеров:${NC}"
    docker-compose ps
    echo ""
    echo -e "${YELLOW}🌐 Доступные сервисы:${NC}"
    echo -e "   ${GREEN}• Приложение:${NC} http://localhost:3000"
    echo -e "   ${GREEN}• Nginx:${NC} http://localhost:80"
    echo -e "   ${GREEN}• PostgreSQL:${NC} localhost:5433"
}

# Функция для полного развертывания
full_deploy() {
    echo -e "${BLUE}🚀 Полное развертывание GoCart...${NC}"
    echo ""
    
    # Проверки
    check_docker
    check_env
    
    # Остановка старых контейнеров
    echo -e "${YELLOW}🛑 Остановка старых контейнеров...${NC}"
    docker-compose down 2>/dev/null || true
    
    # Сборка образов
    echo -e "${YELLOW}🔨 Сборка Docker образов...${NC}"
    docker-compose build --no-cache
    
    # Запуск контейнеров
    echo -e "${YELLOW}🚀 Запуск контейнеров...${NC}"
    docker-compose up -d
    
    # Ожидание запуска PostgreSQL
    echo -e "${YELLOW}⏳ Ожидание запуска PostgreSQL...${NC}"
    sleep 10
    
    # Применение миграций Prisma
    echo -e "${YELLOW}📦 Применение миграций базы данных...${NC}"
    docker-compose exec app npx prisma db push || true
    
    # Проверка статуса
    echo ""
    check_status
    
    echo ""
    echo -e "${GREEN}✅ Развертывание завершено успешно!${NC}"
    echo ""
    echo -e "${YELLOW}💡 Полезные команды:${NC}"
    echo -e "   ${BLUE}./deploy.sh logs${NC}     - Просмотр логов"
    echo -e "   ${BLUE}./deploy.sh status${NC}   - Статус контейнеров"
    echo -e "   ${BLUE}./deploy.sh stop${NC}     - Остановка"
    echo -e "   ${BLUE}./deploy.sh restart${NC}  - Перезапуск"
}

# Главное меню
case "${1:-}" in
    start)
        check_docker
        start_containers
        ;;
    stop)
        stop_containers
        ;;
    restart)
        stop_containers
        start_containers
        ;;
    logs)
        view_logs
        ;;
    status)
        check_status
        ;;
    deploy|"")
        full_deploy
        ;;
    *)
        echo -e "${RED}❌ Неизвестная команда: $1${NC}"
        echo ""
        echo "Использование: $0 [команда]"
        echo ""
        echo "Команды:"
        echo "  deploy   - Полное развертывание (по умолчанию)"
        echo "  start    - Запуск контейнеров"
        echo "  stop     - Остановка контейнеров"
        echo "  restart  - Перезапуск контейнеров"
        echo "  logs     - Просмотр логов"
        echo "  status   - Статус контейнеров"
        exit 1
        ;;
esac
