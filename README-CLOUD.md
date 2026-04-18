# OLMS — Cloud Deployment Guide

Complete guide for deploying the OLMS Security Demo project to AWS.

---

## 1. Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| AWS CLI | v2+ | `brew install awscli` or [docs](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html) |
| Terraform | ≥ 1.5 | `brew install terraform` |
| Docker Desktop | Latest | [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop/) |
| Node.js | 18+ | `brew install node@18` |
| Git | Latest | `brew install git` |

**AWS Account Requirements:**
- Free tier eligible account
- IAM user with admin access (for initial Terraform setup)
- `aws configure` completed with access key and secret

**GitHub Repository:**
- Code pushed to a GitHub repo
- Repository settings → Secrets → Add:
  - `AWS_ROLE_ARN`: IAM role ARN from Terraform output (`github_actions_role_arn`)

---

## 2. Local Docker Run (No AWS Needed)

The fastest way to test the full stack locally:

```bash
# 1. Create .env file with your MongoDB Atlas URI
cp .env.example .env
# Edit .env with your values

# 2. Build and run both containers
docker-compose up --build

# 3. Access the application
#    Frontend: http://localhost:3000
#    Backend:  http://localhost:5000/api/books
```

**Stop containers:**
```bash
docker-compose down
```

**Rebuild after code changes:**
```bash
docker-compose up --build --force-recreate
```

---

## 3. AWS Deployment Steps

### Step 1: Initialize Terraform

```bash
cd infrastructure
terraform init
```

### Step 2: Preview the infrastructure

```bash
terraform plan \
  -var="mongodb_uri=mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/olms" \
  -var="jwt_secret=your_very_long_secret_key_minimum_32_chars"
```

### Step 3: Deploy infrastructure

```bash
terraform apply \
  -var="mongodb_uri=mongodb+srv://user:pass@cluster0.xxxxx.mongodb.net/olms" \
  -var="jwt_secret=your_very_long_secret_key_minimum_32_chars"

# Type 'yes' when prompted
```

### Step 4: Push Docker images to ECR

```bash
# Get ECR login
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin $(terraform output -raw ecr_backend_url | cut -d/ -f1)

# Build & push backend
docker build --platform linux/amd64 -t $(terraform output -raw ecr_backend_url):latest ./backend
docker push $(terraform output -raw ecr_backend_url):latest

# Build & push frontend
docker build --platform linux/amd64 -t $(terraform output -raw ecr_frontend_url):latest ./frontend
docker push $(terraform output -raw ecr_frontend_url):latest
```

### Step 5: Force ECS deployment

```bash
aws ecs update-service \
  --cluster olms-cluster \
  --service olms-service \
  --force-new-deployment
```

### Step 6: Access the application

```bash
# Get CloudFront URL
terraform output cloudfront_domain_name

# Get ALB direct URL
terraform output alb_dns_name
```

### Automated: Push to `main` branch

After the initial setup, every push to `main` triggers the GitHub Actions pipeline:
1. **Test** → validates security scripts
2. **Build** → builds Docker images and pushes to ECR
3. **Deploy** → updates ECS service with new images

---

## 4. Security Architecture Explanation

### WAF ↔ STRIDE Connection

| WAF Rule | STRIDE Threat Blocked | How |
|----------|----------------------|-----|
| CommonRuleSet | **Information Disclosure** (NoSQL Injection) | Blocks SQL/NoSQL injection patterns at the edge |
| CommonRuleSet | **Tampering** | Blocks malformed request payloads |
| KnownBadInputsRuleSet | **Spoofing** | Blocks known exploit payloads and crawlers |
| Rate Limit (2000/5min) | **Denial of Service** | Throttles flood attacks before they reach the app |

### IAM Least Privilege

- **ECS Task Execution Role**: Can *only* pull ECR images and write CloudWatch logs
- **ECS Task Role**: Can *only* read/write to the OLMS S3 bucket
- **GitHub Actions Role**: Can *only* push ECR images and update ECS services
- No role has full admin access — each has precisely the permissions it needs

### Security Group Isolation

```
Internet → ALB SG (ports 80, 443 ONLY)
              ↓
         ECS SG (ports 80, 5000 ONLY from ALB SG)
              ↓
         MongoDB Atlas (outbound only — no inbound from internet)
```

ECS containers are **never directly accessible** from the internet. All traffic must pass through the ALB, which itself is behind CloudFront + WAF.

### CloudWatch Monitoring

- **CPU > 80%** → Email alert via SNS (potential DDoS or resource exhaustion)
- **5xx errors > 10/5min** → Email alert (application errors, potential attacks)
- **WAF blocked requests** → Visible on CloudWatch dashboard (attack detection proof)
- All container stdout/stderr → CloudWatch Log Groups (forensic analysis)

---

## 5. Cost Estimate (AWS Free Tier)

| Service | Free Tier Allowance | OLMS Usage | Monthly Cost |
|---------|-------------------|------------|-------------|
| ECS Fargate | 750 hours/month (first 12 months) | ~730 hours | **$0** |
| CloudFront | 1 TB data transfer/month | < 1 GB | **$0** |
| ALB | 750 hours + 15 LCU/month | ~730 hours, < 1 LCU | **$0** |
| S3 | 5 GB storage | < 100 MB | **$0** |
| CloudWatch | 10 custom metrics, 5 GB logs | < 1 GB | **$0** |
| ECR | 500 MB storage | < 500 MB | **$0** |
| WAF | Not in free tier | 1 Web ACL + 3 rules | **~$6/month** |
| SSM Parameters | Standard tier free | 3 parameters | **$0** |
| **Total** | | | **~$6/month** |

> **To avoid charges**: Run `terraform destroy` when the demo is complete. All resources will be deleted.

```bash
cd infrastructure
terraform destroy \
  -var="mongodb_uri=dummy" \
  -var="jwt_secret=dummy"
# Type 'yes' to confirm
```

---

## 6. Troubleshooting

| Problem | Solution |
|---------|----------|
| ECS tasks failing to start | Check CloudWatch logs: `/olms/backend` and `/olms/frontend` |
| MongoDB connection refused | Whitelist `0.0.0.0/0` in MongoDB Atlas Network Access |
| Docker build fails on M1/M2 Mac | Ensure `--platform linux/amd64` flag is used |
| WAF blocking legitimate requests | Check WAF sampled requests in AWS Console |
| GitHub Actions OIDC fails | Verify `AWS_ROLE_ARN` secret matches `terraform output github_actions_role_arn` |
| `terraform init` provider error | Run `terraform init -upgrade` |
