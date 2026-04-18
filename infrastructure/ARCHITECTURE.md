# OLMS — AWS Architecture

This document describes the cloud deployment architecture for the Online Library Management System.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                                AWS CLOUD (us-east-1)                                │
│                                                                                     │
│  ┌───────────────┐     ┌───────────────┐     ┌──────────────────────────────────┐   │
│  │   USERS        │     │   CloudFront   │     │        AWS WAFv2                │   │
│  │  (Browser)     │────▶│   CDN          │────▶│  • CommonRuleSet (SQLi/XSS)     │   │
│  │                │     │  :443 (HTTPS)  │     │  • KnownBadInputs               │   │
│  └───────────────┘     │  PriceClass_100│     │  • Rate Limit: 2000/5min/IP     │   │
│                         └───────┬───────┘     └────────────┬─────────────────────┘   │
│                                 │                          │                         │
│                                 │   ┌──────────────────────┘                         │
│                                 ▼   ▼                                                │
│  ┌──────────────────────────────────────────────────────────────────────────────┐    │
│  │                        PUBLIC SUBNET (10.0.1.0/24)                          │    │
│  │                                                                              │    │
│  │  ┌─────────────────────────────────────────────┐                             │    │
│  │  │         Application Load Balancer            │                             │    │
│  │  │              (internet-facing)               │                             │    │
│  │  │                                              │                             │    │
│  │  │  :80 ──────┬──── /* ────▶ Frontend TG (:80)  │                             │    │
│  │  │            └── /api/* ──▶ Backend TG (:5000)  │                             │    │
│  │  └──────────────────┬──────────────┬────────────┘                             │    │
│  │                     │              │                                           │    │
│  │       ┌─────────────▼──┐  ┌────────▼──────────┐                               │    │
│  │       │ ECS Fargate     │  │ ECS Fargate       │                               │    │
│  │       │ ┌─────────────┐ │  │ ┌──────────────┐  │                               │    │
│  │       │ │  Frontend   │ │  │ │  Backend     │  │                               │    │
│  │       │ │  (Nginx)    │ │  │ │  (Express)   │  │                               │    │
│  │       │ │  Port 80    │ │  │ │  Port 5000   │  │                               │    │
│  │       │ └─────────────┘ │  │ └──────┬───────┘  │                               │    │
│  │       └─────────────────┘  └────────┼──────────┘                               │    │
│  │                                     │                                           │    │
│  └─────────────────────────────────────┼───────────────────────────────────────────┘    │
│                                        │                                                │
│  ┌─────────────────────────────────────┼───────────────────────────────────────────┐    │
│  │                      PRIVATE SUBNET (10.0.2.0/24)                               │    │
│  │                                     │                                           │    │
│  │                     ┌───────────────▼──────────────┐                             │    │
│  │                     │     MongoDB Atlas (External)  │                             │    │
│  │                     │     (VPC Peering / Internet)  │                             │    │
│  │                     │     Free M0 Cluster           │                             │    │
│  │                     └──────────────────────────────┘                             │    │
│  └──────────────────────────────────────────────────────────────────────────────────┘    │
│                                                                                         │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────────────────────────┐  │
│  │   Amazon S3       │  │  CloudWatch       │  │           IAM                        │  │
│  │                   │  │                   │  │                                      │  │
│  │  Static Assets    │  │  Log Groups:      │  │  • ECS Task Execution Role           │  │
│  │  (via CloudFront  │  │   /olms/backend   │  │  • ECS Task Role (S3 access)         │  │
│  │   OAI access)     │  │   /olms/frontend  │  │  • GitHub OIDC Role (CI/CD)          │  │
│  │                   │  │   aws-waf-logs-*  │  │                                      │  │
│  │  Versioning: ON   │  │                   │  │  Security Groups:                    │  │
│  │  CORS: enabled    │  │  Alarms:          │  │  • ALB SG: 80,443 from 0.0.0.0/0    │  │
│  │                   │  │   CPU > 80%       │  │  • ECS SG: 80,5000 from ALB SG only │  │
│  │                   │  │   5xx > 10        │  │                                      │  │
│  │                   │  │                   │  │  SSM Parameters:                     │  │
│  │                   │  │  Dashboard:       │  │  • MONGODB_URI (SecureString)         │  │
│  │                   │  │   4-widget panel   │  │  • JWT_SECRET (SecureString)          │  │
│  └──────────────────┘  └──────────────────┘  └──────────────────────────────────────┘  │
│                                                                                         │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

## Data Flow

```
1. User (HTTPS) ──▶ CloudFront ──▶ WAF (filter SQLi/XSS/floods) ──▶ ALB
2. ALB routes:
   • /* ──────▶ Frontend container (Nginx :80) ──▶ serves React SPA
   • /api/* ──▶ Backend container (Express :5000)
3. Backend ──▶ MongoDB Atlas (TLS encrypted, free M0 cluster)
4. Static assets served from S3 via CloudFront /static/* path
5. All container logs ──▶ CloudWatch Log Groups
6. WAF metrics ──▶ CloudWatch ──▶ SNS alarms (email)
```

## Security Boundaries

| Layer | Component | Protection |
|-------|-----------|------------|
| Edge | CloudFront | HTTPS termination, DDoS L3/L4 (AWS Shield Standard) |
| Edge | WAF | SQLi/XSS blocking, rate limiting (2000 req/5min/IP) |
| Network | ALB SG | Only ports 80/443 open to internet |
| Network | ECS SG | Only accepts traffic from ALB — no direct internet access |
| Application | Express middleware | express-rate-limit, helmet, mongo-sanitize, xss-clean |
| Data | MongoDB Atlas | TLS, IP whitelist, authentication |
| Secrets | SSM Parameter Store | SecureString encryption for DB URI and JWT secrets |
| CI/CD | GitHub OIDC | No long-lived AWS credentials stored anywhere |

## Port Map

| Component | Port | Accessible From |
|-----------|------|-----------------|
| CloudFront | 443 | Internet |
| ALB | 80 | CloudFront |
| Frontend (Nginx) | 80 | ALB only |
| Backend (Express) | 5000 | ALB only |
| MongoDB Atlas | 27017 | Backend container only (TLS) |
