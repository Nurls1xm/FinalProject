# GoCart - Terraform Infrastructure

## Описание

Terraform конфигурация для автоматического развертывания инфраструктуры GoCart.

## Что создается

- Docker Network (gocart_network)
- Docker Volumes (postgres_data, prometheus_data, grafana_data, alertmanager_data)
- Containers:
  - PostgreSQL
  - Next.js Application
  - Nginx Reverse Proxy
  - Prometheus
  - Grafana
  - Node Exporter
  - AlertManager

## Использование

### 1. Установка Terraform

```bash
# Ubuntu/Debian
wget -O- https://apt.releases.hashicorp.com/gpg | sudo gpg --dearmor -o /usr/share/keyrings/hashicorp-archive-keyring.gpg
echo "deb [signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/hashicorp.list
sudo apt update && sudo apt install terraform
```

### 2. Инициализация

```bash
cd terraform
terraform init
```

### 3. Конфигурация переменных

```bash
# Скопировать пример
cp terraform.tfvars.example terraform.tfvars

# Отредактировать значения
nano terraform.tfvars
```

### 4. Планирование

```bash
terraform plan
```

### 5. Применение

```bash
terraform apply
```

### 6. Просмотр outputs

```bash
terraform output
```

### 7. Удаление инфраструктуры

```bash
terraform destroy
```

## Переменные

| Переменная | Описание | По умолчанию |
|-----------|----------|--------------|
| postgres_user | PostgreSQL пользователь | gocart_user |
| postgres_password | PostgreSQL пароль | gocart_password |
| postgres_db | PostgreSQL база данных | gocart_db |
| nextauth_url | NextAuth URL | http://localhost:3000 |
| nextauth_secret | NextAuth секретный ключ | - |
| telegram_bot_token | Telegram Bot Token | - |
| telegram_chat_id | Telegram Chat ID | - |

## Outputs

- `application_url` - URL приложения
- `grafana_url` - URL Grafana
- `prometheus_url` - URL Prometheus
- `alertmanager_url` - URL AlertManager
- Container IDs для всех сервисов

## Примечания

- Убедитесь, что Docker запущен
- Порты 80, 3000, 3001, 5433, 9090, 9093, 9100 должны быть свободны
- Образ приложения должен быть собран: `docker build -t gocart_app:latest .`
