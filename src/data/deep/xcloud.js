import { c, o, g } from './h.js';

// "Cloud" guide ko deep karne wala extra content
export default {
  more: {
    '1.': [
      '## Service models aur shared responsibility',
      '- **IaaS** (VM, network, disk: EC2, Compute Engine) tum OS se upar sab sambhalte ho. **PaaS** (App Engine, Elastic Beanstalk, Cloud Run, Heroku) code do, platform chalaye. **SaaS** (Gmail, Salesforce) seedha use. **FaaS/Serverless** (Lambda) function do, per-request charge. Jitna upar, utna kam control par kam operations.',
      '- **Shared responsibility model:** cloud provider "cloud ki" security (data center, hardware, hypervisor) sambhalta hai; tum "cloud ke andar" ki (IAM, data, OS patches IaaS me, network rules, app) sambhalte ho. Zyadatar breaches customer misconfiguration se hote hain.',
      '- **Fayde:** pay-as-you-go (CapEx -> OpEx), elastic scaling, global reach, managed services. **Nuksan:** vendor lock-in, unexpected bills, shared-responsibility ki galtiyan, latency/data residency.',
      '- **Deployment models:** public cloud, private, hybrid, multi-cloud. Multi-cloud ka matlab aksar complexity; sirf tab jab sach me zaroorat ho (regulation, resilience).',
      '- Cloud native ke 5 characteristics (NIST): on-demand self-service, broad network access, resource pooling, rapid elasticity, measured service.',
    ],
    '2.': [
      '## Region, AZ aur latency/availability ke faisle',
      g({ title: 'Region aur Availability Zones', n: [['u', 'Users', 20, 80, 'client'], ['lb', 'Load|Balancer', 160, 80, 'lb'], ['a', 'AZ-a|app + DB primary', 330, 20, 'svc', 150, 50], ['b', 'AZ-b|app + DB standby', 330, 140, 'svc', 150, 50]], e: [['u', 'lb', '', {}], ['lb', 'a', '', {}], ['lb', 'b', '', {}], ['a', 'b', 'sync replication', { b: 1, d: 1 }]], note: 'Ek region ke andar kai AZs (alag power/network). Ek AZ gira to doosra serve karta hai.' }),
      '- **Region** = geography ka cluster (ap-south-1 Mumbai). **AZ** = region ke andar alag data centers (kam latency, alag failure domain). **Edge/CDN POP** = users ke paas cache.',
      '- **Region chunne ke factors:** user se latency, **data residency/compliance** (India ka data India me), service availability, **price** (regions me alag), disaster recovery pair.',
      '- **Availability:** single AZ = AZ gira to down. **Multi-AZ** (standard production) = HA. **Multi-region** = DR/global latency, par mehnga aur complex (data replication, failover).',
      '- **SLA nines:** 99.9% = ~8.8 ghante/saal downtime, 99.99% = ~53 min, 99.999% = ~5 min. Services ke SLA multiply hote hain (do 99.9% dependencies = ~99.8%).',
      '- **DR terms:** **RPO** (kitna data khona manjoor), **RTO** (kitni der me wapas). Strategies: Backup & restore (sasta, dheema) -> Pilot light -> Warm standby -> Active-active (mehnga, tez).',
    ],
    '3.': [
      '## IAM: users, roles, policies ka sahi use',
      '- **Principal** (user/role/service) + **Policy** (JSON: kya allow/deny) + **Resource**. Default **deny**; explicit deny sab par bhari. **Roles** temporary credentials deti hain (EC2/Lambda/CI/OIDC); **long-lived access keys** se bacho.',
      c(`{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:GetObject", "s3:PutObject"],
    "Resource": "arn:aws:s3:::my-app-uploads/*",
    "Condition": { "IpAddress": { "aws:SourceIp": "203.0.113.0/24" } }
  }]
}`),
      '- **Least privilege:** `"Action": "*", "Resource": "*"` kabhi nahi. Chhoti permission se shuru, access analyzer/CloudTrail se dekho kya use hua, trim karo.',
      '- **Account security:** root account par MFA aur use nahi karna, roz ke kaam IAM Identity Center (SSO) / roles se, MFA sab humans par, alag accounts per environment (dev/prod) **AWS Organizations** me, SCPs se guardrails.',
      '- App ko credentials code me nahi: instance/pod role (IRSA/Workload Identity), env se nahi. Leaked key milte hi **deactivate + rotate**.',
      '- **Audit:** CloudTrail (kisne kya API call kiya), Config (resource changes), GuardDuty (threat detection). Billing alarm lagao.',
    ],
    '4.': [
      '## Compute chunna: VM, container ya serverless',
      c(`VM (EC2)        : poora control, legacy/long-running/special OS.   Tum patch, scale, secure karte ho.
Containers      : portable, kai services.  ECS/Fargate (simple), EKS/GKE (K8s, powerful), Cloud Run (container + serverless).
Serverless (λ)  : event-driven, spiky traffic, zero idle cost.  Cold start, 15 min limit, vendor lock.
PaaS            : sabse kam ops, kam control.`),
      '- **Decision tree:** stateless HTTP API + kam ops chahiye -> Cloud Run/Fargate/App Runner. Bahut events/cron/glue -> Lambda. Kai teams, complex platform -> Kubernetes. GPU/legacy -> VM.',
      '- **Pricing models:** On-demand (flexible), **Reserved/Savings Plan** (1-3 saal commit, 30-70% sasta, steady load), **Spot/Preemptible** (90% tak sasta, kabhi bhi cheen sakte hain: batch/stateless), Free tier.',
      '- **Auto Scaling Group:** min/desired/max instances, scale policy (CPU 60% target, request count), health checks, launch template. Instances **stateless** rakho (state DB/S3/Redis me) taaki kabhi bhi replace ho sakein.',
      c(`# Lambda (Python) + API Gateway
import json
def handler(event, context):
    name = (event.get("queryStringParameters") or {}).get("name", "world")
    return {"statusCode": 200, "headers": {"Content-Type": "application/json"},
            "body": json.dumps({"hello": name})}`),
      '- **Serverless gotchas:** cold start (provisioned concurrency), timeout, concurrency limits, DB connections (RDS Proxy), local testing/observability, runaway cost jab loop ban jaye.',
    ],
    '5.': [
      '## Storage ke prakaar aur S3 ka sahi use',
      '- **Object (S3/GCS/Blob):** files/media/backups/data lake, practically unlimited, HTTP API, 11 nines durability, eventually-consistent nahi (ab strong). **Block (EBS/Persistent Disk):** ek VM ki disk (DB). **File (EFS/FSx):** shared NFS, kai servers.',
      '- **S3 storage classes:** Standard -> Infrequent Access -> Glacier (archive, sasta, retrieval dheema). **Lifecycle rules** se 30 din baad IA, 90 din baad Glacier, 1 saal baad delete: kharcha kam.',
      c(`# Presigned URL: private file ko limited time ke liye share, bina public kiye
import boto3
s3 = boto3.client("s3")
url = s3.generate_presigned_url("get_object",
        Params={"Bucket": "my-app-uploads", "Key": "invoices/991.pdf"}, ExpiresIn=300)
# Upload ke liye bhi generate_presigned_post / put_object`),
      '- **Security:** Block Public Access ON, bucket policy least privilege, encryption (SSE-S3/KMS), versioning (galti se delete se bachao), access logs, MFA delete.',
      '- **Pattern:** user browser se seedha S3 par presigned URL se upload (server ka bandwidth bachta), phir event (S3 -> SQS/Lambda) se processing; CDN (CloudFront) se serve.',
      '- Data transfer out aur requests par bhi charge hota hai, sirf GB-month nahi.',
    ],
    '6.': [
      '## Database choose karna aur managed ke fayde',
      '- **Managed relational (RDS/Cloud SQL/Aurora):** backups, patching, Multi-AZ failover, read replicas khud. Default choice jab transactions/joins chahiye.',
      '- **NoSQL:** DynamoDB/Firestore/Cosmos (key-value/document, bahut scale, predictable latency, access patterns pehle se sochne padte hain), **Redis/ElastiCache** (cache, sessions), **OpenSearch** (search), **Redshift/BigQuery/Snowflake** (analytics/warehouse), **Timestream/Influx** (time series).',
      c(`Multi-AZ  : standby alag AZ me (sync) -> failover (HA), read serve nahi karta
Read replica : async copy -> read scale, thoda lag; DR ke liye region me bhi
Backups  : automated snapshots + PITR (point-in-time recovery), restore ka test
Connection: pooling (RDS Proxy/pgbouncer), serverless se connection storm bachao`),
      '- **Kya store kahan:** transaction data -> RDS; sessions/cache -> Redis; files -> S3 (DB me blob nahi); search -> OpenSearch; analytics -> warehouse (OLTP DB par heavy reports nahi).',
      '- **Security:** private subnet me, public access nahi, encryption at rest + TLS, IAM auth/secrets manager se credentials, security group sirf app se.',
    ],
    '7.': [
      '## VPC ka design: subnets, routing, security',
      g({ title: 'Standard 3-tier VPC', n: [['i', 'Internet', 20, 80, 'ext'], ['igw', 'Internet|Gateway', 150, 80, 'lb'], ['alb', 'ALB|public subnet', 300, 20, 'lb'], ['app', 'App servers|private subnet', 300, 120, 'svc'], ['db', 'Database|private (isolated)', 480, 120, 'db'], ['nat', 'NAT GW|public', 480, 20, 'lb']], e: [['i', 'igw', '', { b: 1 }], ['igw', 'alb', '', {}], ['alb', 'app', '', {}], ['app', 'db', '', {}], ['app', 'nat', 'outbound', { d: 1 }]], note: 'Sirf ALB public; app aur DB private. Outbound internet NAT se.' }),
      '- **VPC** = tumhara private network (CIDR, jaise `10.0.0.0/16`). **Subnet** = VPC ka hissa ek AZ me. **Public subnet** = route table me Internet Gateway; **private** = nahi (outbound ke liye NAT Gateway). **Route table** traffic ka raasta.',
      '- **Security Group** (instance level, **stateful**, sirf allow rules) vs **NACL** (subnet level, **stateless**, allow+deny). SG chaining: DB ka SG sirf app ke SG se 5432 allow kare.',
      c(`ALB SG   : in 443 from 0.0.0.0/0
App SG   : in 8000 from ALB SG
DB SG    : in 5432 from App SG       # internet se kabhi nahi`),
      '- **Connectivity:** VPC peering / Transit Gateway (VPCs ke beech), VPN/Direct Connect (on-prem), **VPC endpoints/PrivateLink** (S3/DynamoDB/services ko internet ke bina private reach), bastion ya SSM Session Manager (SSH ki jagah).',
      '- CIDR overlap mat karo (baad me peering nahi hoti). Pehle se bade ranges plan karo. NAT Gateway ka hourly + data charge dhyan rakho.',
    ],
    '8.': [
      '## Load balancer, scaling aur reliability patterns',
      '- **ALB** (L7: HTTP, path/host routing, WebSocket), **NLB** (L4: TCP/UDP, ultra-low latency, static IP), Global LB/CDN. Health checks unhealthy targets ko bahar rakhte hain.',
      '- **Reliability patterns:** multi-AZ, **timeouts + retries with exponential backoff + jitter**, **circuit breaker**, bulkheads, queues se decouple (SQS), idempotent consumers, graceful degradation, chaos testing.',
      c(`# Retry with backoff + jitter
import random, time
def call_with_retry(fn, tries=5, base=0.2):
    for i in range(tries):
        try: return fn()
        except Exception:
            if i == tries - 1: raise
            time.sleep(random.uniform(0, base * 2 ** i))   # full jitter`),
      '- **Scaling signals:** CPU/memory, request count per target, queue depth (workers), custom metrics. Scale-out fast, scale-in slow. Warm-up time ka dhyan.',
      '- **Cache layers:** CDN (static + API cache), Redis, DB read replicas. **SPOF hatao:** har layer me 2+ (LB, app, DB standby, NAT per AZ).',
    ],
    '9.': [
      '## Monitoring aur cost control (FinOps)',
      '- **3 pillars:** metrics (CloudWatch/Prometheus), logs (CloudWatch Logs/ELK/Loki), traces (X-Ray/OpenTelemetry). **Alerts** symptoms par (error rate, latency p95, saturation), har alert par action/runbook. **SLO/error budget** se release speed tay karo.',
      '- **Well-Architected 6 pillars:** Operational Excellence, Security, Reliability, Performance Efficiency, Cost Optimization, Sustainability.',
      '- **Cost control checklist:** budgets + billing alerts, tagging (team/env/app) se cost allocation, idle resources hatao (unattached EBS, purane snapshots, stopped but billed), **right-size** instances, autoscale in, Savings Plans/RI steady load par, Spot batch par, S3 lifecycle, NAT/data-transfer (cross-AZ/region/egress) ka dhyan, dev/test off-hours band, Cost Explorer review har hafte.',
      '- **Common bill shocks:** NAT Gateway data processing, cross-region transfer, log ingestion, over-provisioned RDS, runaway Lambda loop, forgotten GPU instance.',
      c(`# Zaroori tags
Owner=team-payments  Env=prod  App=checkout  CostCenter=1234`),
    ],
    '10.': [
      '## AWS / GCP / Azure mapping aur ek deploy walkthrough',
      c(`Compute      EC2            | Compute Engine      | Virtual Machines
Container    ECS/Fargate    | Cloud Run           | Container Apps / ACI
Kubernetes   EKS            | GKE                 | AKS
Serverless   Lambda         | Cloud Functions     | Azure Functions
Object store S3             | Cloud Storage       | Blob Storage
Relational   RDS/Aurora     | Cloud SQL/AlloyDB   | Azure SQL / PG Flexible
NoSQL        DynamoDB       | Firestore/Bigtable  | Cosmos DB
Queue/Pub    SQS/SNS        | Pub/Sub             | Service Bus / Event Grid
CDN          CloudFront     | Cloud CDN           | Front Door / CDN
IAM          IAM            | IAM                 | Entra ID + RBAC
IaC          CloudFormation | Deployment Manager  | ARM/Bicep   (sab jagah Terraform)`),
      '## Web app deploy (AWS ke example par, step-by-step)',
      '- 1) Naya account + MFA + budget alert + IAM Identity Center. 2) VPC (2 AZ, public+private subnets). 3) RDS PostgreSQL private subnet, Multi-AZ, secrets manager. 4) Docker image ECR me. 5) ECS Fargate service private subnet me, task role, logs CloudWatch me. 6) ALB (HTTPS, ACM certificate) public subnet. 7) Route 53 domain -> ALB. 8) S3 + CloudFront static frontend. 9) CI/CD (OIDC role) se deploy. 10) Alarms (5xx, CPU, DB connections), dashboard, backups test.',
      '- Sab kuch console se click karne ke bajaye **Terraform** me likho (repeatable, reviewable). Chhote app ke liye Cloud Run/App Runner ya Vercel+managed DB bahut kam kaam me wahi result deta hai.',
    ],
    '11.': [
      '## Interview Q&A aur certification path',
      '- **Region vs AZ?** Geography vs us ke andar alag data centers; HA ke liye multi-AZ.',
      '- **Security group vs NACL?** Instance stateful allow-only vs subnet stateless allow+deny.',
      '- **Vertical vs horizontal scaling?** Bada instance vs zyada instances (stateless + LB).',
      '- **Highly available 3-tier app design karo:** multi-AZ ALB + ASG app (private) + Multi-AZ RDS (private) + S3/CloudFront + Redis; monitoring + backups.',
      '- **Bill achanak badh gaya, kya dekhoge?** Cost Explorer service/tag-wise, NAT/data transfer, naye resources, Lambda loops, CloudTrail se kisne banaya.',
      '- **S3 bucket public ho gaya, kya karoge?** Block Public Access, policies audit, CloudTrail/access logs se exposure, data rotate/notify, Config/Access Analyzer se rokna.',
      '- **IAM user vs role?** Long-lived identity vs temporary credentials assume karne wali.',
      '- **RPO/RTO?** Data loss limit vs recovery time.',
      '- **Serverless kab nahi?** Long-running, steady high load (container sasta), strict latency (cold start), heavy local state.',
      '- **Certification path:** Cloud Practitioner (basic) -> Solutions Architect Associate (sabse popular) -> Developer/SysOps/DevOps Professional. GCP: Associate Cloud Engineer. Azure: AZ-900 -> AZ-104.',
    ],
  },
  add: [
    {
      title: '12. Cloud architecture practice: 3 designs (diagram ke saath)',
      def: 'Cloud architecture practice means translating requirements into concrete service choices with explicit availability, security, scaling and cost decisions, for example a three-tier web app, an event-driven image pipeline and a static site with a serverless API.',
      lines: [
        '## Design 1: 3-tier web app (high availability)',
        '- Requirement: 50K users/day, 99.9%, payment data. **Design:** Route 53 -> CloudFront -> ALB (public, 2 AZ) -> ECS Fargate (private, autoscale 2-10) -> RDS PostgreSQL Multi-AZ (private) + ElastiCache Redis. S3 uploads (presigned). Secrets Manager. WAF on ALB/CloudFront.',
        '- **Kyun:** multi-AZ = AZ failure survive; private subnets = DB internet se door; CDN + cache = latency/cost; WAF = common attacks. **Cost levers:** Savings Plan, NAT per AZ ki jagah VPC endpoints, log retention.',
        '## Design 2: Event-driven image pipeline',
        g({ title: 'Image processing pipeline', n: [['u', 'User|browser', 20, 80, 'client'], ['s3', 'S3 uploads', 160, 80, 'db'], ['q', 'SQS|queue + DLQ', 300, 80, 'queue'], ['w', 'Workers|(Lambda/Fargate)', 450, 80, 'svc'], ['o', 'S3 thumbs|+ DynamoDB meta', 620, 80, 'db']], e: [['u', 's3', 'presigned PUT', {}], ['s3', 'q', 'event', {}], ['q', 'w', 'poll', {}], ['w', 'o', 'save', {}]], note: 'Queue spikes ko smooth karti hai; DLQ failed jobs rakhti hai; workers independent scale.' }),
        '- **Kyun:** upload server par nahi (presigned), queue se decouple + retry, workers idempotent (same image dobara aaye to safe), DLQ + alarm. Scale = queue depth.',
        '## Design 3: Static site + serverless API (sabse sasta)',
        '- S3 + CloudFront (React build), API Gateway + Lambda, DynamoDB, Cognito (auth), Route 53, ACM. Kam traffic par mahine ka bill ~ chhota; scale automatic; ops lagbhag zero. **Trade-off:** cold start, vendor lock-in, relational queries mushkil.',
        '## Har design ke liye 8 sawal (interview framework)',
        '- 1) Users/traffic? 2) Availability target (SLO)? 3) Data kya aur kitna, consistency? 4) Latency/geo? 5) Security/compliance? 6) Failure modes (AZ/region/dependency)? 7) Cost budget? 8) Team ka ops skill? Phir services chuno aur **kyun** batao.',
        '> Har design ko Terraform me likhne ki koshish karo: ye cloud + IaC dono practice ho jati hai.',
      ],
    },
  ],
};
