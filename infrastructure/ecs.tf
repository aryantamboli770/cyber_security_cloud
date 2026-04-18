# ─────────────────────────────────────────────────────────────────────────────
# OLMS Cloud Infrastructure — ECS (Fargate)
# ─────────────────────────────────────────────────────────────────────────────

# ─── ECS Cluster ─────────────────────────────────────────────────────────────
resource "aws_ecs_cluster" "main" {
  name = "${var.project_name}-cluster"

  setting {
    name  = "containerInsights"
    value = "enabled"
  }

  tags = { Name = "${var.project_name}-cluster" }
}

# ─── Task Definition ────────────────────────────────────────────────────────
resource "aws_ecs_task_definition" "main" {
  family                   = "${var.project_name}-task"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = "512"
  memory                   = "1024"
  execution_role_arn       = aws_iam_role.ecs_task_execution.arn
  task_role_arn            = aws_iam_role.ecs_task.arn

  container_definitions = jsonencode([
    {
      name      = "backend"
      image     = var.backend_image != "" ? var.backend_image : "${aws_ecr_repository.backend.repository_url}:latest"
      essential = true

      portMappings = [{
        containerPort = 5000
        hostPort      = 5000
        protocol      = "tcp"
      }]

      environment = [
        { name = "PORT",             value = "5000" },
        { name = "NODE_ENV",         value = "production" },
        { name = "JWT_EXPIRY",       value = "15m" },
        { name = "REFRESH_EXPIRY",   value = "7d" },
        { name = "RATE_LIMIT_WINDOW", value = "900000" },
        { name = "RATE_LIMIT_MAX",   value = "100" },
        { name = "BCRYPT_ROUNDS",    value = "12" },
      ]

      secrets = [
        {
          name      = "MONGODB_URI"
          valueFrom = aws_ssm_parameter.mongodb_uri.arn
        },
        {
          name      = "JWT_SECRET"
          valueFrom = aws_ssm_parameter.jwt_secret.arn
        },
        {
          name      = "JWT_REFRESH_SECRET"
          valueFrom = aws_ssm_parameter.jwt_refresh_secret.arn
        }
      ]

      logConfiguration = {
        logDriver = "awslogs"
        options = {
          "awslogs-group"         = aws_cloudwatch_log_group.backend.name
          "awslogs-region"        = var.aws_region
          "awslogs-stream-prefix" = "ecs"
        }
      }

      healthCheck = {
        command     = ["CMD-SHELL", "wget -qO- http://localhost:5000/api/books || exit 1"]
        interval    = 30
        timeout     = 5
        retries     = 3
        startPeriod = 15
      }
    },
    {
      name      = "frontend"
      image     = var.frontend_image != "" ? var.frontend_image : "${aws_ecr_repository.frontend.repository_url}:latest"
      essential = true

      portMappings = [{
        containerPort = 80
        hostPort      = 80
        protocol      = "tcp"
      }]

      logConfiguration = {
        logDriver = "awslogs"
        options = {
          "awslogs-group"         = aws_cloudwatch_log_group.frontend.name
          "awslogs-region"        = var.aws_region
          "awslogs-stream-prefix" = "ecs"
        }
      }

      healthCheck = {
        command     = ["CMD-SHELL", "wget -qO- http://localhost:80/ || exit 1"]
        interval    = 30
        timeout     = 5
        retries     = 3
        startPeriod = 10
      }
    }
  ])

  tags = { Name = "${var.project_name}-task" }
}

# ─── SSM Parameters for Secrets ──────────────────────────────────────────────
resource "aws_ssm_parameter" "mongodb_uri" {
  name  = "/${var.project_name}/${var.environment}/MONGODB_URI"
  type  = "SecureString"
  value = var.mongodb_uri

  tags = { Name = "${var.project_name}-mongodb-uri" }
}

resource "aws_ssm_parameter" "jwt_secret" {
  name  = "/${var.project_name}/${var.environment}/JWT_SECRET"
  type  = "SecureString"
  value = var.jwt_secret

  tags = { Name = "${var.project_name}-jwt-secret" }
}

resource "aws_ssm_parameter" "jwt_refresh_secret" {
  name  = "/${var.project_name}/${var.environment}/JWT_REFRESH_SECRET"
  type  = "SecureString"
  value = var.jwt_refresh_secret

  tags = { Name = "${var.project_name}-jwt-refresh-secret" }
}

# ─── ECS Service ─────────────────────────────────────────────────────────────
resource "aws_ecs_service" "main" {
  name            = "${var.project_name}-service"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.main.arn
  desired_count   = 1
  launch_type     = "FARGATE"

  network_configuration {
    subnets          = [aws_subnet.public_a.id, aws_subnet.public_b.id]
    security_groups  = [aws_security_group.ecs_tasks.id]
    assign_public_ip = true
  }

  # Register frontend container with ALB
  load_balancer {
    target_group_arn = aws_lb_target_group.frontend.arn
    container_name   = "frontend"
    container_port   = 80
  }

  # Register backend container with ALB
  load_balancer {
    target_group_arn = aws_lb_target_group.backend.arn
    container_name   = "backend"
    container_port   = 5000
  }

  depends_on = [aws_lb_listener.http]

  tags = { Name = "${var.project_name}-service" }
}

# ─── IAM policy for ECS execution role to read SSM params ───────────────────
resource "aws_iam_role_policy" "ecs_exec_ssm" {
  name = "${var.project_name}-ecs-exec-ssm-policy"
  role = aws_iam_role.ecs_task_execution.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = ["ssm:GetParameters", "ssm:GetParameter"]
      Resource = [
        aws_ssm_parameter.mongodb_uri.arn,
        aws_ssm_parameter.jwt_secret.arn,
        aws_ssm_parameter.jwt_refresh_secret.arn
      ]
    }]
  })
}
