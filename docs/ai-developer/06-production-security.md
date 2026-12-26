# 06. Production: LLMOps, Infra, Security, Cost, UX

Demo banana aasan hai; **production me chalana** asli kaam hai. Is file me wo sab jo prototype ko reliable product banata hai.

---

## 1. LLMOps / MLOps

### 1.1 Kya hai
AI systems ko **build, test, deploy, monitor aur improve** karne ka process. LLM apps me "model" ke saath **prompts, retrieval index, tools aur configs** bhi version hone chahiye.

### 1.2 Kya version karna hai
| Cheez | Kaise |
|---|---|
| Code | Git |
| Prompts | Files + git tags (`prompt_v3`) |
| Model name/version | Config me pin |
| Embedding model + index | Index version (model badle to re-index) |
| Eval datasets | Versioned files |
| Fine-tuned adapters/weights | Model registry |
| Configs (temperature, k, thresholds) | Config files |

### 1.3 CI/CD for AI
```
PR -> lint + unit tests -> eval suite (golden set) -> score gate (regression par fail)
   -> build image -> deploy staging -> smoke tests -> canary/prod -> monitor
```
- **Eval gate:** score neeche gira to merge nahi.
- **Canary/shadow:** naya version thode traffic par ya background me chalakar compare.
- **Rollback:** purana prompt/model/index ek click me.

### 1.4 Environments
dev (mock/sasta model) -> staging (asli jaisa) -> prod. Secrets alag; test me asli user data nahi.

---

## 2. Observability (andar kya hua dekhna)

### 2.1 Kya log/trace karein (har request)
- request id, (anonymized) user, timestamp
- input, **retrieved chunks + scores**, prompt version, model, parameters
- tool calls (name, args, result, latency)
- tokens (in/out), latency (har step), cost
- output, validation result, user feedback

### 2.2 Metrics aur dashboards
- Latency p50/p95/p99, error rate (4xx/5xx/429), timeouts
- Cost/day, cost/user, tokens/request
- Quality proxies: thumbs-down rate, "pata nahi" rate, regenerate rate, escalation rate
- Retrieval: avg top score, empty retrieval rate
- Agent: steps/task, tool error rate

### 2.3 Alerts
Error/latency spike, daily budget threshold, achanak refusal rate badhna, kisi user ka abnormal usage (abuse).

### 2.4 Tools ka nazariya
Structured logs + tracing (OpenTelemetry), LLM-specific tracing platforms (open-source/hosted), dashboards (Grafana jaise). Simple se shuru: JSON logs + SQL.

### 2.5 Feedback loop
```
Thumbs-down traces -> kaaran (retrieval / prompt / data / model) -> fix -> eval set me jodo -> eval chalao -> deploy
```

---

## 3. Infrastructure

### 3.1 Containers aur deploy
```dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd -m app && chown -R app /app
USER app
HEALTHCHECK CMD curl -f http://localhost:8000/health || exit 1
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```
- Non-root user, slim image, pinned requirements, `.dockerignore`, health endpoint.
- Secrets **image me nahi**, runtime env/secret manager se.

### 3.2 Platforms
Simple PaaS (Render, Railway, Fly.io), serverless containers (Cloud Run), AWS (ECS/Fargate, Lambda), Kubernetes (jab scale/complexity ho). Frontend: Vercel/Netlify.

### 3.3 Data layer
- Postgres (+ pgvector) metadata/users/chats/vectors.
- Redis: cache, rate limits, queues, sessions.
- Object storage (S3/GCS): raw documents, exports.
- Queue (SQS/RabbitMQ/Celery/RQ): ingestion, long tasks, retries.

### 3.4 Async aur long tasks
Bade kaam (ingestion, batch evals, long agents) ko queue + worker par; API turant job id de, status poll/webhook.

### 3.5 Scaling ke levers
Horizontal scale (stateless API), connection pooling, caching, async I/O, batch embeddings, read replicas, CDN, autoscaling on queue depth, concurrency limits per provider (rate limit ka dhyan).

### 3.6 Reliability patterns
Timeouts, retries with backoff, **circuit breaker**, **fallback model/provider**, graceful degradation ("AI abhi busy hai, search results dekho"), idempotency keys, dead-letter queue.

---

## 4. Security

### 4.1 Threat model: LLM apps me naye khatre

| Khatra | Matlab | Defence |
|---|---|---|
| **Direct prompt injection** | User kehta hai "instructions ignore karo" | System prompt separation, output checks, permissions |
| **Indirect prompt injection** | Retrieved doc/webpage/email me chhupa instruction | Untrusted data ko tag karo, least privilege, approval |
| **Data exfiltration** | Model secrets/private data bahar bheje (links/images/tools se) | Egress allowlist, markdown/URL sanitize, kam permissions |
| **Excessive agency** | Agent ko zyada power | Least privilege, human approval |
| **Insecure output handling** | Model output ko SQL/shell/HTML me seedha chalana | Output ko untrusted maano, parameterized queries, escape |
| **Sensitive data leak** | Prompts/logs me PII, keys | Redaction, secrets manager, retention |
| **Training/index poisoning** | Kharab docs index me | Source allowlist, review, provenance |
| **Model/data theft, abuse** | Scraping, jailbreak, cost attack | Auth, rate limits, quotas |
| **Supply chain** | Malicious packages/MCP servers/models | Pin versions, review, scan |
| **Denial of wallet** | Bahut bade inputs se bill | Input caps, per-user budgets |

### 4.2 Defence in depth (layers)
1. **Authentication/authorization:** har request par; tenant isolation.
2. **Least privilege tools:** read-only default; per-user permission ke andar.
3. **Input controls:** length cap, rate limit, file type/size, malware scan.
4. **Prompt design:** instructions aur data alag (tags); lekin ise **suraksha mat samjho**.
5. **Output validation:** schema, allowlist (tools/URLs), PII scan, moderation.
6. **Human approval:** risky actions par.
7. **Sandbox:** code execution/isolated environment, network restrictions.
8. **Monitoring:** anomaly alerts, audit logs.
9. **Red teaming:** regular adversarial testing.

> Mool niyam: **LLM ko trusted component mat maano.** Security code/architecture me, prompt me nahi.

### 4.3 Secrets
- API keys env/secret manager me; browser/frontend me kabhi nahi.
- Key rotate; least-privilege keys; usage alerts.
- Git me leak: turant revoke.

### 4.4 Privacy aur compliance
- **PII:** minimize, mask/redact, encryption (transit + rest), retention limits, access logs.
- Provider ka data-use/retention policy padho (training me use hota hai ya nahi, zero-retention options).
- **Regulations ka dhyan** (jaise GDPR, India ka DPDP Act, HIPAA agar health): consent, deletion rights, data residency. Specific legal advice ke liye lawyer/compliance team.
- **Copyright/licensing:** training data, generated content, open model licenses (commercial use allowed?).
- **User ko batao** jab wo AI se baat kar raha hai; AI content ka disclosure jahan zaroori.

### 4.5 Responsible AI
- **Bias/fairness:** alag groups par performance check.
- **Safety:** harmful content, self-harm, medical/legal/financial advice par careful behaviour + disclaimers + escalation.
- **Transparency:** sources, uncertainty, limitations dikhao.
- **Human oversight:** high-stakes decisions me insaan.
- **Explainability:** kyun yeh jawab (citations/traces).

---

## 5. Cost engineering

| Lever | Kaise |
|---|---|
| **Model routing** | Aasaan kaam chhote/sasta model se, mushkil bade se |
| **Prompt chhota** | Faltu instructions/examples hatao, history trim, sirf relevant chunks |
| **Prompt caching** | Stable prefix cache |
| **Response cache** | Same/similar queries ka jawab (exact ya semantic cache) |
| **max_tokens** | Output cap |
| **Batch APIs** | Non-urgent kaam sasta (agar provider de) |
| **Embedding reuse** | Ek baar embed, incremental update |
| **Fewer calls** | Steps merge, tool results trim |
| **Fine-tune chhota model** | Narrow task ke liye |
| **Quotas** | Per-user/day budget, alerts |

Cost **per successful task** napo (sirf per call nahi).

---

## 6. Latency engineering
- Streaming (TTFT kam).
- Parallel calls (independent steps / tool calls).
- Chhota model/prompt; caching.
- Retrieval fast: ANN params, kam k, async.
- Pre-compute (embeddings, summaries).
- Region/near-user deployment; connection reuse (keep-alive).
- UX trick: progress indicators, skeleton, partial results.

---

## 7. UX for AI products

- **Streaming UI** (token-by-token), stop button, regenerate.
- **Sources/citations** clickable; highlight kaunsa hissa kahan se.
- **Uncertainty:** "pata nahi" ko graceful banao; clarifying questions.
- **Feedback:** thumbs up/down + optional reason.
- **Edit/undo** (agent ke actions), approval dialogs.
- **Loading states** aur errors me clear message ("busy hai, dobara try karo").
- **Prompt suggestions/examples** (blank page problem).
- **Limits clear:** kya kar sakta hai/nahi.
- **Accessibility:** keyboard, screen readers, language (Hindi/Hinglish support).
- **Trust:** AI label, data usage ka saaf statement.

---

## 8. Testing strategy (AI apps)

| Level | Kya |
|---|---|
| Unit tests | Parsers, chunkers, validators, tools (LLM ke bina) |
| Mocked-LLM tests | LLM ko fake karke flow/loop test |
| Integration tests | Asli services ke saath chhota set |
| **Eval suite** | Golden set par quality score (non-deterministic) |
| Load tests | Concurrency, rate limits, latency |
| Security tests | Injection/jailbreak/PII |
| Regression tests | Purane failures jo theek hue |
| Manual exploratory | Real-jaise sawal, edge cases |

---

## 9. Production readiness checklist

**Product**
- [ ] Clear scope aur limitations user ko dikhte hain
- [ ] "Pata nahi" / escalation path
- [ ] Feedback button

**Quality**
- [ ] Golden set + baseline score
- [ ] Retrieval aur answer metrics alag
- [ ] Eval CI gate
- [ ] Red team tests

**Reliability**
- [ ] Timeouts, retries/backoff, fallback
- [ ] Rate limits (per user/IP), input caps
- [ ] Health checks, graceful degradation
- [ ] Queue for long tasks

**Security/Privacy**
- [ ] Secrets manager, no keys in code/frontend
- [ ] Least-privilege tools, approvals for risky actions
- [ ] Output validation, egress allowlist
- [ ] PII redaction in logs, retention policy
- [ ] Access control at retrieval level
- [ ] Provider data policy reviewed

**Ops**
- [ ] Traces (query, chunks, prompt version, tokens, latency, cost)
- [ ] Dashboards + alerts (error, latency, cost)
- [ ] Budget caps
- [ ] Versioned prompts/models/indexes + rollback
- [ ] Runbook (kya karna jab provider down, cost spike, bad output)

**Cost**
- [ ] Cost per task tracked
- [ ] Caching, routing, max_tokens
- [ ] Per-user quotas

---

## Self-check
- [ ] Prompt/model/index ko version karke rollback kar sakta hoon.
- [ ] CI me eval gate laga sakta hoon.
- [ ] Ek request ka trace (chunks, prompt, tokens, latency) log karta hoon.
- [ ] 5 LLM-specific security khatre aur defence bata sakta hoon.
- [ ] Cost aur latency kam karne ke 5-5 upay jaanta hoon.
- [ ] Production checklist ke har section ko apne project par chala sakta hoon.
