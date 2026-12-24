import { c, o, g } from './h.js';

// "Terraform" guide ko deep karne wala extra content
export default {
  more: {
    '1.': [
      '## IaC kyun, aur Terraform kaise sochta hai',
      '- **IaC** = infrastructure ko code me likhna (version control, review, repeat, rollback). Console clicking se **drift**, "kisne kya badla" ka pata nahi, aur dobara banana mushkil.',
      '- **Declarative:** tum "kya chahiye" likhte ho (3 servers, 1 DB); Terraform actual state se compare karke **plan** (kya create/update/destroy hoga) banata hai, phir **apply** karta hai. Imperative scripts ki tarah step-by-step nahi.',
      g({ title: 'Terraform ka flow', n: [['c', '.tf files|(desired)', 20, 80, 'client'], ['t', 'terraform|plan/apply', 190, 80, 'svc'], ['s', 'State file|(known reality)', 370, 20, 'db'], ['p', 'Provider|(AWS/GCP/...)', 370, 140, 'ext'], ['r', 'Real|infrastructure', 560, 140, 'hl']], e: [['c', 't', '', {}], ['t', 's', 'compare', { b: 1 }], ['t', 'p', 'API calls', {}], ['p', 'r', 'create/update', {}]], note: 'State = Terraform ki yaaddaasht ki kaun si resource kis real ID se judi hai.' }),
      '- **Terraform vs doosre:** CloudFormation (sirf AWS), Pulumi (real languages: TS/Python), Ansible (config management, imperative-ish), CDK. Terraform multi-cloud aur sabse common. (License badlaav ke baad open fork **OpenTofu** bhi hai, syntax lagbhag same.)',
      '- Terraform **provisioning** ke liye hai (resources banana); server ke andar software install karna (config management) Ansible/cloud-init/Packer ka kaam hai.',
    ],
    '2.': [
      '## Core workflow, commands aur files',
      c(`terraform init        # providers/modules download, backend setup (.terraform/)
terraform fmt         # formatting
terraform validate    # syntax check
terraform plan -out=tfplan   # kya badlega (REVIEW karo!)
terraform apply tfplan       # exactly wahi plan chalao
terraform destroy            # sab hatao (savdhan)
terraform show ; terraform state list
terraform output`),
      c(`project/
  main.tf          # resources
  variables.tf     # inputs
  outputs.tf       # outputs
  providers.tf     # provider + version constraints
  versions.tf      # required_version
  terraform.tfvars # values (secrets nahi)
  .terraform.lock.hcl   # provider versions lock (COMMIT karo)
  .gitignore       # .terraform/, *.tfstate*, *.tfvars (agar secrets), tfplan`),
      '- **Plan symbols:** `+` create, `-` destroy, `~` update in-place, `-/+` **replace** (destroy+create: downtime/data loss ka risk, dhyan se padho).',
      '- `apply -auto-approve` sirf CI me jahan plan pehle review ho chuka ho. **Plan file** se apply karo taaki review aur apply me farak na ho.',
    ],
    '3.': [
      '## HCL syntax, references aur dependencies',
      c(`terraform {
  required_version = ">= 1.6"
  required_providers {
    aws = { source = "hashicorp/aws"
    version = "~> 5.0" }
  }
}
provider "aws" { region = "ap-south-1" }

resource "aws_s3_bucket" "uploads" {
  bucket = "raj-shop-uploads-\${var.env}"
  tags   = local.tags
}

resource "aws_s3_bucket_versioning" "uploads" {
  bucket = aws_s3_bucket.uploads.id          # reference => implicit dependency
  versioning_configuration { status = "Enabled" }
}`),
      '- **resource** `"type" "local_name"`; reference `type.name.attribute`. Terraform references se **dependency graph** banata hai aur independent resources parallel banata hai. Zaroorat par `depends_on = [...]` (explicit).',
      '- **Data source:** existing cheez padhna (`data "aws_ami" "ubuntu" {...}`), banana nahi. **Provider** plugin hai jo API se baat karta hai; `version = "~> 5.0"` pin karo.',
      '- **Block types:** `resource`, `data`, `variable`, `output`, `locals`, `module`, `provider`, `terraform`. Comments `#`, `//`, `/* */`.',
      c(`# Complete mini example: VPC + subnet + EC2
resource "aws_vpc" "main" { cidr_block = "10.0.0.0/16" }
resource "aws_subnet" "public" {
  vpc_id     = aws_vpc.main.id
  cidr_block = "10.0.1.0/24"
}
resource "aws_instance" "web" {
  ami           = data.aws_ami.ubuntu.id
  instance_type = "t3.micro"
  subnet_id     = aws_subnet.public.id
}`),
    ],
    '4.': [
      '## Variables, locals, outputs aur validation',
      c(`variable "env" {
  type        = string
  description = "dev | staging | prod"
  validation {
    condition     = contains(["dev", "staging", "prod"], var.env)
    error_message = "env dev/staging/prod me se ek ho."
  }
}
variable "instance_count" {
  type = number
  default = 2
}
variable "db_password" {
  type = string
  sensitive = true
}  # plan/output me chhupta hai
variable "tags" {
  type = map(string)
  default = {}
}

locals {
  name = "shop-\${var.env}"
  tags = merge(var.tags, { Env = var.env
  ManagedBy = "terraform" })
}

output "bucket_arn" { value = aws_s3_bucket.uploads.arn }
output "db_url" {
  value     = "postgres://app@\${aws_db_instance.db.address}/app"
  sensitive = true
}`),
      '- **Value dene ke tareeke (priority):** `-var` CLI > `*.auto.tfvars` > `terraform.tfvars` > `TF_VAR_name` env > default. Environment ke liye `-var-file=prod.tfvars`.',
      '- **Secrets:** `sensitive = true` sirf display chhupata hai; **state file me plain text rehta hai**. Isliye state encrypted remote backend me, aur secrets Secrets Manager/Vault se (`data` source) lo, tfvars me mat daalo.',
      c(`terraform plan -var-file=prod.tfvars
TF_VAR_db_password=$(vault kv get -field=pw secret/db) terraform apply`),
    ],
    '5.': [
      '## count, for_each, conditionals, functions',
      c(`# count: simple repeat (index se); for_each: stable keys (BEHTAR)
resource "aws_iam_user" "u" {
  for_each = toset(["asha", "ravi", "neha"])
  name     = each.key
}
# ravi hatayi to sirf ravi destroy hoga. count me beech ka item hatane par baaki shift ho jate hain (galat resources replace!)

resource "aws_instance" "web" {
  count         = var.env == "prod" ? 3 : 1          # conditional
  instance_type = var.env == "prod" ? "m5.large" : "t3.micro"
  # ...
}

variable "buckets" {
  default = { logs = { days = 30 }
  backups = { days = 365 } }
}
resource "aws_s3_bucket" "b" {
  for_each = var.buckets
  bucket   = "raj-\${each.key}"
}

# dynamic block: andar ke repeated blocks
resource "aws_security_group" "sg" {
  name = "web"
  dynamic "ingress" {
    for_each = [80, 443]
    content {
      from_port = ingress.value
      to_port = ingress.value
      protocol = "tcp"
      cidr_blocks = ["0.0.0.0/0"]
    }
  }
}`),
      '- **Functions:** `merge`, `lookup`, `concat`, `join`, `split`, `format`, `file`, `templatefile`, `cidrsubnet(var.cidr, 8, 1)`, `length`, `contains`, `try`, `coalesce`. Expressions: `[for x in list : upper(x)]`, `{for k, v in map : k => v}`, splat `aws_instance.web[*].id`.',
      '- Debug: `terraform console` me expressions try karo.',
    ],
    '6.': [
      '## State: sabse zaroori aur sabse khatarnak cheez',
      '- State (`terraform.tfstate`) resource <-> real ID ka mapping aur attributes rakhta hai. **Kho gayi to Terraform ko pata nahi kya bana hai** (dobara banane ki koshish karega).',
      '- Local state team me nahi chalti. **Remote backend** + **locking** (do log ek saath apply na karein) + encryption + versioning:',
      c(`terraform {
  backend "s3" {
    bucket         = "raj-tf-state"
    key            = "shop/prod/terraform.tfstate"
    region         = "ap-south-1"
    encrypt        = true
    dynamodb_table = "tf-locks"      # locking (naye version me use_lockfile = true)
  }
}`),
      '- State me **secrets plain text** hote hain: bucket private, versioning on, access strictly limited. State kabhi git me nahi.',
      '- **State commands:** `terraform state list/show`, `state mv a b` (rename/refactor bina destroy), `state rm x` (Terraform ko bhula do, resource rahega), `terraform import`, `terraform refresh`/`plan -refresh-only` (drift dekho).',
      '- **Drift:** kisi ne console se change kiya. `plan` dikhayega; ya to code me le aao ya apply se wapas karo. **Workspaces** ya (behtar) alag state per environment (alag folders/backends) blast radius chhota rakhne ke liye.',
      '- **Blast radius:** ek bada state = ek galti poora infra ko hila sakti hai. Network, data, apps ko alag states me todo.',
    ],
    '7.': [
      '## Modules aur environments ka structure',
      c(`modules/
  network/   main.tf variables.tf outputs.tf       # VPC, subnets
  app/       ...                                    # ECS service + ALB
envs/
  dev/   main.tf  backend.tf  dev.tfvars
  prod/  main.tf  backend.tf  prod.tfvars`),
      c(`# envs/prod/main.tf
module "network" {
  source   = "../../modules/network"
  cidr     = "10.10.0.0/16"
  azs      = ["ap-south-1a", "ap-south-1b"]
}
module "app" {
  source     = "../../modules/app"
  subnet_ids = module.network.private_subnet_ids      # ek module ka output doosre ka input
  image      = "ghcr.io/raj/api:\${var.image_tag}"
  env        = "prod"
}`),
      '- **Module** = reusable resources ka group (function ki tarah: inputs variables, outputs). Registry (`terraform-aws-modules/vpc/aws`) ya apna. Version pin: `version = "5.1.0"`; git source `?ref=v1.2.0`.',
      '- **Achha module:** ek kaam, kam inputs, sensible defaults, outputs, README. Zyada generic (50 variables) banane se bacho.',
      '- Environments ke beech code share (modules), config alag (tfvars/backend). Prod ko pehle dev/staging me chalao.',
    ],
    '8.': [
      '## Lifecycle, import aur safe refactoring',
      c(`resource "aws_db_instance" "db" {
  # ...
  lifecycle {
    prevent_destroy = true                 # galti se destroy/replace par error
    create_before_destroy = true           # replace me pehle naya, phir purana
    ignore_changes = [tags["LastScan"], engine_version]   # bahar se badalne wali cheezein ignore
  }
}`),
      c(`# Import (Terraform 1.5+: config me hi)
import {
  to = aws_s3_bucket.legacy
  id = "old-bucket-name"
}
# phir: terraform plan -generate-config-out=generated.tf

# Rename bina destroy (moved block)
moved {
  from = aws_instance.web
  to   = aws_instance.app
}`),
      '- **Replace ke risk:** kuch fields (jaise RDS identifier, subnet) badalne par resource destroy+create hota hai: data loss. Plan me `-/+` ya "forces replacement" hamesha padho.',
      '- **Refactor safely:** `moved` blocks, `state mv`, phir `plan` me "No changes" aana chahiye. Bade badlaav se pehle state backup.',
      '- `terraform taint`/`apply -replace=addr` ek resource ko zabardasti dobara banane ke liye.',
    ],
    '9.': [
      '## Testing, policy aur CI/CD me Terraform',
      c(`# PR par:
terraform fmt -check -recursive
terraform init -backend=false && terraform validate
tflint                               # best-practice/provider errors
checkov -d .   (ya tfsec / trivy config .)   # security misconfig (public bucket, open SG)
terraform plan -out=tfplan           # plan PR me comment ke roop me
# main merge par (approval ke baad):
terraform apply tfplan`),
      '- **Testing:** `terraform test` (native, .tftest.hcl), Terratest (Go, real infra banake check), plan assertions. Temporary environment banao aur destroy karo.',
      '- **Policy as code:** OPA/Conftest, Sentinel (TFC), Checkov rules: "koi S3 public nahi", "sab resources tagged", "sirf approved instance types".',
      '- **Pipeline:** Atlantis / Terraform Cloud / GitHub Actions + OIDC (long-lived cloud keys nahi). Plan sab ko dikhe, apply sirf approved main se, state lock, ek time par ek apply.',
      '- **Drift detection:** nightly `plan -detailed-exitcode` (exit 2 = changes) alert bheje.',
    ],
    '10.': [
      '## Best practices, security aur interview Q&A',
      '- Remote state + lock + encryption; provider/module versions pinned; chhote states; `prevent_destroy` critical data par; tags sab par; secrets state se door (secret manager); code review plan ke saath; least-privilege deploy role; naming convention; README + examples.',
      '- **Q: Terraform state kya hai, kyun zaroori?** Config aur real resources ka mapping; plan ke liye diff isi se; remote + lock team ke liye.',
      '- **Q: count vs for_each?** count index-based (list me beech se hatane par shift), for_each key-based stable (prefer).',
      '- **Q: terraform plan vs apply?** Plan preview (kuch nahi badalta), apply asli changes.',
      '- **Q: Drift kya hai, kaise handle?** Manual change; plan se pakdo; code me adopt ya apply se revert; console access restrict.',
      '- **Q: Secrets kaise handle?** Variables sensitive + state encrypted + secret manager; kabhi tfvars git me nahi.',
      '- **Q: Do log ek saath apply karein?** State locking rokta hai (DynamoDB/lockfile).',
      '- **Q: Existing infra Terraform me kaise laoge?** `import` block/command + config likhna + plan "no changes".',
      '- **Q: Module kab banayein?** Jab pattern 2+ jagah repeat ho aur ek clean interface ban sake.',
      '- **Q: Terraform vs Ansible?** Terraform provisioning (resources), Ansible configuration (servers ke andar), dono saath chal sakte hain.',
    ],
  },
  add: [
    {
      title: '11. End-to-end project: VPC + EC2 + S3 (poora, step-by-step)',
      def: 'An end-to-end Terraform project defines a versioned module-friendly layout with remote state, variables and outputs, builds network, compute and storage with least-privilege security groups, and is validated through fmt, validate, plan review and apply in a safe environment.',
      lines: [
        '## Goal',
        'Ek chhota web server: VPC + public subnet + security group (80/443 sabko, 22 sirf mere IP se) + EC2 (nginx) + S3 bucket (private, encrypted, versioned).',
        c(`# variables.tf
variable "my_ip" {
  type = string
  description = "x.x.x.x/32"
}
variable "env" {
  type = string
  default = "dev"
}

# main.tf
data "aws_ami" "al2023" {
  most_recent = true
  owners      = ["amazon"]
  filter {
    name = "name"
    values = ["al2023-ami-*-x86_64"]
  }
}

resource "aws_vpc" "main" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  tags = { Name = "demo-\${var.env}" }
}
resource "aws_internet_gateway" "igw" { vpc_id = aws_vpc.main.id }
resource "aws_subnet" "public" {
  vpc_id                  = aws_vpc.main.id
  cidr_block              = "10.0.1.0/24"
  map_public_ip_on_launch = true
}
resource "aws_route_table" "public" {
  vpc_id = aws_vpc.main.id
  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.igw.id
  }
}
resource "aws_route_table_association" "a" {
  subnet_id      = aws_subnet.public.id
  route_table_id = aws_route_table.public.id
}

resource "aws_security_group" "web" {
  vpc_id = aws_vpc.main.id
  ingress {
    from_port = 80
    to_port = 80
    protocol = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
  ingress {
    from_port = 443
    to_port = 443
    protocol = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
  ingress {
    from_port = 22
    to_port = 22
    protocol = "tcp"
    cidr_blocks = [var.my_ip]
  }
  egress  { from_port = 0,   to_port = 0,   protocol = "-1",  cidr_blocks = ["0.0.0.0/0"] }
}

resource "aws_instance" "web" {
  ami                    = data.aws_ami.al2023.id
  instance_type          = "t3.micro"
  subnet_id              = aws_subnet.public.id
  vpc_security_group_ids = [aws_security_group.web.id]
  user_data              = <<-EOF
    #!/bin/bash
    dnf install -y nginx
    systemctl enable --now nginx
  EOF
  metadata_options { http_tokens = "required" }      # IMDSv2 (SSRF se bachav)
  tags = { Name = "web-\${var.env}" }
}

resource "aws_s3_bucket" "assets" { bucket = "raj-demo-assets-\${var.env}" }
resource "aws_s3_bucket_public_access_block" "assets" {
  bucket                  = aws_s3_bucket.assets.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}
resource "aws_s3_bucket_server_side_encryption_configuration" "assets" {
  bucket = aws_s3_bucket.assets.id
  rule { apply_server_side_encryption_by_default { sse_algorithm = "AES256" } }
}

# outputs.tf
output "web_public_ip" { value = aws_instance.web.public_ip }
output "bucket"        { value = aws_s3_bucket.assets.id }`),
        '## Chalane ke steps',
        c(`terraform init
terraform fmt && terraform validate
terraform plan -var 'my_ip=203.0.113.10/32' -out=tfplan     # 10 resources ke "+" dekho
terraform apply tfplan
curl http://$(terraform output -raw web_public_ip)           # nginx welcome page
terraform destroy -var 'my_ip=203.0.113.10/32'               # practice ke baad (bill bachao)`),
        '## Isme galtiyan jo log karte hain',
        '- 22 ko `0.0.0.0/0` par kholna, bucket public chhodna, state local rakhna, `my_ip` ko default me hardcode karna, AMI id hardcode (region badalte hi toot-ti hai: data source use hua), tags bhoolna, destroy karna bhool jana (cost).',
        '## Next level',
        '- Network ko module banao, remote S3 backend + lock, private subnet + NAT/ALB, ASG, RDS, CI/CD (plan PR me, apply approve ke baad), Checkov scan.',
        '> Hamesha pehle `plan` ka poora output padho; "Plan: X to add, Y to change, Z to destroy" me Z par dhyan.',
      ],
    },
  ],
};
