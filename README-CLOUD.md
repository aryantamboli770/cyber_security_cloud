# OLMS Cloud Deployment

This project deploys to AWS ECS Fargate, sitting behind an ALB and CloudFront + WAF.

**Important Note on Pricing**: 
ECS Fargate does **NOT** have a perpetual free tier. It costs ~$15/month for small continuous workloads.
**Ensure you run `terraform destroy` when your demo is complete to avoid charges.**

## Steps to Deploy

1. Make sure you have whitelisted `0.0.0.0/0` in your MongoDB Atlas cluster.
2. Initialize and apply Terraform:
```bash
cd infrastructure
terraform init
terraform apply -var="mongodb_uri=YOUR_URI" -var="jwt_secret=YOUR_SECRET"
```
3. Get the Terraform outputs and configure your GitHub Secrets.
4. Push to `main` branch to trigger GitHub Actions.
5. In your local `.env` file or Cloud ECS env, make sure you add `ALB_ARN_SUFFIX` (obtained from terraform outputs) so CloudWatch metrics work.

To destroy:
```bash
terraform destroy -var="mongodb_uri=YOUR_URI" -var="jwt_secret=YOUR_SECRET"
```
