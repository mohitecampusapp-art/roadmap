import { c, o, g } from './h.js';

// "CI/CD" guide ko deep karne wala extra content
export default {
  more: {
    '1.': [
      '## Pipeline ka poora picture',
      g({ title: 'CI/CD pipeline', n: [['c', 'Commit|/ PR', 20, 80, 'client'], ['b', 'Build|+ lint', 160, 80, 'svc'], ['t', 'Test|unit, integ', 300, 80, 'svc'], ['s', 'Scan|SAST, deps', 440, 80, 'svc'], ['p', 'Package|image/artifact', 580, 80, 'db'], ['d', 'Deploy|staging -> prod', 730, 80, 'hl']], e: [['c', 'b', '', {}], ['b', 't', '', {}], ['t', 's', '', {}], ['s', 'p', '', {}], ['p', 'd', '', {}]], note: 'Jo step fail ho wahi pipeline rok deta hai (fail fast).' }),
      '- **CI** = har change par automatic build + test (integration jaldi). **Continuous Delivery** = har pass build release-ready, deploy button dabane se. **Continuous Deployment** = pass hote hi khud production tak.',
      '- **DORA metrics** (team ki performance): deployment frequency, lead time for changes, change failure rate, time to restore (MTTR). Achhi CI/CD inhe sudharti hai.',
      '- **Principles:** "build once, deploy many" (ek artifact, har environment me wahi), pipeline as code (YAML git me), fast feedback (10 min se kam), sab kuch automated aur repeatable, secrets code me nahi, main hamesha deployable.',
      '- **Environments:** dev -> staging (prod jaisa) -> production. Approval gates sirf zaroorat par.',
    ],
    '2.': [
      '## GitHub Actions ka anatomy',
      c(`name: ci
on:
  push: { branches: [main] }
  pull_request:
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.12", cache: pip }
      - run: pip install -r requirements.txt
      - run: pytest -q --cov=app`),
      '- **Workflow** (`.github/workflows/*.yml`) -> **jobs** (alag runners par parallel by default) -> **steps** (`run:` shell ya `uses:` action). `needs:` se jobs ka order. **Runner:** GitHub-hosted (ubuntu/windows/macos) ya self-hosted.',
      '- **Contexts/expressions:** `${{ github.sha }}`, `${{ github.ref_name }}`, `${{ secrets.TOKEN }}`, `${{ matrix.node }}`, `if: github.ref == \'refs/heads/main\'`.',
      '- Step outputs: `echo "ver=1.2" >> $GITHUB_OUTPUT` aur `${{ steps.id.outputs.ver }}`. Env: `env:` block. `working-directory:` monorepo ke liye.',
      '- Third-party actions ko **commit SHA par pin** karo (`uses: x/y@<sha>`), warna tag badal kar supply chain attack ho sakta hai. `permissions:` block se `GITHUB_TOKEN` ko least privilege do.',
      c(`permissions:
  contents: read          # default read-only; zaroorat par hi write`),
    ],
    '3.': [
      '## Triggers, matrix, cache, concurrency',
      c(`on:
  push: { branches: [main], paths: ["src/**", "package*.json"] }   # sirf relevant changes par
  pull_request: { types: [opened, synchronize] }
  schedule: [{ cron: "0 3 * * *" }]            # nightly
  workflow_dispatch:                            # manual button
  release: { types: [published] }

concurrency:
  group: ci-\${{ github.ref }}
  cancel-in-progress: true                      # naya push aaya to purana run band

jobs:
  test:
    strategy:
      fail-fast: false
      matrix:
        os: [ubuntu-latest, windows-latest]
        node: [18, 20, 22]                      # 2 x 3 = 6 jobs parallel
    runs-on: \${{ matrix.os }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: \${{ matrix.node }}, cache: npm }
      - run: npm ci && npm test`),
      '- **Cache:** dependencies (`~/.npm`, `~/.cache/pip`) key = lockfile hash; lockfile badla to nayi cache. **Artifacts:** jobs ke beech/download ke liye files (`actions/upload-artifact`).',
      '- Tez pipeline ke tareeke: path filters, cache, parallel jobs/sharded tests, chhoti Docker layers, cancel-in-progress, flaky tests theek karo.',
      '- **Job outputs/dependencies:** `needs: [build, test]` aur `if: needs.test.result == \'success\'`.',
    ],
    '4.': [
      '## Testing aur quality gates ka sahi design',
      '- **Pipeline order (fail fast):** lint/format -> typecheck -> unit tests (tez) -> integration (DB/services) -> build -> E2E (selected) -> security scans. Sasta pehle, mehnga baad me.',
      c(`jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env: { POSTGRES_PASSWORD: pw }
        ports: ["5432:5432"]
        options: >-
          --health-cmd "pg_isready" --health-interval 5s --health-retries 10
    env: { DATABASE_URL: postgres://postgres:pw@localhost:5432/postgres }
    steps:
      - uses: actions/checkout@v4
      - run: pip install -r requirements.txt
      - run: pytest --cov=app --cov-fail-under=80      # coverage gate
      - run: ruff check . && mypy app`),
      '- **Quality gates:** coverage threshold, lint errors zero, no critical vulnerabilities, bundle size budget, performance budget. Branch protection me "required status checks".',
      '- **Flaky tests** pipeline par bharosa khatam karte hain: quarantine karo, retry band se pehle fix karo. Tests independent aur deterministic (fixed seed/time, mocks).',
      '- Security: SAST (CodeQL/Semgrep), dependency scan (Dependabot, `npm audit`), secret scan (gitleaks), container scan (Trivy), license check.',
    ],
    '5.': [
      '## Build, Docker aur artifact versioning',
      c(`  build-image:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions: { contents: read, packages: write }
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with: { registry: ghcr.io, username: \${{ github.actor }}, password: \${{ secrets.GITHUB_TOKEN }} }
      - uses: docker/build-push-action@v5
        with:
          push: true
          tags: |
            ghcr.io/\${{ github.repository }}:\${{ github.sha }}
            ghcr.io/\${{ github.repository }}:latest
          cache-from: type=gha
          cache-to: type=gha,mode=max
      - uses: aquasecurity/trivy-action@0.20.0
        with: { image-ref: "ghcr.io/\${{ github.repository }}:\${{ github.sha }}", severity: "CRITICAL,HIGH", exit-code: "1" }`),
      '- **Immutable versioning:** image tag = git sha (traceable); release par semantic version tag. Wahi artifact staging aur prod me jata hai (rebuild nahi).',
      '- **Release automation:** Conventional Commits + `release-please`/`semantic-release` version bump, changelog aur GitHub Release khud banate hain.',
      '- Build me reproducibility: lockfile, pinned base image, `npm ci` (install nahi), no network surprises.',
    ],
    '6.': [
      '## Secrets, environments aur OIDC (long-lived keys se mukti)',
      '- Repo/Org/**Environment** secrets (`Settings -> Secrets`). Logs me automatic masked, par `echo` se decode karke leak ho sakta hai: kabhi print mat karo. Fork se aaye PR ko secrets nahi milte (achhi baat).',
      '- **Environments** (staging/production): alag secrets, **required reviewers** (manual approval), wait timer, branch restrictions.',
      c(`  deploy-prod:
    needs: build-image
    runs-on: ubuntu-latest
    environment: production          # approval yahan rukega
    permissions: { id-token: write, contents: read }
    steps:
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/gha-deploy
          aws-region: ap-south-1
      - run: aws ecs update-service --cluster app --service api --force-new-deployment`),
      '- **OIDC:** GitHub har run ko short-lived signed token deta hai; cloud (AWS/GCP/Azure) me trust policy: "sirf repo `raj/shop` ki `main` branch ye role le sakti hai". **Saal bhar valid access key GitHub me rakhne ki zaroorat nahi** (leak ka risk khatam).',
      '- Trust policy me `sub` claim ko strict rakho (`repo:raj/shop:ref:refs/heads/main` ya environment), warna koi bhi repo role le sakta hai.',
    ],
    '7.': [
      '## Deployment strategies: kab kaun',
      c(`Recreate     : purana band, naya chalu          -> downtime, sabse simple
Rolling      : thoda-thoda replace               -> default, no downtime, mixed versions kuch der
Blue-Green   : naya poora stack (green) ready, traffic ek jhatke me switch, blue rollback ke liye
Canary       : 1% -> 5% -> 25% -> 100%, metrics dekhte hue   -> sabse safe, tooling chahiye
Shadow       : real traffic ki copy naye ko, response ignore  -> risk-free testing
Feature flag : code deploy alag, feature ON/OFF alag (release != deploy)`),
      g({ title: 'Canary release', n: [['u', 'Users', 20, 80, 'client'], ['lb', 'Router|(LB/mesh)', 170, 80, 'lb'], ['a', 'v1 (95%)', 340, 30, 'svc'], ['b', 'v2 canary (5%)', 340, 130, 'hl'], ['m', 'Metrics|error, latency', 520, 130, 'ext']], e: [['u', 'lb', '', {}], ['lb', 'a', '95%', {}], ['lb', 'b', '5%', {}], ['b', 'm', '', { d: 1 }]], note: 'Metrics theek to weight badhao; kharab to turant 0% (auto rollback).' }),
      '- **DB migrations** deploy ko tod dete hain: backward-compatible rakho (**expand/contract**): pehle add, phir code, phir remove. Rollback ke liye purana code naye schema ke saath chalna chahiye.',
      '- **Rollback plan** pehle se: ek command/click, automatic trigger (error rate > X%). Test karke dekho, sirf likhna kaafi nahi.',
      '- Targets: VM (SSH + systemd), containers (ECS/Cloud Run/K8s), serverless (Lambda), static (S3+CDN/Vercel/Netlify), mobile (stores, staged rollout).',
    ],
    '8.': [
      '## GitOps, reusable workflows, monorepo',
      c(`# .github/workflows/deploy.yml (reusable)
on:
  workflow_call:
    inputs: { env: { type: string, required: true } }
    secrets: { token: { required: true } }
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: \${{ inputs.env }}
    steps: [ { run: echo "deploy to \${{ inputs.env }}" } ]

# caller:
jobs:
  prod:
    uses: ./.github/workflows/deploy.yml
    with: { env: production }
    secrets: inherit`),
      '- **Reusable workflow** (poora workflow call) vs **composite action** (steps ka bundle): duplication hatane ke liye, org ke standard pipelines.',
      '- **GitOps push vs pull:** push (CI cluster me deploy karta, credentials CI ke paas) vs pull (Argo CD/Flux cluster ke andar se Git dekhta, zyada safe). CI sirf image + manifest PR banata hai.',
      '- **Monorepo:** `paths:` filters ya `dorny/paths-filter`, affected-only builds (Nx/Turborepo/Bazel), alag deploy per service, shared cache.',
      '- **Self-hosted runners:** private network access/GPU/cost ke liye; security (ephemeral runners, public repo par nahi) dhyan se.',
    ],
    '9.': [
      '## Pipeline ki best practices aur troubleshooting',
      '- **Observe:** deployment ke baad automatic smoke test (`curl /health`), error rate/latency alert, deploy marker dashboard par. Pipeline ki apni metrics: duration, success rate, flaky rate.',
      '- **Best practices:** chhote frequent commits, trunk-based, pipeline < 10 min, same artifact har env me, IaC (Terraform) bhi pipeline se, secrets OIDC se, `timeout-minutes`, least-privilege tokens, notifications (Slack) sirf failures par.',
      '- **Troubleshoot:** "mere machine par chalta hai" -> versions pin, CI ka log dekho, `ACTIONS_STEP_DEBUG=true`, local reproduce (`act`, ya same container), cache poison -> key badlo, flaky -> rerun se pehle root cause, permission denied -> `permissions:`/secret/env check, "resource not accessible by integration" -> token scope.',
      '- **Rollback checklist:** pichhla good artifact/sha, DB compatible?, config/flags, announce, post-mortem.',
    ],
    '10.': [
      '## Interview Q&A',
      '- **CI vs CD (delivery vs deployment)?** CI = auto build/test; Delivery = release-ready, manual deploy; Deployment = auto prod.',
      '- **Pipeline design karo (web app):** PR par lint+test+scan; main par image build+push; staging auto deploy + smoke tests; prod approval/canary; rollback ready.',
      '- **Blue-green vs canary?** Blue-green poora switch (instant rollback, double infra); canary dheere traffic shift (metrics-driven, safer).',
      '- **Secrets kaise manage?** CI secrets + OIDC, runtime par secret manager, kabhi repo/image me nahi, rotate.',
      '- **Pipeline slow hai, kya karoge?** Cache, parallel/matrix, path filters, test sharding, chhoti images, flaky fix.',
      '- **Zero-downtime deploy + DB change?** Rolling/canary + backward compatible migration (expand/contract).',
      '- **Artifact ko "build once" kyun?** Test jo hua wahi prod me jaye, rebuild me difference ka risk nahi.',
      '- **GitOps kya hai?** Git me desired state, controller cluster ko sync rakhta; audit + rollback = revert.',
      '- **Feature flags ke fayde/nuksan?** Deploy aur release alag, kill switch; par flag debt aur testing combos.',
    ],
  },
  add: [
    {
      title: '11. Production-grade pipeline: poora YAML (test -> image -> deploy)',
      def: 'A production pipeline runs lint and tests with service containers on every pull request, builds one immutable image per commit on main, scans it, pushes to a registry, deploys to staging automatically and to production through an approval gate using short-lived OIDC credentials.',
      lines: [
        '## Ek file me poora flow',
        c(`name: ci-cd
on:
  pull_request:
  push: { branches: [main] }

concurrency:
  group: \${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: \${{ github.event_name == 'pull_request' }}

permissions: { contents: read }

env:
  IMAGE: ghcr.io/\${{ github.repository }}

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    services:
      postgres:
        image: postgres:16
        env: { POSTGRES_PASSWORD: pw }
        ports: ["5432:5432"]
        options: --health-cmd "pg_isready" --health-interval 5s --health-retries 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.12", cache: pip }
      - run: pip install -r requirements.txt
      - run: ruff check . && pytest -q --cov=app --cov-fail-under=80
        env: { DATABASE_URL: postgres://postgres:pw@localhost:5432/postgres }

  image:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions: { contents: read, packages: write }
    outputs: { tag: \${{ github.sha }} }
    steps:
      - uses: actions/checkout@v4
      - uses: docker/login-action@v3
        with: { registry: ghcr.io, username: \${{ github.actor }}, password: \${{ secrets.GITHUB_TOKEN }} }
      - uses: docker/build-push-action@v5
        with: { push: true, tags: "\${{ env.IMAGE }}:\${{ github.sha }}", cache-from: type=gha, cache-to: "type=gha,mode=max" }
      - uses: aquasecurity/trivy-action@0.20.0
        with: { image-ref: "\${{ env.IMAGE }}:\${{ github.sha }}", severity: CRITICAL, exit-code: "1" }

  staging:
    needs: image
    runs-on: ubuntu-latest
    environment: staging
    permissions: { id-token: write, contents: read }
    steps:
      - run: echo "deploy \${{ needs.image.outputs.tag }} to staging"     # yahan helm/ecs/kubectl
      - run: curl -fsS https://staging.example.com/health               # smoke test

  production:
    needs: staging
    runs-on: ubuntu-latest
    environment: production        # required reviewers = manual approval
    permissions: { id-token: write, contents: read }
    steps:
      - run: echo "deploy \${{ needs.image.outputs.tag }} to production"
      - run: curl -fsS https://example.com/health`),
        '## Isme kya-kya sahi hai (interview me bolo)',
        '- Concurrency se purane runs cancel; `permissions` least privilege; service container se real DB test; coverage gate; **ek image per commit (sha)**; scan fail par rukta; staging smoke test; production par approval; OIDC se short-lived creds; `timeout-minutes` se atke job ka kharcha nahi.',
        '## Isse behtar kaise banayein',
        '- Canary/progressive delivery (Argo Rollouts), automatic rollback on alert, DB migration job, SBOM + image signing (cosign), reusable workflow, path filters, notifications, deploy markers dashboards par.',
        '> Apne kisi repo par is YAML ka chhota version lagao (test + image), phir dheere stages jodte jao.',
      ],
    },
  ],
};
