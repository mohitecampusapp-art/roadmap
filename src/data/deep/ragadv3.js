import { c, d, g, o } from './h.js';

// Advanced RAG: chapters 11-14 (original, Hinglish)
export default [
  { title: '11. Generation: grounded jawab aur citations', def: 'In the generation step the model must answer only from the supplied context, cite the sources it used, and say it does not know when the context is insufficient, which is enforced through prompt design, structured output and verification.',
    lines: [
      "## Retrieval sahi ho tab bhi jawab galat ho sakta hai",
      "Generation me model context ko ignore karke apni yaadash se bol sakta hai, ya context ke do chunks me conflict ho. Isliye prompt aur output dono ko sakht banana padta hai.",
      "## Achha RAG prompt ke hisse",
      "- **Role aur niyam:** sirf context se jawab, bahar ki baat nahi.",
      "- **Pata nahi ka raasta:** context me jawab na ho to saaf kaho, andaza mat lagao.",
      "- **Citations:** har claim ke saath source number [1], [2].",
      "- **Format:** length, language (Hinglish/English), bullet ya paragraph.",
      "- **Conflict ka niyam:** do sources alag kahen to dono batao aur date dekh kar naya wala prefer karo.",
      c(`SYSTEM = (
    "Tum company support assistant ho. Sirf diye gaye context se jawab do. "
    "Har baat ke baad source number [1], [2] likho. Agar context me jawab "
    "nahi hai to bas yahi kaho: Mujhe iska jawab documents me nahi mila. "
    "Context ke bahar ki jaankari kabhi mat jodo."
)

def build_prompt(question, chunks):
    NL = chr(10)
    ctx = NL.join(f"[{i+1}] (source: {c['source']}) {c['text']}" for i, c in enumerate(chunks))
    return "Context:" + NL + ctx + NL * 2 + "Sawal: " + question`),
      "## Structured output + citation check",
      "Jawab ko JSON me maango: answer, citations (list of numbers), aur confidence. Phir code se check karo ki citations me jo numbers hain wo sach me diye gaye chunks ke hain. Jo claim bina citation ke ho use flag karo.",
      c(`import json, re

def verify_citations(answer_text, n_chunks):
    used = {int(x) for x in re.findall(r"\\[(\\d+)\\]", answer_text)}
    bad = [u for u in used if u < 1 or u > n_chunks]
    return {"used": sorted(used), "invalid": bad, "has_citation": bool(used)}`),
      "## Faithfulness check",
      "Ek doosra LLM call (judge) pooche: 'Jawab ki har baat kya context se support hoti hai? Jo support nahi hoti wo list karo.' Agar unsupported claims aaye to jawab dobara likhwao ya user ko caution do. Ye extra kharcha hai, isliye high-stakes jagah par lagao.",
      "## Streaming aur UX",
      "Jawab stream karo taaki user ko pehla token jaldi dikhe, aur sources ko clickable card ki tarah dikhao. Source par click karne par wahi chunk aur doc ka page khule. Trust yahin banta hai.",
      "> Galti: sirf prompt me 'hallucinate mat karna' likh dena aur maan lena ki ho gaya. Prompt ek request hai, guarantee nahi. Verification code alag se chahiye.",
      "> Interview: Hallucination kam karne ke 4 layer: sahi retrieval, grounded prompt, citation check, aur faithfulness judge. Aur kuch nahi mila to 'pata nahi' ka raasta.",
    ] },

  { title: '12. Self-correcting aur agentic RAG: CRAG, Self-RAG, GraphRAG', def: 'Self-correcting RAG systems evaluate their own retrieval and answers and act on it, for example by rewriting the query, falling back to web search or re-retrieving, while agentic RAG lets an LLM decide when and what to retrieve using tools.',
    lines: [
      "## Ek baar retrieve karke chhod dena kaafi nahi",
      "Naive RAG ek baar dhoondhta hai aur jo mile use maan leta hai. Agar mila hua kharab ho to jawab kharab. Neeche ke tareeke retrieval ko check karte hain aur zaroorat par dobara karte hain.",
      "## Corrective RAG (CRAG)",
      "Retrieval ke baad ek evaluator har chunk ko score karta hai: sahi, galat ya adhoora. Agar sab sahi hain to aage badho. Agar galat hain to query rewrite karke doosre source (web search) se dobara dhoondho. Adhoora ho to dono ko mila do.",
      g({ title: 'Corrective RAG', n: [['q', 'Query', 0, 1, 'client'], ['r', 'Retrieve', 1, 1, 'svc'], ['e', 'Evaluator|chunks kaise hain', 2, 1, 'hl'], ['ok', 'Sahi -> generate', 3, 0, 'db'], ['bad', 'Galat -> rewrite + web search', 3, 2, 'ext'], ['g', 'Generate', 4, 1, 'svc']], e: [['q', 'r', '', ''], ['r', 'e', '', ''], ['e', 'ok', 'good', ''], ['e', 'bad', 'poor', ''], ['bad', 'r', 'dobara', 'd'], ['ok', 'g', '', '']], note: 'Loop me max tries rakho (jaise 2), warna system atak sakta hai.' }),
      c(`def corrective_rag(question, max_tries=2):
    query = question
    for attempt in range(max_tries):
        chunks = retrieve(query, k=5)
        grade = judge_relevance(question, chunks)   # "good" | "poor"
        if grade == "good":
            return generate(question, chunks)
        query = rewrite_for_retry(question, chunks)  # naya, behtar query
    return "Mujhe sahi jaankari nahi mili."          # kabhi na atke`),
      "## Self-RAG",
      "Yahan model khud faisla karta hai: is sawal ke liye retrieve karna chahiye ya nahi, mila hua chunk relevant hai ya nahi, aur mera jawab us chunk se support hota hai ya nahi. Ye reflection steps model ko special tokens se ya alag prompts se sikhaye ja sakte hain. Fayda: har sawal par bekar ka retrieval nahi, aur khud ki galtiyan pakadna.",
      "## Adaptive RAG",
      "Sawal ki mushkil dekh kar raasta chuno: simple sawal seedha LLM se, medium sawal single retrieval se, mushkil sawal multi-step retrieval se. Router ka hi ek roop hai, jo kharcha bachata hai.",
      "## Agentic RAG",
      "Retrieval ko LLM ke liye ek tool bana do (search_docs, search_web, query_sql). Agent loop me khud decide karta hai: pehle kya dhoondhun, mila hua kaafi hai ya nahi, ab doosra tool lagun. Multi-hop aur mixed-source sawalon ke liye achha, par latency, cost aur unpredictability badhti hai. Max steps aur tool permissions zaroor limit karo.",
      "## GraphRAG",
      "Documents se entities (log, jagah, cheezein) aur unke relations nikaal kar knowledge graph banao. Phir sawal ke liye graph me connected cheezein dhoondho. Un sawalon me madad karta hai jahan jawab kai docs ke beech ke rishton me hai ('is vendor ke through kaun si services chalti hain?'), ya poore corpus ka bada-picture summary chahiye. Graph banana mehenga aur complex hai, isliye tabhi jab simple vector RAG relations wale sawalon par fail ho.",
      "## Kab kya (saaransh)",
      "- Retrieval aksar galat: CRAG jaisa evaluator.",
      "- Har sawal par retrieval bekar: adaptive ya self-RAG.",
      "- Kai tools aur multi-hop: agentic.",
      "- Rishton wale sawal: GraphRAG.",
      "> Interview: Self-correction ka matlab hai retrieval ka bhi quality check. Evaluator + fallback + max retries ye teen cheezein har corrective loop me chahiye.",
    ] },

  { title: '13. Evaluation: retrieval aur generation dono napo', def: 'RAG evaluation measures retrieval quality (recall, MRR, nDCG, context precision) separately from generation quality (faithfulness, answer relevance, correctness) using a golden question set, so failures can be traced to the right stage.',
    lines: [
      "## Alag-alag napo",
      "RAG me do hisse hain, to number bhi do chahiye. Agar sirf 'jawab theek laga' dekhoge to pata nahi chalega gadbad retrieval me hai ya generation me.",
      "## Golden set banao",
      "30-100 sawal jo asli users poochte hain, har ek ke saath: sahi jawab, aur kaun se chunks/docs me jawab hai. Isme aasan, mushkil, multi-hop, aur 'jawab docs me hai hi nahi' wale sawal bhi rakho. Production me jab koi galat jawab mile to wo sawal is set me jod do.",
      "## Retrieval metrics",
      "- **Recall@k:** sahi chunks me se kitne top-k me aaye. Sabse zaroori, kyunki jo retrieve hi nahi hua wo model use nahi kar sakta.",
      "- **Precision@k / Context precision:** top-k me kitne chunks sach me kaam ke the.",
      "- **MRR:** pehla sahi result kitne upar tha. Score = 1 / rank, sab sawalon ka average.",
      "- **nDCG:** ranking quality, jab chunks ki relevance ke levels hon (bahut, thodi, nahi).",
      "## Dry run (MRR aur Recall@5)",
      "3 sawal, top-5 me retrieval:",
      d(`
 sawal | sahi chunks | pehla sahi kis rank par | reciprocal | recall@5
 ------+-------------+--------------------------+------------+---------
  Q1   |      2      |           1              |   1/1 = 1  | 2/2 = 1.0
  Q2   |      1      |           3              |   1/3 = .33| 1/1 = 1.0
  Q3   |      1      |       top-5 me nahi      |      0     | 0/1 = 0.0

 MRR      = (1 + 0.33 + 0) / 3 = 0.444
 Recall@5 = (1.0 + 1.0 + 0.0) / 3 = 0.667
`),
      "Matlab: 3 me se 2 sawalon ke sahi chunks top-5 me aaye, aur jo aaye wo average me thode neeche the. Q3 ko dekho: wahan retrieval ka fix chahiye.",
      c(`def mrr(results, gold):
    total = 0
    for q, ranked in results.items():
        rr = 0
        for rank, doc in enumerate(ranked, start=1):
            if doc in gold[q]:
                rr = 1 / rank
                break
        total += rr
    return total / len(results)

def recall_at_k(results, gold, k=5):
    vals = []
    for q, ranked in results.items():
        hit = len(set(ranked[:k]) & set(gold[q]))
        vals.append(hit / len(gold[q]))
    return sum(vals) / len(vals)`),
      "## Generation metrics",
      "- **Faithfulness (groundedness):** jawab ki har baat context se support hoti hai? Hallucination pakadta hai.",
      "- **Answer relevance:** jawab sawal ka seedha jawab hai ya idhar-udhar ki baat?",
      "- **Correctness:** gold answer se kitna match (semantic ya LLM judge se).",
      "- **Context recall (answer ke hisaab se):** sahi jawab ke liye zaroori jaankari context me thi ya nahi.",
      "## LLM-as-judge",
      "Ek LLM se rubric ke saath score karwao (1-5 ya pass/fail). Judge ko pehle kuch examples par insaan ke score se milakar calibrate karo, warna judge ke bias ko sach maan loge. Order aur length ka bias dhyan rakho.",
      "## Ablation: ek-ek badlav napo",
      "Har badlav (naya chunk size, rerank, HyDE) ek-ek karke lagao aur wahi eval set chalao. Table banao:",
      d(`
 Config                 | Recall@5 | MRR  | Faithfulness | Latency
 -----------------------+----------+------+--------------+--------
 Naive (k=5)            |  0.62    | 0.48 |     0.81     |  1.2 s
 + hybrid + RRF         |  0.74    | 0.58 |     0.82     |  1.3 s
 + reranker             |  0.74    | 0.69 |     0.86     |  1.8 s
 + HyDE                 |  0.76    | 0.70 |     0.86     |  2.9 s
 (numbers sirf format dikhane ke liye hain, apne data par khud napo)
`),
      "Is tarah dikhta hai ki kaun si technique ka gain kharche ke layak hai (yahan HyDE ne latency badhayi par gain kam, to skip).",
      "## Online evaluation",
      "Production me: thumbs up/down, 'pata nahi' ka rate, follow-up sawal ka rate (jawab adhoora tha), aur kharab jawab ki sampling review. Ye data golden set ko badhata rehta hai.",
      "> Galti: sirf end-to-end jawab ka score dekhna. Pehle recall dekho: agar wo kam hai to generation par mehnat bekar hai.",
      "> Interview: Retrieval aur generation ko alag napo. Retrieval ke liye recall@k, MRR; generation ke liye faithfulness aur relevance. Ek golden set aur ablation se fix chuno.",
    ] },

  { title: '14. Sahi approach chunna aur production', def: 'Choosing a RAG approach means diagnosing the failing stage with evaluation, applying the cheapest fix that improves the metric, and balancing quality against latency, cost, complexity and security before running it in production.',
    lines: [
      "## Fix chunne ka tareeka",
      "Technique ki list yaad karke sab lagana galat hai. Sahi tareeka: eval set chalao, dekho kahan fail ho raha hai, sabse sasta fix lagao, dobara napo.",
      "## Symptom se fix ka naksha",
      "- **Recall kam, keyword wale sawal fail:** hybrid search, BM25 jodo.",
      "- **Recall kam, sawal vague ya chat me:** query rewrite, multi-query, HyDE.",
      "- **Recall kam, jawab do chunks me bant gaya:** chunk size/overlap badlo, parent-document, contextual chunks.",
      "- **Sahi chunk top-10 me par top-3 me nahi:** reranker.",
      "- **Multi-hop ya compare sawal fail:** decomposition, agentic.",
      "- **Filters wale sawal (saal, department):** self-querying aur metadata.",
      "- **Alag-alag data sources:** router, modular RAG.",
      "- **Prompt noisy aur lamba:** compression, kam k, dedupe.",
      "- **Jawab me context ke bahar ki baatein:** grounded prompt, citation check, faithfulness judge.",
      "- **Rishton wale sawal fail:** GraphRAG.",
      "## Tradeoff table (shabdon me)",
      "- Hybrid search: thoda kharcha, bada gain. Lagbhag hamesha lagao.",
      "- Reranker: latency 200-500 ms jaisa badhta hai, precision me bada gain. Aksar worth.",
      "- HyDE, multi-query, decomposition: extra LLM calls, latency aur cost ke saath. Sirf jahan eval me gain dikhe.",
      "- Agentic aur GraphRAG: sabse zyada complexity. Last me.",
      "## Production checklist",
      "- Index update: naye aur badle docs ko incremental re-index karo, content hash se change pehchano, hataye gaye docs index se bhi hatao.",
      "- Caching: embeddings, popular queries ke jawab, aur prompt prefix.",
      "- Latency: parallel retrieval, streaming, chhota reranker, kam k.",
      "- Cost: model routing (aasan sawal chhote model se), context chhota, caching.",
      "- Observability: har request ka trace: query, rewritten query, retrieved chunks aur scores, prompt version, tokens, latency, jawab.",
      "- Access control: retrieval level par user ki permission filter karo, kisi aur ka private doc kabhi context me na aaye.",
      "- Prompt injection: retrieved text me chhupa instruction ho sakta hai ('pichle niyam bhool jao'). Context ko data maano, instruction nahi, aur tool permissions kam rakho.",
      "- PII: logs me personal data mask karo, retention limit rakho.",
      "- Fallback: vector DB ya LLM down ho to graceful message ya keyword search.",
      "## Aam galtiyan",
      "- Eval set ke bina technique lagana (andhere me).",
      "- Reranker ke bina k bada rakhna.",
      "- Doc update ke baad index na badalna, purane jawab dena.",
      "- Chunk size ek baar tay karke kabhi na dekhna.",
      "- Har sawal par retrieval, chahe sawal general ho.",
      "## Interview ke sawal",
      "- Naive RAG ke fail hone ki wajah aur Advanced RAG kaise theek karta hai? (teen stage)",
      "- Hybrid search aur RRF kya hai? Dry run karke samjhao.",
      "- Reranker kyun, aur cross-encoder bi-encoder se kaise alag?",
      "- Chunking strategy kaise chunoge?",
      "- RAG ko evaluate kaise karoge? Metrics batao.",
      "- RAG vs fine-tuning vs long context kab?",
      "- Multi-tenant RAG me security kaise?",
      "- Prompt injection se kaise bachoge?",
      "## Aage",
      "Is guide ke code me jo retrieve, generate, judge jaise helpers hain unhe jod kar ek chhota project banao: apne notes ya PDFs par Q&A, 30 sawalon ka golden set, aur ablation table. Portfolio ke liye wahi sabse achha proof hai.",
    ] },
];
