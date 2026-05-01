#!/bin/bash

# GoCart - Automated Backup Script
# Автоматическое резервное копирование БД с ротацией старых бэкапов

set -e

# Конфигурация
BACKUP_DIR="./backups"
DB_CONTAINER="gocart_postgres"
DB_NAME="gocart_db"
DB_USER="gocart_user"
RETENTION_DAYS=7  # Хранить бэкапы за последние 7 дней

# Цвета
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}🔄 Запуск автоматического резервного копирования...${NC}"

# Создание директории для бэкапов
mkdir -p "$BACKUP_DIR"

# Генерация имени файла с датой и временем
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/gocart_backup_$TIMESTAMP.sql"

# Проверка, запущен ли контейнер
if ! docker ps | grep -q "$DB_CONTAINER"; then
    echo -e "${RED}❌ Контейнер $DB_CONTAINER не запущен${NC}"
    echo -e "${YELLOW}💡 Запустите: docker-compose up -d${NC}"
    exit 1
fi

# Создание бэкапа
echo -e "${YELLOW}📦 Создание бэкапа базы данных...${NC}"
docker exec -t "$DB_CONTAINER" pg_dump -U "$DB_USER" -d "$DB_NAME" > "$BACKUP_FILE"

# Проверка успешности
if [ $? -eq 0 ]; then
    # Сжатие бэкапа
    echo -e "${YELLOW}🗜️  Сжатие бэкапа...${NC}"
    gzip "$BACKUP_FILE"
    BACKUP_FILE="${BACKUP_FILE}.gz"
    
    # Размер файла
    SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
    
    echo -e "${GREEN}✅ Бэкап создан успешно!${NC}"
    echo -e "   📁 Файл: $BACKUP_FILE"
    echo -e "   📊 Размер: $SIZE"
else
    echo -e "${RED}❌ Ошибка при создании бэкапа${NC}"
    exit 1
fi

# Удаление старых бэкапов
echo -e "${YELLOW}🗑️  Удаление бэкапов старше $RETENTION_DAYS дней...${NC}"
find "$BACKUP_DIR" -name "gocart_backup_*.sql.gz" -type f -mtime +$RETENTION_DAYS -delete

# Подсчет оставшихся бэкапов
BACKUP_COUNT=$(ls -1 "$BACKUP_DIR"/gocart_backup_*.sql.gz 2>/dev/null | wc -l)
echo -e "${GREEN}📊 Всего бэкапов: $BACKUP_COUNT${NC}"

# Список последних 5 бэкапов
echo -e "${YELLOW}📋 Последние бэкапы:${NC}"
ls -lht "$BACKUP_DIR"/gocart_backup_*.sql.gz 2>/dev/null | head -5 | awk '{print "   " $9 " (" $5 ")"}'

echo ""
echo -e "${GREEN}✅ Резервное копирование завершено!${NC}"
echo ""
echo -e "${YELLOW}💡 Для восстановления используйте:${NC}"
echo -e "   ./scripts/restore-db.sh $BACKUP_FILE"
