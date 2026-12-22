import { c, d, o } from './h.js';

export default {
  title: 'Production: Logging, Deployment, Secure Coding (A to Z)',
  intro: 'Logging/monitoring, deployment aur production management, secure coding practices. Cloud, Docker, CI/CD aur Security ke alag guides ke saath padho.',
  chapters: [
    { title: '1. Logging aur Monitoring', def: 'Logging records events inside an application, metrics track numeric health signals over time, and traces follow a request across services. Together they provide observability and let teams detect and debug production issues.',
      lines: [
        '## 3 pillars of observability',
        d(`
 Logs    : "kya hua" (events, errors)           ELK, Loki, CloudWatch
 Metrics : "kitna / kaisa" (numbers over time)  Prometheus, Grafana, Datadog
 Traces  : "kahan lagta hai time" (request path) Jaeger, OpenTelemetry`),
        '## Structured logging',
        c(`
import logging, json, sys
class J(logging.Formatter):
    def format(s, r):
        return json.dumps({"level": r.levelname, "msg": r.getMessage(), "logger": r.name, "time": s.formatTime(r)})
h = logging.StreamHandler(sys.stdout); h.setFormatter(J())
log = logging.getLogger("orders"); log.addHandler(h); log.setLevel(logging.INFO)
log.info("order placed")
log.error("payment failed")`),
        o('{"level": "INFO", "msg": "order placed", ...}'),
        '- **Levels:** DEBUG, INFO, WARNING, ERROR, CRITICAL. Production mein INFO+. **Request/correlation ID** har log mein taaki ek request ke saare logs jud sakein. **Kabhi passwords/tokens/PII log mat karo.**',
        '## Metrics: golden signals',
        '- **Latency, Traffic, Errors, Saturation** (RED/USE methods). p50/p95/p99, error rate, CPU/memory/disk, queue length.',
        c(`
from prometheus_client import Counter, Histogram, start_http_server
REQS = Counter("http_requests_total", "requests", ["path", "status"])
LAT = Histogram("http_latency_seconds", "latency")
start_http_server(9100)
with LAT.time(): REQS.labels("/api/orders", "200").inc()`),
        '## Alerting',
        '- **Symptoms par alert** (error rate > 2% 5 min), CPU 80% jaise causes par nahi. Actionable, runbook link, on-call, severity levels. Alert fatigue se bacho.',
        '## Dashboards aur SLO',
        '- Grafana dashboards. **SLI** (naap), **SLO** (target 99.9%), **error budget**. Uptime checks (synthetic monitoring).',
        '## Distributed tracing',
        d(`
 Gateway(120ms) -> Orders(90ms) -> Payments(70ms) -> DB(40ms)
 trace id sab spans mein same: bottleneck turant dikhta hai`),
        '> Interview: logs vs metrics vs traces, golden signals, kya log karna chahiye aur kya nahi, alert design.',
      ] },
    { title: '2. Deployment aur Production Management', def: 'Deployment moves tested code to production. Production management covers safe release strategies, configuration, rollbacks, scaling, incident response and keeping the system reliable.',
      lines: [
        '## Environments',
        d(`
 Dev (laptop) -> CI (test) -> Staging (production jaisa) -> Production
 config har env ka alag (env vars/secrets), code same artifact`),
        '## Release strategies',
        '- **Rolling:** ek ek instance badlo. **Blue-green:** do environment, traffic switch, turant rollback. **Canary:** 1-5% users ko naya, metrics theek to badhao. **Feature flags:** code deploy alag, feature on/off alag. **A/B.**',
        d(`
 Blue-green:   LB --> [Blue v1] (live)        switch ->  LB --> [Green v2] (live)
                      [Green v2] (test)                        [Blue v1] (standby = rollback)`),
        '## Pipeline',
        c(`
# .github/workflows/deploy.yml (sankshep)
on: { push: { branches: [main] } }
jobs:
  ship:
    steps:
      - run: pytest -q                     # test pehle
      - run: docker build -t app:\${{ github.sha }} .
      - run: ./deploy.sh staging && ./smoke_test.sh
      - run: ./deploy.sh production --strategy canary`),
        '## Database migrations',
        '- **Backward compatible** (pehle column add, code deploy, phir purana hatao: expand/contract). Migration tool: Alembic, Flyway. Backup lo, rollback plan.',
        '## Configuration aur secrets',
        '- 12-factor: config env vars mein, **secrets manager** (Vault, AWS Secrets Manager), code mein kabhi nahi. Same image, alag config.',
        '## Rollback',
        '- Purana image tag, `kubectl rollout undo`, feature flag off, DB migration reversible. **Rollback ka rehearsal** karo.',
        '## Production readiness checklist',
        d(`
 [ ] health + readiness endpoints   [ ] logs, metrics, alerts   [ ] autoscaling/limits
 [ ] backups + restore test         [ ] timeouts, retries       [ ] runbook + on-call
 [ ] rate limit, security headers   [ ] load tested            [ ] rollback plan`),
        '## Incident response',
        '- Detect -> declare severity -> communicate (status page) -> mitigate (rollback pehle) -> root cause -> **blameless postmortem** -> action items.',
        '## Cost aur capacity',
        '- Right-sizing, autoscaling, reserved/spot, tags, unused resources hatana.',
        '> Interview: blue-green vs canary, zero-downtime DB migration, production bug ka process, rollback.',
      ] },
    { title: '3. Secure Coding Practices', def: 'Secure coding means writing software that resists attacks by validating input, encoding output, using parameterised queries, protecting secrets, applying least privilege and keeping dependencies patched.',
      lines: [
        '## Mindset',
        '- Har input par bharosa mat karo. Defence in depth, least privilege, secure by default, fail safe. OWASP Top 10 jaano.',
        '## 1. Injection (SQL)',
        c(`
# BURA: string jodna
q = f"SELECT * FROM users WHERE email = '{email}'"      # ' OR '1'='1  -> sab users!
# ACCHA: parameterised
cur.execute("SELECT * FROM users WHERE email = %s", (email,))`),
        '## 2. XSS',
        c(`
// BURA
el.innerHTML = userComment
// ACCHA
el.textContent = userComment          // ya framework escape (React default), + CSP header`),
        '## 3. Input validation',
        c(`
from pydantic import BaseModel, EmailStr, conint
class Signup(BaseModel):
    email: EmailStr
    age: conint(ge=13, le=120)
# allow-list rakho (jo allowed hai), block-list nahi`),
        '## 4. Authentication aur sessions',
        '- bcrypt/argon2, MFA, rate limit login, httpOnly + Secure + SameSite cookies, short-lived tokens, CSRF token.',
        '## 5. Secrets',
        c(`
# BURA: API_KEY = "sk-live-123..."  (git mein)
import os
API_KEY = os.environ["API_KEY"]       # env / secrets manager se
# .env ko .gitignore karo; leaked key turant rotate`),
        '## 6. Access control',
        c(`
order = db.get(order_id)
if order.user_id != current_user.id: abort(403)     # IDOR se bachav: owner check hamesha`),
        '## 7. Dependencies',
        c(`
pip-audit ; npm audit ; trivy image app:latest     # vulnerable libraries dhundo
# lockfile commit, Dependabot/Renovate auto PR`),
        '## 8. Aur',
        '- HTTPS everywhere + HSTS, security headers (CSP, X-Frame-Options), safe file upload (type/size check, alag storage), SSRF se bachav (URL allow-list), error mein internals na dikhao, logging mein secrets nahi, container non-root.',
        '## Security testing',
        '- SAST (CodeQL, Semgrep), DAST (OWASP ZAP), dependency scan, secret scan (gitleaks), threat modeling (STRIDE), code review checklist.',
        '> Interview: SQLi aur XSS kaise rokte ho, password storage, CSRF, IDOR, OWASP Top 10, secrets management. Detail: "Security Basics" guide.',
      ] },
  ],
};
