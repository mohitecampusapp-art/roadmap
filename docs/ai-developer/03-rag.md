# 03. RAG: apne data par AI jawab

**RAG = Retrieval-Augmented Generation.** Model ko jawab dene se pehle **sahi documents dhundhkar** (retrieval) uske context me daalna, phir us par jawab likhwana (generation).

```
Sawal -> [Retrieve: relevant chunks] -> [Prompt = sawal + chunks] -> [LLM] -> jawab + citations
```

## 1. RAG kyun

| Problem | RAG se kaise hal |
|---|---|
| Model ko aapka private data nahi pata | Aapke docs retrieve karke dete ho |
| Data purana (training cutoff) | Taaza docs index karo |
| Hallucination | Sirf diye context se jawab + citations |
| Fine-tuning mehnga, update mushkil | Doc badlo, index update; model nahi chhedna |
| Access control chahiye | Retrieval me user ke permissions filter |

**RAG vs fine-tuning:** RAG = **facts/knowledge** dene ke liye. Fine-tuning = **behaviour/style/format** sikhane ke liye. Zyadatar problems RAG + achha prompt se hal hoti hain.

## 2. Poora pipeline

```
INGESTION (offline)                         QUERY (online)
-------------------                         --------------
Sources (PDF/web/DB)                        User question
   |                                            |
Parse + clean                               (Query rewrite)
   |                                            |
Chunk (+metadata)                           Embed query
   |                                            |
Embed chunks                                Retrieve (vector + keyword)
   |                                            |
Store in vector DB / index                  Rerank, filter (permissions)
                                                |
                                            Build prompt (context + question)
                                                |
                                            LLM generate (+citations)
                                                |
                                            Post-check, return
```

---

## 3. Ingestion

### 3.1 Sources aur parsing
- PDF, DOCX, HTML, Markdown, Confluence/Notion, Google Drive, DB rows, emails, code repos.
- **Parsing quality = RAG quality.** Two-column PDFs, tables, headers/footers, scanned pages (OCR) sabse bade dushman.
- Tools ke type: PDF parsers (pymupdf), document-structure tools (unstructured, docling jaise), OCR, HTML-to-markdown converters.
- Table/figures: table ko alag se parse karke markdown/CSV me, ya image-capable model se.

### 3.2 Cleaning
- Boilerplate (nav, footer, cookie banner) hatao.
- Duplicate aur near-duplicate documents hatao.
- Purane versions ko mark/hata do; **updated date** metadata me.
- Encoding aur whitespace theek karo.

### 3.3 Chunking

Chunk = wo tukda jo embed hota hai aur retrieve hota hai.

**Size ka trade-off**
- Bahut chhota: precise match par context kam.
- Bahut bada: noise zyada, embedding "dhundhli", cost zyada.
- Shuruaat: **~300-800 tokens**, **10-15% overlap**; phir eval se tune.

**Strategies**
| Strategy | Kaise | Kab |
|---|---|---|
| Fixed size + overlap | Har N chars/tokens | Simple baseline |
| Recursive | Paragraph -> sentence -> word | General text |
| Structure-aware | Heading/section par | Docs, markdown, manuals |
| Semantic | Meaning badalne par todna | Lambi unstructured text |
| Parent-child | Chhote chunk se search, bada parent context me | Precision + context dono |
| Sentence-window | Sentence match, aas-paas ke sentences saath | Fine-grained |
| Code-aware | Function/class par | Codebase |

**Metadata** har chunk ke saath: `source, page, section, title, date, doc_id, access_group, language`. Isse citations, filters aur debugging hote hain.

```python
def chunk(text, size=800, overlap=100):
    out, i = [], 0
    while i < len(text):
        out.append(text[i:i + size])
        i += size - overlap
    return out
```

### 3.4 Embedding aur index
- Chunks ko embed karo (batch me), vector DB me store.
- **Idempotent ingestion:** doc ka hash rakho; badla nahi to re-embed nahi; delete hua to chunks bhi hatao.
- Embedding model badalne par **poora re-index**.

### 3.5 Vector databases
| Option | Note |
|---|---|
| FAISS | Library, local, tez, prototype |
| Chroma | Developer-friendly, local/server |
| pgvector (Postgres) | Existing Postgres me hi, SQL filters + vectors |
| Qdrant / Weaviate / Milvus | Dedicated, filters, scale |
| Pinecone etc. (managed) | Managed service |
| Elasticsearch/OpenSearch | Keyword + vector dono (hybrid) |

**ANN (Approximate Nearest Neighbor):** HNSW, IVF jaise indexes thoda accuracy chhodkar bahut tez search dete hain. Parameters: `ef`, `nprobe` (recall vs speed).

---

## 4. Retrieval

### 4.1 Vector (dense) search
Query ko embed karo, nearest chunks nikalo. Matlab se milta hai, exact words nahi.

### 4.2 Keyword (sparse) search: BM25
Shabdon ke overlap par. **Exact IDs, error codes, naam, rare terms** ke liye achha.

### 4.3 Hybrid search
Dono ko milao. Common tareeka: **Reciprocal Rank Fusion (RRF)**.

```python
def rrf(lists, k=60):
    score = {}
    for lst in lists:
        for rank, doc_id in enumerate(lst):
            score[doc_id] = score.get(doc_id, 0) + 1 / (k + rank + 1)
    return sorted(score, key=score.get, reverse=True)
```

### 4.4 Reranking
- Pehle zyada candidates (30-50) laao, phir **cross-encoder reranker** (query + chunk saath padhta hai) se top 3-8 chuno.
- Bi-encoder (embedding) tez par kam accurate; cross-encoder dheema par accurate.

### 4.5 Metadata filtering aur access control
- `where={"dept": "hr", "lang": "hi"}`; user ke permission group ke docs hi retrieve.
- **Security:** filter retrieval level par ho, prompt me "ye mat dikhana" par nahi.

### 4.6 Query ko behtar banana
| Technique | Kya |
|---|---|
| **Query rewriting** | Chat history se standalone sawal banana ("uska price?" -> "iPhone 15 ka price?") |
| **Multi-query** | Ek sawal ke kai variants se search, results milao |
| **HyDE** | Model se ek kalpanik jawab likhwa kar uska embedding search me use |
| **Decomposition** | Bade sawal ko chhote sub-questions me todna |
| **Routing** | Sawal ko sahi index/tool par bhejna |
| **Step-back** | Pehle general sawal, phir specific |

### 4.7 Advanced RAG patterns
- **Parent-child / small-to-big retrieval.**
- **Contextual chunks:** har chunk ke saath doc ka chhota context/summary jodna.
- **GraphRAG:** documents se entity-relationship graph banakar multi-hop sawalon ke liye.
- **Agentic RAG:** agent decide karta hai kab, kya, kitni baar search kare.
- **Self-RAG/Corrective RAG:** retrieval ki quality check karke dobara try karna.
- **Structured + unstructured:** SQL/table data ke liye text-to-SQL tool + docs ke liye vector search.
- **Long-context vs RAG:** chhote corpus par poora doc context me daal sakte ho; bade/naye/access-controlled data par RAG.

---

## 5. Generation

### 5.1 Prompt template
```
SYSTEM: Tum company assistant ho. Sirf neeche diye context se jawab do.
        Har claim ke baad [id] se source cite karo.
        Context me jawab na ho to bolo: "Mere paas is bare me jaankari nahi hai."
USER:   Context:
        [1] ...
        [2] ...
        Sawal: ...
```

### 5.2 Context building
- 3-8 achhe chunks; zyada nahi.
- Order: sabse relevant pehle (ya ant me) rakho; lost-in-the-middle ka dhyan.
- Duplicate/overlapping chunks merge.
- Token budget tay karo.

### 5.3 Citations
- Chunk ko ID do, model se [id] maango.
- **Verify:** output ke IDs retrieved IDs me hain? (model fake ID gadh sakta hai).
- UI me source link/page dikhao.

### 5.4 No-answer behaviour
- Score threshold: retrieval score bahut kam ho to LLM call hi mat karo ("pata nahi").
- Out-of-scope sawalon par refusal rate napo.

### 5.5 Chat me RAG
- Har turn par sawal ko history se standalone banao.
- History trim/summarise.
- Follow-up me pichhle retrieved context ko reuse ya fresh retrieve (decide).

---

## 6. RAG ke failure modes (debugging checklist)

| Lakshan | Kaaran | Fix |
|---|---|---|
| Jawab galat, source sahi tha | Generation/prompt problem | Prompt, model, context order |
| Sahi chunk retrieve hi nahi hua | Chunking/embedding/query problem | Chunk size, hybrid, rerank, query rewrite |
| Exact ID/naam par fail | Sirf vector search | BM25 jodo |
| Beech ki baat miss | Lost in the middle / bahut chunks | Kam chunks, rerank, order |
| Purana jawab | Stale index | Re-ingest, date metadata, delete sync |
| Contradictory jawab | Do versions ke docs | Version/date prefer, dedupe |
| Table/number galat | Parsing | Table-aware parsing |
| Kisi ko galat doc dikha | Access control | Retrieval-level filters |
| Dheema | Bade k, rerank, cold start | Cache, ANN params, async |
| Mehnga | Bade prompts | Chhote chunks, caching, routing |

**Debug order:** (1) retrieval theek? (top-k me sahi chunk hai?) -> (2) context sahi bana? -> (3) prompt/model. Pehle retrieval fix karo.

---

## 7. RAG ko napna (retrieval aur answer alag)

**Retrieval metrics:** recall@k, precision@k, MRR, nDCG.
**Answer metrics:** correctness, **faithfulness/groundedness** (context me hai?), relevance, completeness, citation accuracy.
**System:** latency p50/p95, cost/query, refusal rate (out-of-scope par), thumbs-down rate.

Chhota eval loop:
```
golden set (40-100 sawal) -> experiment (chunk size / hybrid / rerank / prompt)
 -> metrics table -> behtar wala rakho -> CI me regression check
```
(Evals ki detail agli file me.)

---

## 8. Reference architecture (production RAG)

```
            +-------------------+
 Docs ----> | Ingestion workers | ---> Object storage (raw)
            | parse/chunk/embed |           |
            +---------+---------+           v
                      |              Vector DB + BM25 index (+metadata)
                      v                      ^
              Queue / scheduler              | retrieve (hybrid) + filters
                                             |
 User -> API (auth, rate limit) -> Orchestrator -> Reranker -> LLM -> Post-checks
                |                        |                           |
             Cache (Redis)         Query rewrite              Traces/logs/metrics
```

**Operational baatein**
- Ingestion alag job (queue); query path tez rakho.
- Re-index strategy (embedding model change, schema change).
- Backups, versioned indexes (blue/green).
- Per-tenant isolation agar multi-user/company.
- Cost: embedding ek baar, query me sirf query embed + LLM.

---

## 9. Mini code: end-to-end (concept)

```python
def answer(question, user):
    q = rewrite_with_history(question)                 # standalone sawal
    cand = hybrid_search(q, k=30, filters=perm(user))  # BM25 + vector, permissions
    hits = rerank(q, cand)[:5]
    if not hits or hits[0].score < THRESH:
        return {"answer": "Pata nahi", "sources": []}
    prompt = build_prompt(q, hits)                     # IDs ke saath context
    out = llm(prompt)                                  # sirf-context system prompt
    out = verify_citations(out, hits)                  # fake IDs hatao
    log_trace(q, hits, out)
    return {"answer": out, "sources": [h.id for h in hits]}
```

---

## 10. Self-check
- [ ] RAG pipeline ke saare steps ek saans me bol sakta hoon.
- [ ] Chunk size ka trade-off aur 3 chunking strategies bata sakta hoon.
- [ ] Hybrid search aur RRF ka kaam samjha sakta hoon.
- [ ] Reranker kab lagta hai bata sakta hoon.
- [ ] Citations verify karne aur "pata nahi" behaviour banane ka tareeka jaanta hoon.
- [ ] Ek RAG failure ko retrieval vs generation me alag kar sakta hoon.
- [ ] recall@k aur faithfulness napne ke liye eval set bana sakta hoon.
