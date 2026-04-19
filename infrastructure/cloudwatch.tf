resource "aws_cloudwatch_log_group" "backend" {
  name              = "/olms/backend"
  retention_in_days = 7
}

resource "aws_cloudwatch_log_group" "frontend" {
  name              = "/olms/frontend"
  retention_in_days = 7
}

resource "aws_cloudwatch_log_group" "waf" {
  name              = "/olms/waf"
  retention_in_days = 14
}

resource "aws_sns_topic" "olms_alerts" {
  name = "olms-alerts"
}

resource "aws_sns_topic_subscription" "email" {
  topic_arn = aws_sns_topic.olms_alerts.arn
  protocol  = "email"
  endpoint  = var.alert_email
}

resource "aws_cloudwatch_metric_alarm" "cpu_high" {
  alarm_name          = "olms-cpu-high"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "CPUUtilization"
  namespace           = "AWS/ECS"
  period              = 300
  statistic           = "Average"
  threshold           = 80
  dimensions = {
    ClusterName = "olms-cluster"
    ServiceName = "olms-service"
  }
  alarm_actions = [aws_sns_topic.olms_alerts.arn]
}

resource "aws_cloudwatch_metric_alarm" "errors_5xx" {
  alarm_name          = "olms-errors-5xx"
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 1
  metric_name         = "HTTPCode_Target_5XX_Count"
  namespace           = "AWS/ApplicationELB"
  period              = 300
  statistic           = "Sum"
  threshold           = 10
  alarm_actions       = [aws_sns_topic.olms_alerts.arn]
  dimensions = {
    LoadBalancer = aws_lb.olms_alb.arn_suffix
  }
}

resource "aws_cloudwatch_dashboard" "olms" {
  dashboard_name = "olms-monitoring"
  dashboard_body = jsonencode({
    widgets = [
      {
        type   = "metric"
        x      = 0
        y      = 0
        width  = 12
        height = 6
        properties = {
          title = "ECS CPU %"
          metrics = [
            ["AWS/ECS", "CPUUtilization", "ClusterName", "olms-cluster", "ServiceName", "olms-service"]
          ]
          period = 300
          stat   = "Average"
          view   = "timeSeries"
          region = var.aws_region
        }
      },
      {
        type   = "metric"
        x      = 12
        y      = 0
        width  = 12
        height = 6
        properties = {
          title = "ALB Requests"
          metrics = [
            ["AWS/ApplicationELB", "RequestCount", "LoadBalancer", aws_lb.olms_alb.arn_suffix]
          ]
          period = 300
          stat   = "Sum"
          view   = "timeSeries"
          region = var.aws_region
        }
      },
      {
        type   = "metric"
        x      = 0
        y      = 6
        width  = 12
        height = 6
        properties = {
          title = "WAF Blocked"
          metrics = [
            ["AWS/WAFV2", "BlockedRequests", "WebACL", "olms-waf", "Rule", "ALL", "Region", var.aws_region]
          ]
          period = 300
          stat   = "Sum"
          view   = "timeSeries"
          region = var.aws_region
        }
      },
      {
        type   = "metric"
        x      = 12
        y      = 6
        width  = 12
        height = 6
        properties = {
          title = "5xx Errors"
          metrics = [
            ["AWS/ApplicationELB", "HTTPCode_Target_5XX_Count", "LoadBalancer", aws_lb.olms_alb.arn_suffix]
          ]
          period = 300
          stat   = "Sum"
          view   = "timeSeries"
          region = var.aws_region
        }
      }
    ]
  })
}
