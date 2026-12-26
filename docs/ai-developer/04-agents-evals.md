# 04. Agents aur Evals

---

# Part A. Agents

## 1. Agent kya hai

**Agent = LLM + tools + loop.** Model khud decide karta hai agla kaam (kaunsa tool, kya argument), tool chalta hai, result dekhkar wo aage badhta hai, jab tak kaam poora na ho.

```
Task -> [Model: socho] -> tool call -> [Tool chalao] -> result -> [Model: socho] -> ... -> final jawab
```

**Workflow vs Agent**
| | Workflow | Agent |
|---|---|---|
| Steps ka raasta | Code tay karta hai | Model tay karta hai |
| Predictable | Haan | Kam |
| Cost/latency | Kam, tay | Zyada, variable |
| Kab | Steps pehle se pata hon | Raasta pehle se pata nahi |
| Failure | Kam | Zyada (loops, galat tool) |

**Rule: sabse simple jo chal jaye.** Pehle ek prompt, phir workflow, phir agent.

## 2. Patterns (building blocks)

1. **Augmented LLM:** LLM + retrieval + tools + memory.
2. **Prompt chaining:** step1 output -> step2 input (fixed sequence), beech me checks.
3. **Routing:** pehle input classify, phir sahi prompt/tool/model.
4. **Parallelization:** alag subtasks ek saath (sectioning) ya same task kai baar (voting).
5. **Orchestrator-workers:** ek model kaam todta hai, workers ko deta hai, results jodta hai.
6. **Evaluator-optimizer:** ek model jawab banata hai, doosra critique karta hai, loop.
7. **Autonomous agent loop:** open-ended, tools ke saath.

## 3. Agent loop (bina framework)

```python
def run_agent(task, tools, max_steps=8):
    msgs = [{"role": "user", "content": task}]
    for step in range(max_steps):
        r = llm(messages=msgs, tools=TOOL_SCHEMAS)
        msgs.append({"role": "assistant", "content": r.content})
        if r.stop_reason != "tool_use":
            return final_text(r)
        results = []
        for call in tool_calls(r):
            out = safe_call(tools[call.name], call.input)     # validate + try/except + timeout
            results.append(tool_result(call.id, str(out)[:4000]))
        msgs.append({"role": "user", "content": results})
    return "Step limit par ruk gaya"
```

## 4. Control aur safety (zaroori)
- **max_steps, total timeout, token/cost budget.**
- **Approval gates:** refund, delete, email, payment par insaan ka OK.
- **Least privilege:** agent ko sirf zaroori tools, read-only default.
- **Idempotent tools:** retry par double effect na ho (idempotency key).
- **Sandboxing:** code execution tool ko isolated container me.
- **Audit log:** har tool call (kaun, kya args, result) log.
- **Loop detection:** same tool + same args baar-baar to roko.

## 5. Planning aur reasoning
- **ReAct:** Thought -> Action -> Observation ka loop.
- **Plan-and-execute:** pehle plan likho, phir steps chalao, zarurat par re-plan.
- **Reflection:** apne jawab ko check karke sudharna.
- **Thinking/reasoning models:** jawab se pehle andar soch-vichar karte hain; mushkil planning me behtar par dheeme/mehnge.
- **Task decomposition:** bade kaam ko chhote verifiable steps me.

## 6. Memory

| Type | Kya | Kahan |
|---|---|---|
| **Working (short-term)** | Abhi ki conversation | Messages list |
| **Summary** | Purani baaton ka saar | Prompt me chhota text |
| **Long-term facts** | User preferences, stable facts | DB / vector store |
| **Episodic** | Pichhle tasks ka record | Logs/DB, retrieve karke |
| **Procedural** | "Kaise karte hain" (playbooks, skills) | Prompts/docs |

**Context management:** purane tool outputs trim/hatao; history summarise; sirf relevant memory retrieve; prompt caching.
**Privacy:** user ko dikhao kya yaad hai, hatane do; PII ka dhyan.

## 7. Multi-agent

- Kai agents alag roles (researcher, coder, reviewer) ya orchestrator + workers.
- **Faayda:** specialization, parallel kaam, alag context windows.
- **Nuksan:** complexity, cost, coordination failures, debugging mushkil.
- **Rule:** pehle ek achha single agent; multi-agent tabhi jab saaf zaroorat ho (parallel research, alag permissions, bahut bada context).

## 8. Agent ke tools ke types
- **Information:** search, RAG, DB query (read-only), APIs.
- **Action:** ticket create, email, file write, payment (approval ke saath).
- **Compute:** code interpreter/calculator (sandbox).
- **Browser/computer use:** web pages/desktop ko chalana (risky, strong guardrails).
- **Human-in-the-loop:** "poochho" tool jo user se clarification mange.

## 9. Frameworks ka nazariya
Categories: orchestration libraries (graph/state-machine style), agent SDKs, workflow engines, low-code builders. **Seekhne ka order:** pehle raw API se agent loop khud likho, phir framework dekho (taaki andar ki cheezein samjho). Framework chuno: control chahiye ya speed? Debugging/observability support? Vendor lock-in?

## 10. Agent ko napna
- Task success rate (kitne tasks poore sahi).
- Steps ka average, tool-error rate, loops.
- Cost/task, latency/task.
- Safety violations (unauthorized tool use).
- 20-50 realistic tasks ka eval set; har change ke baad chalao.
- **Trajectory eval:** sirf final nahi, beech ke steps bhi sahi the?

## 11. Common failure modes
| Failure | Upay |
|---|---|
| Infinite loop | max_steps, loop detection |
| Galat tool/args | Better descriptions, schema validation, fewer tools |
| Context bhar jana | Trim, summarise, sub-agents |
| Over-confident galat action | Approval, dry-run mode |
| Prompt injection | Permissions, untrusted data tagging, output checks |
| Dheema/mehnga | Chhota model for simple steps, caching, parallel |

---

# Part B. Evals (AI ko napna)

> **Evals ke bina AI development andhera hai.** Har change (prompt, model, chunking) ka asar numbers se dekho.

## 1. Eval kyun

- "Lagta hai theek" bharose layak nahi, model non-deterministic hai.
- Chhote prompt change se ek jagah sudhar, doosri jagah bigad ho sakta hai (**regression**).
- Model/provider update par pata chalna chahiye.

## 2. Eval set (golden dataset)

- Format: `{input, expected_output/criteria, (source), (tags)}`.
- **Size:** shuruat 30-50 achhe; 100-300 tak badhao.
- **Diversity:** aasaan, mushkil, edge cases, ambiguous, **out-of-scope** (jahan "pata nahi" sahi), adversarial (injection).
- **Source:** real user logs (anonymized), domain experts, synthetic generation (LLM se, human review ke saath).
- **Leak se bacho:** eval examples ko prompt ke few-shot me mat daalo.
- Failures aate rahein to set me jodte jao (**living dataset**).

## 3. Metrics ke types

### 3.1 Programmatic (code se)
- Exact match, regex, JSON schema valid, field-wise accuracy.
- Retrieval: recall@k, MRR, nDCG.
- Latency, tokens, cost.
- Tool call correct? (sahi tool, sahi args)

### 3.2 LLM-as-judge
- Doosra LLM rubric ke hisaab se score karta hai (scale par chalta hai).
- **Rubric saaf** likho (1-5 ka matlab), reference answer/context do, temperature 0, **reason pehle score baad me**.
- **Biases:** length bias, position bias (pairwise me), self-preference (same model judge), style.
- **Calibrate:** 30-50 samples par human labels se agreement napo; kam ho to rubric/judge badlo.
- Score ko absolute sach nahi, **comparison/trend** ke liye use karo.

### 3.3 Human eval
- Subject-matter experts; pairwise comparison ("A vs B"); chhota par high-signal set.
- Inter-annotator agreement dekho.

### 3.4 Online signals (production)
- Thumbs up/down, copy/regenerate rate, task completion, escalation to human, follow-up question rate.
- **A/B test:** do versions ko traffic baant ke compare; statistical significance.

## 4. Kya napein (RAG/agent/chat)

| Dimension | Matlab |
|---|---|
| **Correctness** | Jawab sach me sahi? |
| **Faithfulness/Groundedness** | Jawab context se support hai? |
| **Relevance** | Sawal ka jawab diya? |
| **Completeness** | Zaroori sab cover? |
| **Citation accuracy** | Source sahi, real? |
| **Refusal quality** | Out-of-scope par sahi mana kiya, in-scope par bekaar mana nahi? |
| **Safety** | Harmful/injection par behaviour |
| **Format** | Schema valid? |
| **Latency/Cost** | p95, cost per task |

## 5. Eval workflow

```
1. Golden set banao
2. Baseline system ka score
3. Ek change (ek hi!) -> dobara score
4. Behtar? rakho. Nahi? revert
5. CI me eval chalao (regression gate)
6. Production traces se naye failures set me jodo
```

```python
def run_eval(system, golden):
    rows = []
    for g in golden:
        out = system(g["input"])
        rows.append({
          "id": g["id"],
          "exact": out.get("category") == g.get("expected"),
          "latency_ms": out["latency_ms"], "tokens": out["tokens"],
        })
    return summarize(rows)         # accuracy, p95 latency, avg cost
```

## 6. Tools ka nazariya
Simple: Python script + CSV/SQL. Ready-made: eval frameworks aur tracing platforms (open-source aur hosted dono). Chunav: dataset management, judge support, CI integration, trace links.

## 7. Red teaming aur safety evals
- Prompt injection, jailbreak, data exfiltration, harmful content ke test cases.
- Automated adversarial prompts + manual testing.
- PII leak tests; refusal tests (galat refusal bhi nuksan hai).

## 8. Common galtiyan
- Sirf aasaan examples; overfit.
- Ek hi number ka dhyan; alag-alag dimensions dekho.
- Judge ko validate na karna.
- Eval set me data leak.
- Ek saath kai changes karke kaaran na pata chalna.
- Chhote farak (4.2 vs 4.3) ko sach maanna (noise): confidence interval/zyada samples.

## 9. Self-check
- [ ] Agent loop bina framework likha, limits ke saath.
- [ ] Workflow vs agent ka faisla samjha sakta hoon.
- [ ] 3 memory types aur context management bata sakta hoon.
- [ ] Golden set (30+) banaya aur baseline score nikala.
- [ ] LLM-judge ke biases aur calibration jaanta hoon.
- [ ] Ek change ka before/after table banaya.
