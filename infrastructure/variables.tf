variable "aws_region"    { default = "us-east-1" }
variable "project_name"  { default = "olms" }
variable "environment"   { default = "demo" }
variable "github_org"    { default = "YOUR_GITHUB_USERNAME" }
variable "github_repo"   { default = "YOUR_REPO_NAME" }
variable "mongodb_uri"   { sensitive = true }
variable "jwt_secret"    { sensitive = true }
variable "alert_email"   { default = "your@email.com" }
