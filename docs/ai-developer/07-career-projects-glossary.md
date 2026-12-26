# 07. Career, Projects, Interview, Plan aur Glossary

---

## 1. Career raaste

### 1.1 Entry points
1. **SDE/Backend -> AI Engineer:** pehle engineering, phir RAG/agents jodo (sabse realistic).
2. **Data Analyst/Scientist -> AI/ML:** SQL/Python/statistics se, phir LLM apps.
3. **Fresher direct:** Python + API + 2-3 achhe projects + live demos.
4. **Non-CS background:** Python aur API pehle, domain knowledge (finance, health, legal) ko apna edge banao.

### 1.2 Roles aur titles (job search keywords)
AI Engineer, GenAI Engineer, LLM Application Developer, Applied AI Engineer, AI Software Engineer, ML Engineer, MLOps/LLMOps Engineer, Search/Relevance Engineer, Forward Deployed Engineer, Solutions Engineer (AI), AI QA/Evaluation Engineer, AI Product Manager.

### 1.3 Levels ka andaza (generic)
| Level | Kya expected |
|---|---|
| **Junior** | API se LLM features, RAG basic, guidance ke saath |
| **Mid** | End-to-end feature, evals, deploy, tradeoffs |
| **Senior** | System design, cost/quality/safety ownership, mentoring |
| **Staff+** | Org-level architecture, platform, strategy |

### 1.4 Salary/openings
Alag city/company/experience par bahut badalte hain; koi fixed number yahan nahi. Live job listings aur market data dekho.

---

## 2. Skills matrix (self-assessment)

| Area | Basic | Intermediate | Advanced |
|---|---|---|---|
| Python/API | Script + requests | FastAPI + async + tests | Design for scale |
| LLM usage | Chat API call | Structured output + tools | Routing, caching, cost control |
| RAG | Naive RAG | Hybrid + rerank + eval | Multi-tenant, GraphRAG, agentic |
| Agents | Single tool loop | Memory + guardrails | Multi-agent, planning, evals |
| Evals | Manual check | Golden set + judge | CI gates + online A/B |
| Fine-tuning | Concept | LoRA on small task | Preference tuning, distill |
| Serving | API only | Docker + deploy | GPU serving, batching |
| Security | Keys in env | Injection defences | Threat modeling, red team |
| Ops | Logs | Traces + dashboards | LLMOps platform |

---

## 3. Projects (beginner se advanced)

### Beginner
1. **Structured extractor:** resume/invoice -> JSON (Pydantic validate, retries).
2. **Summarizer API:** FastAPI endpoint, streaming.
3. **Prompt playground:** same task par 3 prompts compare, table.
4. **Support ticket triage:** category/priority/summary + eval 30 examples.

### Intermediate
5. **Docs/PDF Q&A (RAG):** citations, "pata nahi", eval set.
6. **Hybrid search engine:** BM25 + vector + rerank; recall@k table.
7. **SQL assistant:** natural language -> safe read-only SQL (schema context, validation, row limit).
8. **Support agent:** tools (order lookup, KB search, ticket create) + approval gate.
9. **Meeting notes assistant:** audio -> transcript -> summary + action items.

### Advanced
10. **Codebase Q&A:** code-aware chunking, repo graph, citations.
11. **Multi-tenant RAG platform:** permissions, isolation, ingestion queue, dashboards.
12. **Eval platform:** dataset mgmt, judge, CI gate, regression charts.
13. **Voice agent:** streaming ASR -> LLM -> TTS with barge-in.
14. **Fine-tuned small model** for one task, beating prompt-only on cost with same quality.
15. **LLM gateway:** routing, fallback, caching, cost tracking, rate limits.

**Har project ke saath:** README (problem, architecture, eval table, limitations), live demo, 2 min video, failure journal.

---

## 4. 14 hafte ka plan (ek reference)

| Hafta | Focus | Output |
|---|---|---|
| 1-2 | Python, Git, venv, JSON, async | Chhote scripts |
| 3 | REST + FastAPI + SQL | API + DB |
| 4 | LLM basics + prompting + structured output | Extractor |
| 5 | Tool calling + reliability (retry, streaming, cost) | Tool-using endpoint |
| 6 | Embeddings + vector search | Semantic search |
| 7 | Chunking + ingestion + hybrid | RAG v1 |
| 8 | Rerank + generation + citations | RAG v2 |
| 9 | Evals (golden set, judge, metrics) | Eval table |
| 10 | Agents (loop, memory) | Agent v1 |
| 11 | Safety (injection, guardrails, PII) | Red-team report |
| 12 | Docker + deploy + CI + tracing | Live app |
| 13 | Fine-tuning basics / multimodal (optional) | Mini experiment |
| 14 | Capstone polish + portfolio + mock interviews | README, demo, resume |

> Is app me isi ka track hai: **AI Engineer roadmap** (6 phases, 22 topics).

---

## 5. Interview taiyari

### 5.1 Rounds
1. **Coding:** Python + easy-medium DSA (hash map, strings, two pointers).
2. **AI/LLM fundamentals:** tokens, context, hallucination, embeddings.
3. **RAG/agent design:** whiteboard system design.
4. **Project deep-dive:** tumhara project ka har decision.
5. **Behavioral:** ambiguity, ownership, stakeholder communication.

### 5.2 Common sawal (jawab khud likho)
**Fundamentals**
- LLM kaise kaam karta hai? Token aur context window?
- Temperature/top_p kya karte hain?
- Hallucination kyun hota hai, kaise kam karte ho?
- Embedding kya hai, cosine similarity?
- Pretraining vs SFT vs RLHF?

**RAG**
- RAG pipeline samjhao. Chunk size kaise chunoge?
- Hybrid search kyun? BM25 vs vector?
- Reranker kab? Query rewriting kyun?
- RAG ko evaluate kaise karoge (retrieval vs answer)?
- RAG vs fine-tuning vs long-context?
- Multi-tenant RAG me access control kaise?

**Agents/tools**
- Tool calling kaise kaam karti hai?
- Agent kab banana, kab nahi?
- Memory kaise manage karoge?
- Agent loop ke failure modes?

**Production**
- Latency aur cost kaise kam karoge?
- Galat jawab ka debug kaise karoge?
- Rate limits (429) kaise sambhalte ho?
- Prompt injection kya hai, defence?
- Model update par regression kaise rokoge?
- Monitoring me kya-kya?

**System design prompts**
- "Company docs ka chatbot design karo."
- "Customer support agent jo refund bhi kar sake."
- "Code review assistant."
- "Semantic search for e-commerce."
- "LLM gateway banao (multi-provider)."

### 5.3 Jawab ka dhancha
**Clarify -> Requirements -> High-level design -> Deep-dive (data, retrieval, model, eval, safety) -> Trade-offs -> Metrics -> Scale/cost.**
"Main yeh assume karta hoon... isliye X. Trade-off Y hai. Napne ke liye Z metric dekhunga."

### 5.4 Project deep-dive ke liye tayyar raho
- Problem aur users kaun the?
- Architecture diagram (draw kar sako).
- Har decision ke options aur kyun chuna.
- Eval numbers (before/after).
- Sabse badi failure aur fix.
- Agar 3 mahine aur milte to?

---

## 6. Seekhne ke resources ke type (naam nahi, kisme dhundhna)
- **Provider docs:** API reference, prompting guides, tool use, safety (primary source).
- **Library docs:** FastAPI, Pydantic, PyTorch, Hugging Face, vector DB docs.
- **Papers (pehle summaries/blogs):** Attention Is All You Need, RAG paper, ReAct, LoRA, DPO.
- **Courses/books:** ML basics course, deep learning intro, "build LLM apps" cookbooks.
- **Practice:** Kaggle, open-source issues, apna project, eval harness banana.
- **Community:** GitHub, Discord/Slack groups, meetups; apna kaam publicly share.

---

## 7. Common galtiyan (beginners ki)
1. Framework pehle, concept baad me.
2. Evals nahi, sirf "demo theek chala".
3. Sirf vector search; keyword/rerank/metadata nahi.
4. Bahut bade chunks ya bahut saare chunks context me.
5. Model ke output par andha bharosa (validation nahi).
6. API key frontend/GitHub me.
7. Agents har problem par (workflow kaafi tha).
8. Cost/latency baad me sochna.
9. Ek hi model par shaadi; fallback/routing nahi.
10. Tutorial clone portfolio me.

---

## 8. Glossary (A-Z)

**Adapter (LoRA):** base model ke saath juda chhota trained hissa.
**Agent:** LLM jo tools ke saath loop me kaam karta hai.
**Alignment:** model ko insaani values/instructions ke hisaab se banana.
**ANN:** Approximate Nearest Neighbor; tez approximate vector search.
**Attention:** token ka baaki tokens par dhyan ka mechanism.
**Base model:** sirf pretrained, instruction-tuned nahi.
**Batch inference:** kai requests ek saath process.
**BM25:** keyword-based ranking function.
**Chain-of-thought:** step-by-step reasoning.
**Chunk:** document ka tukda jo embed/retrieve hota hai.
**Context window:** ek request me max tokens (input + output).
**Cosine similarity:** do vectors ka angle-based similarity.
**Cross-encoder:** query+doc saath padhne wala accurate (dheema) model (reranker).
**DPO/RLHF:** preference data se model sudharne ke tareeke.
**Distillation:** bade model se chhote ko sikhana.
**Embedding:** text/image ka vector representation.
**Eval:** AI system ki quality napne ka process.
**Few-shot:** prompt me examples dena.
**Fine-tuning:** pretrained model ko apne data par aur train karna.
**Function calling / tool use:** model ka structured tool request.
**Golden set:** sahi jawab wale eval examples.
**Grounding:** jawab ko source se jodna.
**Guardrails:** input/output par safety checks.
**Hallucination:** model ka galat/ban hua jawab confidently dena.
**HNSW:** graph-based ANN index.
**HyDE:** kalpanik jawab ke embedding se search.
**Idempotent:** baar-baar karne par same asar.
**Inference:** trained model se output nikalna.
**Jailbreak:** safety rules todne ki koshish.
**KV cache:** attention ka cached data tez decoding ke liye.
**LLM:** Large Language Model.
**LLM-as-judge:** LLM se outputs ko score karwana.
**LoRA/QLoRA:** kam memory me fine-tuning ke tareeke.
**MCP:** AI apps ko tools/data se jodne ka open standard.
**Memory (agent):** conversation/facts ko yaad rakhne ka system.
**MRR:** sahi result ka average reciprocal rank.
**Multimodal:** text ke saath image/audio/video.
**nDCG:** ranking quality metric.
**Observability:** logs/metrics/traces se system ko samajhna.
**Overfitting:** train par achha, naye data par bura.
**PEFT:** parameter-efficient fine-tuning.
**PII:** personally identifiable information.
**Pretraining:** bade data par pehla training stage.
**Prompt caching:** stable prompt hissa cache karna.
**Prompt injection:** data ke andar chhupe instructions se model ko behkana.
**Quantization:** weights ko kam bits me (chhota, tez).
**RAG:** retrieve karke generate karna.
**ReAct:** reason + act loop.
**Recall@k:** sahi item top-k me aaya ya nahi.
**Reranker:** top candidates ko behtar order dene wala model.
**RLHF:** human feedback se reinforcement learning.
**RRF:** rank fusion technique.
**SFT:** supervised fine-tuning.
**Structured output:** schema-bound (JSON) jawab.
**System prompt:** model ke role/niyam wala prompt.
**Temperature:** randomness control.
**Token:** text ka chhota unit.
**Tokenizer:** text <-> tokens converter.
**Top-p:** nucleus sampling.
**Transformer:** attention par based architecture.
**TTFT:** time to first token.
**Vector DB:** vectors ko store/search karne wala DB.
**Zero-shot:** bina example ke task.

---

## 9. Final advice
1. **Engineer pehle, AI baad me:** strong base sabse bada edge hai.
2. **Measure karo:** evals aur numbers aapki pehchaan banenge.
3. **Chhota shuru, chalta hua deploy:** live demo > bada adhura project.
4. **Honest raho:** limitations aur failures batao.
5. **Seekhte raho:** tools badlenge; fundamentals nahi.
