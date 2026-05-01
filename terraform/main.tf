terraform {
  required_version = ">= 1.0"
  
  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

provider "docker" {
  host = "unix:///var/run/docker.sock"
}

# Network
resource "docker_network" "gocart_network" {
  name = "gocart_network"
  driver = "bridge"
}

# Volumes
resource "docker_volume" "postgres_data" {
  name = "postgres_data"
}

resource "docker_volume" "prometheus_data" {
  name = "prometheus_data"
}

resource "docker_volume" "grafana_data" {
  name = "grafana_data"
}

resource "docker_volume" "alertmanager_data" {
  name = "alertmanager_data"
}

# PostgreSQL Container
resource "docker_container" "postgres" {
  name  = "gocart_postgres"
  image = "postgres:15-alpine"
  
  restart = "unless-stopped"
  
  env = [
    "POSTGRES_USER=${var.postgres_user}",
    "POSTGRES_PASSWORD=${var.postgres_password}",
    "POSTGRES_DB=${var.postgres_db}"
  ]
  
  ports {
    internal = 5432
    external = 5433
  }
  
  volumes {
    volume_name    = docker_volume.postgres_data.name
    container_path = "/var/lib/postgresql/data"
  }
  
  networks_advanced {
    name = docker_network.gocart_network.name
  }
  
  healthcheck {
    test     = ["CMD-SHELL", "pg_isready -U ${var.postgres_user} -d ${var.postgres_db}"]
    interval = "10s"
    timeout  = "5s"
    retries  = 5
  }
}

# Next.js Application Container
resource "docker_container" "app" {
  name  = "gocart_app"
  image = "gocart_app:latest"
  
  restart = "unless-stopped"
  
  env = [
    "NODE_ENV=production",
    "DATABASE_URL=postgresql://${var.postgres_user}:${var.postgres_password}@postgres:5432/${var.postgres_db}",
    "NEXTAUTH_URL=${var.nextauth_url}",
    "NEXTAUTH_SECRET=${var.nextauth_secret}",
    "TELEGRAM_BOT_TOKEN=${var.telegram_bot_token}",
    "TELEGRAM_CHAT_ID=${var.telegram_chat_id}",
    "NEXT_PUBLIC_CURRENCY_SYMBOL=₸"
  ]
  
  ports {
    internal = 3000
    external = 3000
  }
  
  networks_advanced {
    name = docker_network.gocart_network.name
  }
  
  depends_on = [docker_container.postgres]
}

# Nginx Reverse Proxy
resource "docker_container" "nginx" {
  name  = "gocart_nginx"
  image = "nginx:alpine"
  
  restart = "unless-stopped"
  
  ports {
    internal = 80
    external = 80
  }
  
  ports {
    internal = 443
    external = 443
  }
  
  networks_advanced {
    name = docker_network.gocart_network.name
  }
  
  depends_on = [docker_container.app]
}

# Prometheus
resource "docker_container" "prometheus" {
  name  = "gocart_prometheus"
  image = "prom/prometheus:latest"
  
  restart = "unless-stopped"
  
  ports {
    internal = 9090
    external = 9090
  }
  
  volumes {
    volume_name    = docker_volume.prometheus_data.name
    container_path = "/prometheus"
  }
  
  networks_advanced {
    name = docker_network.gocart_network.name
  }
  
  depends_on = [docker_container.app]
}

# Grafana
resource "docker_container" "grafana" {
  name  = "gocart_grafana"
  image = "grafana/grafana:latest"
  
  restart = "unless-stopped"
  
  env = [
    "GF_SECURITY_ADMIN_USER=admin",
    "GF_SECURITY_ADMIN_PASSWORD=admin2747",
    "GF_USERS_ALLOW_SIGN_UP=false"
  ]
  
  ports {
    internal = 3000
    external = 3001
  }
  
  volumes {
    volume_name    = docker_volume.grafana_data.name
    container_path = "/var/lib/grafana"
  }
  
  networks_advanced {
    name = docker_network.gocart_network.name
  }
  
  depends_on = [docker_container.prometheus]
}

# Node Exporter
resource "docker_container" "node_exporter" {
  name  = "gocart_node_exporter"
  image = "prom/node-exporter:latest"
  
  restart = "unless-stopped"
  
  ports {
    internal = 9100
    external = 9100
  }
  
  networks_advanced {
    name = docker_network.gocart_network.name
  }
}

# AlertManager
resource "docker_container" "alertmanager" {
  name  = "gocart_alertmanager"
  image = "prom/alertmanager:latest"
  
  restart = "unless-stopped"
  
  ports {
    internal = 9093
    external = 9093
  }
  
  volumes {
    volume_name    = docker_volume.alertmanager_data.name
    container_path = "/alertmanager"
  }
  
  networks_advanced {
    name = docker_network.gocart_network.name
  }
  
  depends_on = [docker_container.prometheus]
}
