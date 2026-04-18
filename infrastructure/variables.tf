# ─────────────────────────────────────────────────────────────────────────────
# OLMS Cloud Infrastructure — Variables
# ─────────────────────────────────────────────────────────────────────────────

variable "aws_region" {
  description = "AWS region for all resources"
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Project name used for tagging and naming"
  type        = string
  default     = "olms"
}

variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "demo"
}

variable "mongodb_uri" {
  description = "MongoDB Atlas connection string"
  type        = string
  sensitive   = true
}

variable "jwt_secret" {
  description = "JWT signing secret (min 32 chars)"
  type        = string
  sensitive   = true
}

variable "jwt_refresh_secret" {
  description = "JWT refresh token secret"
  type        = string
  sensitive   = true
  default     = "olms_refresh_secret_change_me_in_production_123456"
}

variable "backend_image" {
  description = "ECR image URI for the backend container"
  type        = string
  default     = ""
}

variable "frontend_image" {
  description = "ECR image URI for the frontend container"
  type        = string
  default     = ""
}

variable "alert_email" {
  description = "Email address for CloudWatch alarm notifications"
  type        = string
  default     = "admin@olms.com"
}
