#!/bin/bash

# Скрипт автоматического резервного копирования PostgreSQL
# GoCart Database Backup Script

# Цвета для вывода
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  GoCart Database Backup${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"

# Загрузка переменных окружения
source .env

# Извлечение параметров подключения из DATABASE_URL
DB_NAME="gocart_db"
DB_USER="gocart_user"
DB_HOST="localhost"
DB_PORT="5433"

# Директория для бэкапов
BACKUP_DIR="backups"
mkdir -p $BACKUP_DIR

# Имя файла с датой и временем
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/gocart_backup_$TIMESTAMP.sql"

echo -e "${YELLOW}Создание резервной копии...${NC}"
echo "База данных: $DB_NAME"
echo "Файл: $BACKUP_FILE"

# Создание бэкапа
PGPASSWORD="gocart_password" pg_dump -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -F p -f $BACKUP_FILE

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Резервная копия успешно создана!${NC}"
    
    # Сжатие бэкапа
    gzip $BACKUP_FILE
    echo -e "${GREEN}✅ Файл сжат: ${BACKUP_FILE}.gz${NC}"
    
    # Размер файла
    SIZE=$(du -h "${BACKUP_FILE}.gz" | cut -f1)
    echo "Размер: $SIZE"
    
    # Удаление старых бэкапов (старше 30 дней)
    echo -e "${YELLOW}Очистка старых бэкапов...${NC}"
    find $BACKUP_DIR -name "gocart_backup_*.sql.gz" -mtime +30 -delete
    
    # Количество бэкапов
    BACKUP_COUNT=$(ls -1 $BACKUP_DIR/gocart_backup_*.sql.gz 2>/dev/null | wc -l)
    echo "Всего бэкапов: $BACKUP_COUNT"
    
    echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"
    echo -e "${GREEN}  Готово!${NC}"
    echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"
else
    echo -e "${RED}❌ Ошибка при создании резервной копии${NC}"
    exit 1
fi
