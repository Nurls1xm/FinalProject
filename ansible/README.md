# GoCart - Ansible Automation

## Описание

Ansible playbook для автоматизации развертывания и настройки GoCart на серверах.

## Что автоматизируется

1. **Установка зависимостей**
   - Docker и Docker Compose
   - Git, UFW, Fail2Ban
   - Системные пакеты

2. **Настройка безопасности**
   - UFW Firewall (порты 22, 80, 443)
   - Fail2Ban для защиты от брутфорса

3. **Развертывание приложения**
   - Клонирование репозитория
   - Настройка environment variables
   - Сборка Docker образов
   - Запуск контейнеров

4. **Автоматизация**
   - Настройка автоматических бэкапов (cron)

## Использование

### 1. Установка Ansible

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install ansible

# Проверка
ansible --version
```

### 2. Настройка inventory

Отредактируйте `inventory.ini`:

```ini
[gocart_servers]
production ansible_host=YOUR_SERVER_IP ansible_user=ubuntu ansible_ssh_private_key_file=~/.ssh/id_rsa
```

### 3. Настройка переменных

Создайте файл `vars.yml`:

```yaml
postgres_user: gocart_user
postgres_password: your_secure_password
postgres_db: gocart_db
nextauth_url: http://your-domain.com
nextauth_secret: your_secret_key
telegram_bot_token: your_bot_token
telegram_chat_id: your_chat_id
gocart_repo_url: https://github.com/your-username/gocart.git
```

### 4. Проверка подключения

```bash
ansible -i inventory.ini all -m ping
```

### 5. Запуск playbook

```bash
# Полное развертывание
ansible-playbook -i inventory.ini playbook.yml

# С дополнительными переменными
ansible-playbook -i inventory.ini playbook.yml -e @vars.yml

# Только определенные теги
ansible-playbook -i inventory.ini playbook.yml --tags "docker,app"

# Dry run (проверка без изменений)
ansible-playbook -i inventory.ini playbook.yml --check
```

### 6. Доступные теги

- `system` - Установка системных пакетов
- `docker` - Установка Docker
- `app` - Развертывание приложения
- `security` - Настройка безопасности
- `firewall` - Настройка UFW
- `fail2ban` - Настройка Fail2Ban
- `deploy` - Сборка и запуск контейнеров
- `backup` - Настройка автоматических бэкапов

## Примеры использования

### Локальное развертывание

```bash
ansible-playbook -i inventory.ini playbook.yml --connection=local
```

### Развертывание на production сервере

```bash
ansible-playbook -i inventory.ini playbook.yml --limit production
```

### Только обновление приложения

```bash
ansible-playbook -i inventory.ini playbook.yml --tags deploy
```

### Только настройка безопасности

```bash
ansible-playbook -i inventory.ini playbook.yml --tags security
```

## Требования

- Ansible 2.9+
- Python 3.6+
- SSH доступ к серверам
- Sudo права на серверах

## Структура

```
ansible/
├── playbook.yml          # Главный playbook
├── inventory.ini         # Список серверов
├── templates/
│   └── env.j2           # Шаблон .env файла
├── files/
│   └── jail.local       # Конфигурация Fail2Ban
└── README.md            # Эта документация
```

## Troubleshooting

### Ошибка подключения

```bash
# Проверка SSH
ssh -i ~/.ssh/id_rsa user@server

# Проверка Ansible
ansible -i inventory.ini all -m ping -vvv
```

### Ошибка прав доступа

```bash
# Запуск с sudo
ansible-playbook -i inventory.ini playbook.yml --become --ask-become-pass
```

### Проверка синтаксиса

```bash
ansible-playbook playbook.yml --syntax-check
```

## Безопасность

- Используйте Ansible Vault для хранения секретов
- Не коммитьте `vars.yml` с реальными данными
- Используйте SSH ключи вместо паролей

### Использование Ansible Vault

```bash
# Создать зашифрованный файл
ansible-vault create secrets.yml

# Редактировать
ansible-vault edit secrets.yml

# Запуск с vault
ansible-playbook -i inventory.ini playbook.yml --ask-vault-pass
```
