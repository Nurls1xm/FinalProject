variable "postgres_user" {
  description = "PostgreSQL username"
  type        = string
  default     = "gocart_user"
}

variable "postgres_password" {
  description = "PostgreSQL password"
  type        = string
  default     = "gocart_password"
  sensitive   = true
}

variable "postgres_db" {
  description = "PostgreSQL database name"
  type        = string
  default     = "gocart_db"
}

variable "nextauth_url" {
  description = "NextAuth URL"
  type        = string
  default     = "http://localhost:3000"
}

variable "nextauth_secret" {
  description = "NextAuth secret key"
  type        = string
  sensitive   = true
}

variable "telegram_bot_token" {
  description = "Telegram Bot Token"
  type        = string
  sensitive   = true
}

variable "telegram_chat_id" {
  description = "Telegram Chat ID"
  type        = string
  sensitive   = true
}
