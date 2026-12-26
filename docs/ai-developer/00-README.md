# AI Developer: Poori Documentation

Ye documentation Hinglish me hai. Maksad: koi bhi ek insaan, jo programming jaanta hai, is poori series ko padhkar samajh sake ki **AI Developer** kya hota hai, kaun si cheezein seekhni hain, kis order me, aur production me kya-kya dhyan rakhna hai.

> Ye guide kisi bhi ek company ya framework par depend nahi karti. Tools ke naam badalte rehte hain; **concepts** nahi badalte. Isliye har jagah pehle concept, phir example tool.

## Files ka order

| # | File | Kya hai |
|---|---|---|
| 00 | `00-README.md` | Ye file: AI Developer kaun hai, roles ka farak, poora stack ka naksha |
| 01 | `01-foundations.md` | Python, API, Git, SQL, Linux, networking, math, ML aur deep learning basics |
| 02 | `02-llm-core.md` | LLM andar se, tokens, embeddings, training stages, prompting, structured output, tool calling, MCP |
| 03 | `03-rag.md` | RAG poora: ingestion se lekar advanced retrieval aur failure modes tak |
| 04 | `04-agents-evals.md` | Agents, memory, multi-agent, aur evals (AI ko napna) |
| 05 | `05-finetune-multimodal-serving.md` | Fine-tuning, LoRA, multimodal (image/audio), model serving aur inference |
| 06 | `06-production-security.md` | LLMOps, infra, security, privacy, cost, UX, production checklist |
| 07 | `07-career-projects-glossary.md` | Career raaste, projects, interview, 14 hafte ka plan, glossary |

## 1. AI Developer kaun hota hai?

**AI Developer** (ya AI Engineer / GenAI Engineer / LLM Application Developer) wo software engineer hai jo **pehle se bane hue AI models** (LLMs, embeddings, vision/speech models) ko **real products me jodta hai**. Wo model ko khud scratch se train karne se zyada, uske **aas-paas ka system** banata hai: data, retrieval, prompts, tools, evals, deployment, monitoring, safety.

Ek line me: **AI Developer = Software Engineer + AI models ko reliable product banane ki skill.**

### Teen kaam jo roz hote hain
1. **Model ko call karna aur control karna:** prompt, structured output, tools.
2. **Model ko sahi data dena:** RAG, memory, context management.
3. **Model ke kaam ko napna aur surakshit rakhna:** evals, monitoring, guardrails, cost.

## 2. Roles ka farak (confusion door karo)

| Role | Mukhya kaam | Math/ML depth | Software engineering | Output |
|---|---|---|---|---|
| **AI Developer / AI Engineer** | Models ko products me jodna (LLM apps, RAG, agents) | Kam se medium | **Bahut zyada** | Chalti hui AI feature/app |
| **ML Engineer** | Models train karna, pipelines, serving ko scale par | Medium se zyada | Zyada | Trained model + pipeline |
| **Data Scientist** | Data se insight, experiments, models | Zyada (statistics) | Medium | Analysis, model, report |
| **Research Scientist/Engineer** | Naye model/algorithm ka research | Bahut zyada | Medium | Paper, naya model |
| **MLOps / LLMOps Engineer** | Deploy, monitor, CI/CD for models | Kam se medium | Zyada (infra) | Reliable platform |
| **Prompt Engineer** (chhota role, ab merge) | Prompts ko design/test karna | Kam | Kam se medium | Prompts + evals |
| **Data Engineer** | Data pipelines, warehouses | Kam | Zyada | Clean data platform |
| **Forward Deployed Engineer** | Customer ke yahan AI solution banana | Medium | Zyada + communication | Customer ka working system |

> Is documentation ka focus: **AI Developer / AI Engineer**. ML Engineer aur Data Scientist ke topics (training, statistics) ka sirf zaroori hissa shaamil hai.

## 3. Poora stack ek nazar me

```
+--------------------------------------------------------------+
|  UX / Frontend    chat UI, streaming, citations, feedback     |
+--------------------------------------------------------------+
|  Application      FastAPI/Node backend, auth, rate limits     |
+--------------------------------------------------------------+
|  Orchestration    prompts, tool calling, agent loop, workflows|
+--------------------------------------------------------------+
|  Knowledge        RAG: ingest, chunk, embed, retrieve, rerank |
|                   memory, SQL/DB, APIs (tools)                |
+--------------------------------------------------------------+
|  Models           LLM (closed ya open), embeddings, vision,   |
|                   speech, rerankers                           |
+--------------------------------------------------------------+
|  Quality+Safety   evals, judges, guardrails, red teaming      |
+--------------------------------------------------------------+
|  Platform         Docker, CI/CD, cloud, logs/traces, cost     |
+--------------------------------------------------------------+
```

Har layer ke andar kya aata hai, wo agli files me detail se hai. Dhyan rakho: **models sirf ek layer hain.** Product ki quality zyadatar baaki layers (data, retrieval, evals, safety) se tay hoti hai.

## 4. Ek AI feature ki zindagi (end to end)

```
Idea -> Data jama -> Prototype (prompt + API) -> Eval set -> Retrieval/Tools jodo
   -> Eval se improve -> Safety + limits -> Deploy -> Monitor -> Failures se eval set badhao
        ^                                                                       |
        +-----------------------------------------------------------------------+
```

Isko **improvement loop** kehte hain. Jo team ye loop tez chalati hai wahi jeetati hai.

## 5. Kaun si skills kitni zaroori (priority)

| Priority | Skill | Kyun |
|---|---|---|
| **Must** | Python, API/HTTP, JSON, Git | Har cheez inpar tiki hai |
| **Must** | Prompting, structured output, tool calling | LLM se kaam lene ka tareeka |
| **Must** | RAG + embeddings + vector search | Aapke data par jawab |
| **Must** | Evals | Bina napey sab andhera hai |
| **Should** | FastAPI, SQL, Docker, cloud basics | Product banane aur chalane ke liye |
| **Should** | Agents, memory | Complex workflows |
| **Should** | Security (prompt injection, PII) | Real risk |
| **Good** | ML/DL basics (PyTorch, sklearn) | Samajh aur interview |
| **Good** | Fine-tuning (LoRA) | Jab prompt+RAG kaafi na ho |
| **Later** | Model training from scratch, CUDA, research | Role-specific |

## 6. Padhne ka tareeka

1. **Concept padho, phir turant chhota code chalao.** Sirf padhna kaafi nahi.
2. Har bade topic ke baad ek **mini project**.
3. **Numbers rakho:** latency, cost, recall, accuracy. Bina numbers ke "achha chal raha hai" ka koi matlab nahi.
4. Galtiyan ek file me likho ("failure journal"): kya toota, kyun, kaise theek kiya. Interview me yehi kahaniyan kaam aati hain.
5. Framework baad me, **raw API pehle**. Andar kya ho raha hai samjho.

## 7. Disclaimer (zaroori)
- AI field tezi se badalti hai. Model naam, pricing, limits aur library APIs badalte rehte hain. Is documentation me jahan specific naam hain wo udaharan hain; **official docs se confirm karo**.
- Code snippets samjhane ke liye hain; production me error handling, testing aur security add karo.
