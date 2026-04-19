output "cloudfront_domain_name" {
  value = aws_cloudfront_distribution.olms_cdn.domain_name
}

output "alb_dns_name" {
  value = aws_lb.olms_alb.dns_name
}

output "alb_arn_suffix" {
  value       = aws_lb.olms_alb.arn_suffix
  description = "Use this as ALB_ARN_SUFFIX in .env"
}

output "s3_bucket_name" {
  value = aws_s3_bucket.static.bucket
}

output "ecs_cluster_name" {
  value = aws_ecs_cluster.main.name
}

output "ecr_backend_url" {
  value = aws_ecr_repository.backend.repository_url
}

output "ecr_frontend_url" {
  value = aws_ecr_repository.frontend.repository_url
}

output "github_actions_role_arn" {
  value = aws_iam_role.github_actions.arn
}
