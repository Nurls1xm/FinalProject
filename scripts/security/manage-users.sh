#!/bin/bash

# GoCart - User Management Script
# Управление пользователями системы с правильными правами доступа

set -e

# Цвета для вывода
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Проверка прав root
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}❌ Запустите скрипт с правами root: sudo $0${NC}"
    exit 1
fi

# Функция для создания пользователя
create_user() {
    local username=$1
    local role=$2
    
    echo -e "${YELLOW}👤 Создание пользователя: $username${NC}"
    
    # Проверка существования пользователя
    if id "$username" &>/dev/null; then
        echo -e "${RED}❌ Пользователь $username уже существует${NC}"
        return 1
    fi
    
    # Создание пользователя
    useradd -m -s /bin/bash "$username"
    
    # Установка пароля
    echo -e "${YELLOW}🔑 Установите пароль для $username:${NC}"
    passwd "$username"
    
    # Добавление в группы в зависимости от роли
    case $role in
        admin)
            usermod -aG sudo,docker "$username"
            echo -e "${GREEN}✅ Пользователь $username создан с правами администратора${NC}"
            ;;
        developer)
            usermod -aG docker "$username"
            echo -e "${GREEN}✅ Пользователь $username создан с правами разработчика${NC}"
            ;;
        *)
            echo -e "${GREEN}✅ Пользователь $username создан с базовыми правами${NC}"
            ;;
    esac
    
    # Создание SSH директории
    mkdir -p /home/$username/.ssh
    chmod 700 /home/$username/.ssh
    touch /home/$username/.ssh/authorized_keys
    chmod 600 /home/$username/.ssh/authorized_keys
    chown -R $username:$username /home/$username/.ssh
    
    echo -e "${GREEN}✅ SSH директория настроена для $username${NC}"
}

# Функция для удаления пользователя
delete_user() {
    local username=$1
    
    echo -e "${YELLOW}🗑️  Удаление пользователя: $username${NC}"
    
    # Проверка существования пользователя
    if ! id "$username" &>/dev/null; then
        echo -e "${RED}❌ Пользователь $username не существует${NC}"
        return 1
    fi
    
    # Подтверждение
    read -p "Вы уверены, что хотите удалить пользователя $username? (y/n): " confirm
    if [ "$confirm" != "y" ]; then
        echo -e "${YELLOW}⚠️  Отменено${NC}"
        return 0
    fi
    
    # Удаление пользователя и его домашней директории
    userdel -r "$username"
    echo -e "${GREEN}✅ Пользователь $username удален${NC}"
}

# Функция для вывода списка пользователей
list_users() {
    echo -e "${YELLOW}📋 Список пользователей системы:${NC}"
    echo ""
    
    # Вывод пользователей с UID >= 1000 (обычные пользователи)
    awk -F: '$3 >= 1000 && $1 != "nobody" {print $1}' /etc/passwd | while read user; do
        groups=$(groups $user | cut -d: -f2)
        echo -e "  👤 ${GREEN}$user${NC} - Группы:$groups"
    done
}

# Функция для добавления SSH ключа
add_ssh_key() {
    local username=$1
    local ssh_key=$2
    
    echo -e "${YELLOW}🔑 Добавление SSH ключа для $username${NC}"
    
    # Проверка существования пользователя
    if ! id "$username" &>/dev/null; then
        echo -e "${RED}❌ Пользователь $username не существует${NC}"
        return 1
    fi
    
    # Добавление ключа
    echo "$ssh_key" >> /home/$username/.ssh/authorized_keys
    chown $username:$username /home/$username/.ssh/authorized_keys
    
    echo -e "${GREEN}✅ SSH ключ добавлен для $username${NC}"
}

# Главное меню
show_menu() {
    echo ""
    echo -e "${GREEN}╔════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║   GoCart - Управление пользователями  ║${NC}"
    echo -e "${GREEN}╚════════════════════════════════════════╝${NC}"
    echo ""
    echo "1. Создать пользователя (администратор)"
    echo "2. Создать пользователя (разработчик)"
    echo "3. Создать пользователя (базовый)"
    echo "4. Удалить пользователя"
    echo "5. Список пользователей"
    echo "6. Добавить SSH ключ"
    echo "7. Выход"
    echo ""
}

# Основной цикл
while true; do
    show_menu
    read -p "Выберите действие (1-7): " choice
    
    case $choice in
        1)
            read -p "Введите имя пользователя: " username
            create_user "$username" "admin"
            ;;
        2)
            read -p "Введите имя пользователя: " username
            create_user "$username" "developer"
            ;;
        3)
            read -p "Введите имя пользователя: " username
            create_user "$username" "basic"
            ;;
        4)
            read -p "Введите имя пользователя: " username
            delete_user "$username"
            ;;
        5)
            list_users
            ;;
        6)
            read -p "Введите имя пользователя: " username
            read -p "Введите SSH публичный ключ: " ssh_key
            add_ssh_key "$username" "$ssh_key"
            ;;
        7)
            echo -e "${GREEN}👋 До свидания!${NC}"
            exit 0
            ;;
        *)
            echo -e "${RED}❌ Неверный выбор${NC}"
            ;;
    esac
    
    read -p "Нажмите Enter для продолжения..."
done
