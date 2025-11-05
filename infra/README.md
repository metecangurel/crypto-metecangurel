# Infrastructure Notes (AWS)

## Recommended Services

- **ECS on Fargate**: Deploy backend Node.js API + workers as separate services.
- **Application Load Balancer**: Front traffic to the backend service, terminate TLS, integrate with AWS WAF for rate limiting.
- **Amazon ElastiCache (Redis)**: Managed Redis cluster for caching, stream fan-out, and BullMQ queues.
- **Amazon RDS (PostgreSQL)**: Store historical analytics, news sentiment, whale transaction archives.
- **Amazon MSK (Kafka)** or **Amazon SQS**: Optional event backbone for multi-service streaming (news ingestion, alert fan-out).
- **Amazon CloudFront + S3**: Serve the static React frontend globally with caching.
- **Amazon OpenSearch**: Optional for full-text news search and anomaly detection.

## Observability & Operations

- **Amazon CloudWatch** for logs, metrics, alarms.
- **Prometheus-compatible metrics** scraped via AWS Distro for OpenTelemetry or Prometheus on ECS sidecars.
- **AWS Secrets Manager / SSM Parameter Store** for API keys (Glassnode, CryptoQuant, Telegram).

## Deployment Pipeline

1. Build Docker images with GitHub Actions or AWS CodeBuild.
2. Push to Amazon ECR.
3. Deploy via AWS CDK or Terraform defining ECS services, task definitions, and networking.
4. Configure autoscaling based on CPU/memory and custom CloudWatch metrics (e.g., queue depth, websocket connections).

## Networking

- Place services in private subnets with NAT gateways; expose ALB + CloudFront only.
- Use Security Groups to restrict Redis/Postgres access to ECS tasks.
- Enable AWS Shield Advanced + WAF for DDoS protection.

## Approximate Monthly Operating Costs

> These ballpark estimates use us-east-1 public pricing as of Q1 2024, assume 730 hours/month, and focus on the initial liquidation-stream MVP footprint. Adjust for reserved capacity, savings plans, traffic, or scale-out requirements.

### AWS Managed Stack

| Component | Assumptions | Est. Monthly Cost |
| --- | --- | --- |
| **ECS Fargate (API + worker)** | Two services, each 0.5 vCPU / 1 GiB task running 24/7.<br/>Cost = 2 × [(0.04048 × 0.5) + (0.004445 × 1)] × 730 | **≈ $118** |
| **Application Load Balancer** | Single ALB, light traffic (~1 LCU).<br/>0.0225 × 730 + 0.008 × 730 | **≈ $22** |
| **Amazon ElastiCache (Redis)** | t4g.small node (1.37 GiB) + standard storage. | **≈ $25** |
| **Amazon RDS PostgreSQL** | db.t4g.small, 20 GiB gp3 storage (~$0.10/GB-month). | **≈ $35** |
| **Amazon CloudFront + S3** | 200 GB data transfer out, 20 GB storage, 1M requests. | **≈ $25** |
| **CloudWatch Logs & metrics** | ~50 GB logs ingest, basic alarms. | **≈ $10** |
| **NAT Gateway (optional)** | One NAT for private subnets. 0.048 × 730 + 100 GB data × 0.045 | **≈ $55** |
| **Total** |  | **≈ $290/month** |

_Exclusions_: Premium support, Secrets Manager API calls (<$5), data egress spikes, and glassnode/CryptoQuant API subscriptions.

### Single-Server Docker Host

| Component | Assumptions | Est. Monthly Cost |
| --- | --- | --- |
| **Compute VM** | 2 vCPU / 4 GiB instance (e.g., AWS EC2 t3.medium on savings plan or Hetzner CX31). | **$25–$45** |
| **Managed Redis** | If self-managed on host: $0 (operational overhead).<br/>Managed alternative (Upstash 1 GB pro tier). | **$0–$20** |
| **Managed PostgreSQL** | AWS RDS db.t4g.micro ($18) or DigitalOcean 1 GB basic cluster ($15). | **$15–$20** |
| **Object storage / CDN** | Cloudflare R2 + CDN or S3 Standard 20 GB + 200 GB egress. | **$5–$15** |
| **Monitoring & alerts** | Grafana Cloud / BetterStack entry tiers. | **$0–$10** |
| **Total** | Running everything on a single host with managed DB/cache services. | **≈ $45–$110/month** |

_Operational notes_: The Docker host option shifts reliability duties (backups, failover, patching) to the team but reduces monthly spend. Startups commonly begin on a ~$60/month stack and migrate to the managed AWS architecture when scale, compliance, or uptime requirements grow.
