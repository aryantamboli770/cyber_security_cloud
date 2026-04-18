# ─────────────────────────────────────────────────────────────────────────────
# OLMS Cloud Infrastructure — WAFv2 (Web Application Firewall)
# ─────────────────────────────────────────────────────────────────────────────

resource "aws_wafv2_web_acl" "main" {
  name        = "${var.project_name}-waf"
  description = "OLMS WAF — blocks SQLi, XSS, and rate-limits requests"
  scope       = "CLOUDFRONT"
  # WAFv2 for CloudFront must be created in us-east-1 (enforced by provider)

  default_action {
    allow {}
  }

  # ─── Rule 1: AWS Common Rule Set (SQLi + XSS protection) ───────────────
  rule {
    name     = "AWSManagedRulesCommonRuleSet"
    priority = 1

    override_action {
      none {}
    }

    statement {
      managed_rule_group_statement {
        name        = "AWSManagedRulesCommonRuleSet"
        vendor_name = "AWS"
      }
    }

    visibility_config {
      sampled_requests_enabled   = true
      cloudwatch_metrics_enabled = true
      metric_name                = "${var.project_name}-common-rules"
    }
  }

  # ─── Rule 2: Known Bad Inputs Rule Set ─────────────────────────────────
  rule {
    name     = "AWSManagedRulesKnownBadInputsRuleSet"
    priority = 2

    override_action {
      none {}
    }

    statement {
      managed_rule_group_statement {
        name        = "AWSManagedRulesKnownBadInputsRuleSet"
        vendor_name = "AWS"
      }
    }

    visibility_config {
      sampled_requests_enabled   = true
      cloudwatch_metrics_enabled = true
      metric_name                = "${var.project_name}-bad-inputs"
    }
  }

  # ─── Rule 3: Rate Limiting (2000 requests per 5 min per IP) ────────────
  rule {
    name     = "RateLimitRule"
    priority = 3

    action {
      block {}
    }

    statement {
      rate_based_statement {
        limit              = 2000
        aggregate_key_type = "IP"
      }
    }

    visibility_config {
      sampled_requests_enabled   = true
      cloudwatch_metrics_enabled = true
      metric_name                = "${var.project_name}-rate-limit"
    }
  }

  visibility_config {
    sampled_requests_enabled   = true
    cloudwatch_metrics_enabled = true
    metric_name                = "${var.project_name}-waf-global"
  }

  tags = { Name = "${var.project_name}-waf" }
}
