#!/bin/bash

# Скрипт для настройки автоматических бэкапов через cron
# Запускает бэкап каждый день в 2:00 ночи

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  Настройка автоматических бэкапов${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"

# Получить абсолютный путь к проекту
PROJECT_DIR=$(pwd)
BACKUP_SCRIPT="$PROJECT_DIR/scripts/backup-db.sh"

# Проверка существования скрипта
if [ ! -f "$BACKUP_SCRIPT" ]; then
    echo -e "${RED}❌ Скрипт бэкапа не найден: $BACKUP_SCRIPT${NC}"
    exit 1
fi

# Сделать скрипт исполняемым
chmod +x "$BACKUP_SCRIPT"
chmod +x "$PROJECT_DIR/scripts/restore-db.sh"
chmod +x "$PROJECT_DIR/scripts/shutdown-backup.sh"

echo -e "${YELLOW}Добавление задачи в crontab...${NC}"

# Создать временный файл с новой задачей
CRON_JOB="0 2 * * * cd $PROJECT_DIR && bash $BACKUP_SCRIPT >> $PROJECT_DIR/logs/backup.log 2>&1"

# Проверить существует ли уже такая задача
(crontab -l 2>/dev/null | grep -v "$BACKUP_SCRIPT"; echo "$CRON_JOB") | crontab -

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Cron задача добавлена успешно!${NC}"
    echo ""
    echo "Расписание: Каждый день в 2:00 ночи"
    echo "Скрипт: $BACKUP_SCRIPT"
    echo "Логи: $PROJECT_DIR/logs/backup.log"
    echo ""
    echo "Текущие cron задачи:"
    crontab -l | grep backup
    echo ""
    echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"
    echo -e "${GREEN}  Готово!${NC}"
    echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"
else
    echo -e "${RED}❌ Ошибка при добавлении cron задачи${NC}"
    exit 1
fi

# Создать директорию для логов
mkdir -p "$PROJECT_DIR/logs"

echo ""
echo "Дополнительные команды:"
echo "  Просмотр всех cron задач: crontab -l"
echo "  Редактирование cron: crontab -e"
echo "  Удаление всех cron задач: crontab -r"
echo "  Просмотр логов: tail -f logs/backup.log"
