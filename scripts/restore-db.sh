#!/bin/bash

# Скрипт восстановления PostgreSQL из резервной копии
# GoCart Database Restore Script

# Цвета для вывода
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  GoCart Database Restore${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"

# Проверка аргумента
if [ -z "$1" ]; then
    echo -e "${RED}Использование: ./restore-db.sh <backup_file>${NC}"
    echo ""
    echo "Доступные бэкапы:"
    ls -lh backups/gocart_backup_*.sql.gz 2>/dev/null || echo "Нет доступных бэкапов"
    exit 1
fi

BACKUP_FILE=$1

# Проверка существования файла
if [ ! -f "$BACKUP_FILE" ]; then
    echo -e "${RED}❌ Файл не найден: $BACKUP_FILE${NC}"
    exit 1
fi

# Параметры подключения
DB_NAME="gocart_db"
DB_USER="gocart_user"
DB_HOST="localhost"
DB_PORT="5433"

echo -e "${YELLOW}Восстановление из: $BACKUP_FILE${NC}"
echo ""
echo -e "${RED}⚠️  ВНИМАНИЕ: Все текущие данные будут удалены!${NC}"
read -p "Продолжить? (yes/no): " CONFIRM

if [ "$CONFIRM" != "yes" ]; then
    echo "Отменено"
    exit 0
fi

# Распаковка если файл сжат
if [[ $BACKUP_FILE == *.gz ]]; then
    echo -e "${YELLOW}Распаковка файла...${NC}"
    gunzip -k $BACKUP_FILE
    BACKUP_FILE="${BACKUP_FILE%.gz}"
fi

echo -e "${YELLOW}Восстановление базы данных...${NC}"

# Восстановление
PGPASSWORD="gocart_password" psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f $BACKUP_FILE

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ База данных успешно восстановлена!${NC}"
    
    # Удаление временного распакованного файла
    if [[ $1 == *.gz ]]; then
        rm $BACKUP_FILE
    fi
    
    echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"
    echo -e "${GREEN}  Готово!${NC}"
    echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"
else
    echo -e "${RED}❌ Ошибка при восстановлении${NC}"
    exit 1
fi
