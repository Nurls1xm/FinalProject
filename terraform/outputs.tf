output "network_id" {
  description = "Docker network ID"
  value       = docker_network.gocart_network.id
}

output "postgres_container_id" {
  description = "PostgreSQL container ID"
  value       = docker_container.postgres.id
}

output "app_container_id" {
  description = "Application container ID"
  value       = docker_container.app.id
}

output "nginx_container_id" {
  description = "Nginx container ID"
  value       = docker_container.nginx.id
}

output "prometheus_container_id" {
  description = "Prometheus container ID"
  value       = docker_container.prometheus.id
}

output "grafana_container_id" {
  description = "Grafana container ID"
  value       = docker_container.grafana.id
}

output "application_url" {
  description = "Application URL"
  value       = "http://localhost:3000"
}

output "grafana_url" {
  description = "Grafana URL"
  value       = "http://localhost:3001"
}

output "prometheus_url" {
  description = "Prometheus URL"
  value       = "http://localhost:9090"
}

output "alertmanager_url" {
  description = "AlertManager URL"
  value       = "http://localhost:9093"
}
