import { c, d, g, o } from './h.js';

// Advanced RAG: chapters 6-10 (original, Hinglish)
export default [
  { title: '6. Indexing optimisation 2: metadata, parent chunks, multi-representation', def: 'Beyond plain chunking, indexing can be improved by attaching metadata for filtering, retrieving small chunks but returning their larger parent, and indexing summaries or hypothetical questions that point back to the original text.',
    lines: [
      "## Metadata ki taakat",
      "Har chunk ke saath source, date, section, language, product, access level jaisa metadata rakho. Isse do kaam hote hain: retrieval se pehle filter (sirf 2024 ke docs, sirf HR policy) aur jawab me citation. Multi-user app me access level metadata hi security ki pehli line hai.",
      "## Granularity ka dilemma",
      "Chhota chunk match ke liye achha hai (embedding precise), par jawab likhne ke liye bada context chahiye. Ek hi size dono kaam achhe se nahi karta. Iska hal hai: dhundho chhote se, do bada.",
      "## Parent-document retrieval",
      "Doc ko do level me todo: bade parent chunks (jaise poora section) aur unke andar chhote child chunks. Sirf child chunks ko embed karo. Search me child match hota hai, par LLM ko uska parent bheja jata hai.",
      g({ title: 'Parent-child chunks', n: [['p', 'Parent chunk|poora section', 0, 1, 'db'], ['c1', 'Child 1', 1, 0, 'svc'], ['c2', 'Child 2', 1, 1, 'hl'], ['c3', 'Child 3', 1, 2, 'svc'], ['q', 'Query', 2, 1, 'client'], ['llm', 'LLM ko parent', 3, 1, 'svc']], e: [['p', 'c1', 'split', ''], ['p', 'c2', 'split', ''], ['p', 'c3', 'split', ''], ['q', 'c2', 'match', ''], ['c2', 'p', 'parent id', 'd'], ['p', 'llm', '', '']], note: 'Search precise (chhota), context poora (bada). Dono ka fayda.' }),
      c(`# index time: child -> parent id ka map
parents = {}     # parent_id -> bada text
child_index = [] # (child_text, parent_id)

def add_doc(doc_id, sections):
    for si, sec in enumerate(sections):
        pid = f"{doc_id}-{si}"
        parents[pid] = sec
        for piece in chunk_words(sec, size=60, overlap=10):
            child_index.append((piece, pid))

# query time
def retrieve_parents(query, k=3):
    scores = [(sim(query, text), pid) for text, pid in child_index]
    scores.sort(reverse=True)
    seen, out = set(), []
    for s, pid in scores:
        if pid not in seen:          # ek parent sirf ek baar
            seen.add(pid)
            out.append(parents[pid])
        if len(out) == k:
            break
    return out`),
      "## Multi-representation indexing",
      "Kabhi kabhi doc ka asli text khud embedding ke liye achha nahi hota (lamba table, code, noisy PDF). Tab text ki jagah uska **representation** index karo aur retrieve karne par asli text do.",
      "- **Summary:** chunk ka chhota summary embed karo, asli chunk return karo.",
      "- **Hypothetical questions:** chunk se LLM ye banwata hai ki ye text kin sawalon ka jawab hai, un sawalon ko embed karo. User ka sawal sawal se zyada match karta hai, doc se kam.",
      "- **Table/Image:** pehle text description banao, description embed karo, asli table ya image return karo.",
      "## Contextual chunks",
      "Chunk akela kai baar ambiguous hota hai: 'Iska rate 5 percent hai' kiska? Har chunk ke aage ek chhoti line jodo jo batati ho ye kis doc aur kis section ka hai ('Home loan policy, interest section: ...'), phir embed karo. Isse retrieval ke misses kaafi kam hote hain.",
      "> Galti: bahut zyada tareeke ek saath lagana. Ek change karo, eval set par number dekho, phir agla.",
      "> Interview: Parent-document retrieval ka reason: embedding precision ke liye chhota unit, generation context ke liye bada unit.",
    ] },

  { title: '7. Query optimisation 1: rewrite, multi-query, step-back, HyDE', def: 'Query optimisation transforms the raw user question into forms that retrieve better, such as a cleaned rewrite, several paraphrases, a more general step-back question, or a hypothetical answer whose embedding is used for search.',
    lines: [
      "## Problem",
      "Users ke sawal chhote, adhoore aur alag shabdon wale hote hain: 'refund?', 'woh wali policy kya thi', ya chat me 'aur uska price?' (uska kiska?). Docs formal aur lambe hote hain. Ye mismatch retrieval kharab karta hai. Isliye sawal ko pehle badalte hain.",
      "## 1. Query rewriting",
      "LLM se sawal ko standalone aur saaf banwao. Chat me sabse zaroori: pichli baat-cheet dekh kar 'uska price' ko 'iPhone 15 ka price' banana.",
      c(`def rewrite(question, history):
    NL = chr(10)
    prompt = (
        "Baat-cheet ka history aur naya sawal diya hai. Naye sawal ko aisa "
        "standalone sawal banao jo history ke bina samajh aaye. Sirf sawal likho."
        + NL + "History:" + NL + history + NL + "Naya sawal: " + question
    )
    r = client.messages.create(model="claude-sonnet-5-6", max_tokens=80,
                               messages=[{"role": "user", "content": prompt}])
    return r.content[0].text.strip()`),
      "## 2. Multi-query",
      "Ek sawal ke 3-5 alag tareeke ke versions banwao, sab ke liye search karo, results jodo (duplicates hata kar ya rank fusion se). Ek phrasing miss kare to doosri pakad legi.",
      c(`def multi_query(q, n=3):
    NL = chr(10)
    prompt = f"Is sawal ke {n} alag tareeke se likhe versions do, har line me ek." + NL + q
    r = client.messages.create(model="claude-sonnet-5-6", max_tokens=150,
                               messages=[{"role": "user", "content": prompt}])
    variants = [x.strip("- ").strip() for x in r.content[0].text.split(NL) if x.strip()]
    return [q] + variants[:n]

def search_many(q):
    seen, merged = set(), []
    for v in multi_query(q):
        for text, score in retrieve(v, k=4):
            if text not in seen:
                seen.add(text)
                merged.append((text, score))
    return merged`),
      "## 3. Step-back prompting",
      "Bahut specific sawal ke saath ek zyada general sawal bhi pucho. 'Mere laptop me error 0x80070005 kyun aa raha hai?' ke saath step-back: 'Windows permission errors kyun aate hain aur kaise theek hote hain?' General sawal ka retrieval background context laata hai, specific wala exact detail.",
      "## 4. HyDE (Hypothetical Document Embeddings)",
      "Sawal ke bajaye LLM se ek kalpanik (hypothetical) jawab likhwao, aur us jawab ka embedding search me use karo. Reason: jawab ka text, doc ke text jaisa dikhta hai, isliye uska vector doc ke vectors ke zyada paas hota hai.",
      g({ title: 'HyDE', n: [['q', 'Sawal', 0, 0, 'client'], ['h', 'LLM: kalpanik jawab|galat bhi ho sakta hai', 1, 0, 'svc'], ['e', 'Embedding|jawab ka', 2, 0, 'svc'], ['s', 'Vector search', 3, 0, 'db'], ['r', 'Asli chunks', 4, 0, 'hl']], e: [['q', 'h', '', ''], ['h', 'e', '', ''], ['e', 's', '', ''], ['s', 'r', '', '']], note: 'Kalpanik jawab sirf search ke liye hai. Final jawab hamesha asli chunks se banta hai.' }),
      "> Galti: HyDE ka kalpanik jawab user ko dikha dena ya generation me use karna. Wo sirf retrieval ka ek tool hai.",
      "## Kab kya",
      "- Chat app: rewrite zaroori hai.",
      "- Chhote ya vague sawal: multi-query ya HyDE.",
      "- Bahut technical sawal jahan background chahiye: step-back.",
      "- Har technique ek extra LLM call hai: latency aur cost badhta hai. Eval se dekho ki gain us kharche ke layak hai.",
    ] },

  { title: '8. Query optimisation 2: decomposition, self-querying, routing', def: 'Complex questions can be improved by decomposing them into sub-questions, converting natural language into metadata filters (self-querying), and routing each query to the most suitable index or tool.',
    lines: [
      "## Query decomposition",
      "Multi-hop sawal ek search me nahi suljhte: 'Kaun sa plan sasta hai, Basic ya Pro, aur dono me refund kitne din?' Isme alag-alag facts alag jagah hain. LLM se sawal ko chhote sub-questions me tudwao, har ek ke liye retrieve karo, phir sab context ek saath de kar final jawab banao.",
      c(`def decompose(q):
    NL = chr(10)
    prompt = ("Is complex sawal ko chhote independent sub-questions me todo, "
              "har line me ek. Agar zaroorat nahi to wahi sawal do." + NL + q)
    r = client.messages.create(model="claude-sonnet-5-6", max_tokens=200,
                               messages=[{"role": "user", "content": prompt}])
    return [x.strip("- 0123456789.").strip() for x in r.content[0].text.split(NL) if x.strip()]

def answer_complex(q):
    parts = decompose(q)
    contexts = []
    for sub in parts:
        contexts.extend(t for t, s in retrieve(sub, k=3))
    return generate(q, contexts)`),
      g({ title: 'Decomposition flow', n: [['q', 'Bada sawal', 0, 1, 'client'], ['d', 'Decompose', 1, 1, 'hl'], ['a', 'Sub-sawal A', 2, 0, 'svc'], ['b', 'Sub-sawal B', 2, 1, 'svc'], ['c2', 'Sub-sawal C', 2, 2, 'svc'], ['m', 'Context jodo', 3, 1, 'svc'], ['f', 'Final jawab', 4, 1, 'db']], e: [['q', 'd', '', ''], ['d', 'a', '', ''], ['d', 'b', '', ''], ['d', 'c2', '', ''], ['a', 'm', 'retrieve', ''], ['b', 'm', 'retrieve', ''], ['c2', 'm', 'retrieve', ''], ['m', 'f', '', '']], note: 'Sub-sawal parallel chal sakte hain. Agar ek ka jawab doosre ke liye chahiye to unhe ek ke baad ek chalao.' }),
      "## Self-querying (sawal se filter nikalna)",
      "User kehta hai: '2023 ke baad ki HR policy me notice period kya hai?'. Isme do hisse hain: semantic part (notice period) aur structured part (year > 2023, department = HR). LLM se structured filter nikalwao, aur vector search me us filter ke saath search karo. Isse semantic search ko wahi chunks milte hain jo filter me aate hain.",
      c(`import json

SCHEMA = "fields: year (int), department (HR|Finance|IT), doc_type (policy|faq)"

def parse_query(q):
    NL = chr(10)
    prompt = ("Sawal ko JSON me badlo: {query: str, filter: {field: value}}. "
              "Sirf JSON do. " + SCHEMA + NL + "Sawal: " + q)
    r = client.messages.create(model="claude-sonnet-5-6", max_tokens=150,
                               messages=[{"role": "user", "content": prompt}])
    try:
        return json.loads(r.content[0].text)
    except json.JSONDecodeError:
        return {"query": q, "filter": {}}      # parse fail to bina filter ke chalo`),
      "> Galti: LLM ke banaye filter par bina check ke bharosa. Field names ko allowed list se match karo, warna galat filter se retrieval khaali aa jayegi.",
      "## Routing",
      "Alag-alag data ke liye alag index ho sakte hain (HR docs, product docs, code). Router decide karta hai ki sawal kahan bhejna hai. Isse har index chhota aur saaf rehta hai aur galat docs ka shor nahi aata. Router banane ke 3 tareeke: LLM classifier, embedding similarity (sawal ka vector kis index ke description ke paas), ya rules.",
      "## Teeno ko saath me",
      "Aam pattern: rewrite -> route -> (decompose ya self-query) -> retrieve. Har kadam optional hai, bas wahi lagao jo tumhare failing cases theek kare.",
    ] },

  { title: '9. Retrieval: embeddings, hybrid search, RRF, MMR', def: 'Retrieval quality depends on the embedding model, on combining dense semantic search with sparse keyword search (hybrid) using a fusion method like reciprocal rank fusion, and on tuning top-k, filters and diversity.',
    lines: [
      "## Embedding model chunna",
      "Model ka naam hi sab kuch nahi, ye dekho: language support (Hindi/Hinglish chahiye to multilingual), max input length, vector size (bada = zyada storage), cost/latency, aur sabse zaroori: **tumhare apne data par retrieval eval**. Leaderboard ek andaza hai, final faisla apne golden set se.",
      "- Domain bahut khaas ho (legal, medical, code) to us domain ka model ya fine-tuned embedding try karo.",
      "- Index aur query dono ke liye same model. Model badlo to poora index dobara banao.",
      "## Dense vs Sparse",
      "- **Dense (vector):** matlab pakadta hai. 'car' aur 'automobile' paas. Rare names, IDs, error codes par kamzor.",
      "- **Sparse (BM25):** exact shabd pakadta hai. Error code 'E1042' ya product name par mazboot, par synonyms nahi samajhta.",
      "Dono ki kamzori alag hai, isliye dono ko jodna (**hybrid search**) aam taur par best result deta hai.",
      "## Results kaise jodein: RRF",
      "Dono lists ke scores alag scale par hote hain, seedha jodna galat hai. **Reciprocal Rank Fusion** sirf rank dekhta hai: har list me document ka score = 1 / (k + rank), k aam taur par 60. Dono lists ke scores jodo.",
      "## Dry run (RRF)",
      "Maan lo BM25 ne order diya A, B, C, D. Vector search ne diya C, A, E, B. k = 60.",
      d(`
 doc | BM25 rank | Vector rank | RRF score
 ----+-----------+-------------+------------------------------
  A  |     1     |      2      | 1/61 + 1/62 = 0.01639+0.01613 = 0.03252
  C  |     3     |      1      | 1/63 + 1/61 = 0.01587+0.01639 = 0.03227
  B  |     2     |      4      | 1/62 + 1/64 = 0.01613+0.01563 = 0.03175
  E  |     -     |      3      | 1/63        = 0.01587
  D  |     4     |      -      | 1/64        = 0.01563

 Final order: A, C, B, E, D
`),
      "Dekho A jo dono me upar tha wahi pehle aaya, aur jo sirf ek list me tha (E, D) wo neeche gaya. Yahi RRF ka kaam hai: dono ki sahmati ko inaam.",
      c(`def rrf(rank_lists, k=60):
    score = {}
    for ranked in rank_lists:
        for rank, doc in enumerate(ranked, start=1):
            score[doc] = score.get(doc, 0) + 1 / (k + rank)
    return sorted(score, key=score.get, reverse=True)

print(rrf([["A", "B", "C", "D"], ["C", "A", "E", "B"]]))
# ['A', 'C', 'B', 'E', 'D']`),
      o("['A', 'C', 'B', 'E', 'D']"),
      "## MMR: diversity",
      "Top-k me kai baar 5 ke 5 chunks lagbhag same baat bolte hain. **MMR (Maximal Marginal Relevance)** har step par aisa chunk chunta hai jo sawal se relevant ho aur pehle chune hue chunks se alag ho. Formula ka idea: score = lambda x relevance - (1 - lambda) x similarity-to-already-chosen.",
      "## Top-k aur filters",
      "- k bahut kam: sahi chunk chhoot jata hai. k bahut zyada: shor aur kharcha. Retrieval ke liye zyada k (20-50) lo, reranker se chhota karke LLM ko 3-8 do.",
      "- Metadata filters se search space chhota karo, ye speed aur accuracy dono badhata hai.",
      "- ANN (HNSW, IVF) approximate search hai: thodi accuracy ke badle bahut tez. Recall par parameter (ef_search jaisa) tune karo.",
      "> Interview: Hybrid search kyun? Dense semantic pakadta hai, sparse exact keywords. Dono ki kamzori alag hai, RRF se jodne par dono ke strengths mil jate hain.",
    ] },

  { title: '10. Post-retrieval: rerank, compress, order', def: 'After retrieval, results are improved by reranking candidates with a more accurate cross-encoder, compressing or filtering irrelevant text, removing duplicates and placing the most important context where the model pays the most attention.',
    lines: [
      "## Rerank kyun",
      "Vector search tez hai kyunki query aur doc ko alag-alag embed karta hai. Par isme sahi chunk top-3 me na aakar top-12 me reh sakta hai. **Cross-encoder reranker** query aur chunk ko ek saath padhta hai aur zyada sahi score deta hai, par dheema hai. Isliye do-step: tez retrieval se 30-50 candidates, reranker se top 5.",
      g({ title: 'Retrieve wide, rerank narrow', n: [['q', 'Query', 0, 0, 'client'], ['r', 'Retrieve|top 40', 1, 0, 'svc'], ['rr', 'Cross-encoder rerank', 2, 0, 'hl'], ['t', 'Top 5', 3, 0, 'db'], ['l', 'LLM', 4, 0, 'svc']], e: [['q', 'r', '', ''], ['r', 'rr', '40 candidates', ''], ['rr', 't', 'best 5', ''], ['t', 'l', '', '']], note: 'Pehle recall (kuch na chhute), phir precision (sirf kaam ka bache).' }),
      c(`from sentence_transformers import CrossEncoder

reranker = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")

def rerank(query, candidates, top_n=5):
    pairs = [(query, text) for text in candidates]
    scores = reranker.predict(pairs)
    order = sorted(range(len(candidates)), key=lambda i: -scores[i])
    return [candidates[i] for i in order[:top_n]]`),
      "## Context compression",
      "Mile hue chunk me bhi sirf ek-do line kaam ki hoti hain. Compression se prompt chhota aur saaf hota hai.",
      "- **Extractive:** chunk me se sirf relevant sentences rakho (LLM ya sentence-level similarity se).",
      "- **Abstractive:** LLM se chhota summary banwao, par isme detail kho sakti hai.",
      "- **Filtering:** score threshold se neeche ke chunks hata do, chahe k poora na ho.",
      "## Duplicates aur overlap hatao",
      "Overlap wale chunks ya same doc ke near-duplicate ek hi baat do baar bhejte hain. Similarity bahut zyada ho to ek rakho. Isse token bachte hain aur model ko 'ye baat zyada important hai' ka galat signal nahi milta.",
      "## Lost in the middle",
      "Research me dekha gaya hai ki LLM bahut lambe context me shuru aur ant ki baaton par zyada dhyan deta hai, beech ki baatein kamzor padti hain. Isliye sabse relevant chunks ko prompt ke shuru me (ya shuru aur ant me) rakho, beech me kam important wale.",
      c(`def order_for_prompt(chunks_best_first):
    # best chunk pehle, doosra best sabse ant me, baaki beech me
    out, tail = [], []
    for i, ch in enumerate(chunks_best_first):
        (out if i % 2 == 0 else tail).append(ch)
    return out + tail[::-1]

print(order_for_prompt(["c1", "c2", "c3", "c4", "c5"]))`),
      o("['c1', 'c3', 'c5', 'c4', 'c2']"),
      "Dry run: input best-first c1..c5. Even index (c1, c3, c5) out me, odd index (c2, c4) tail me. tail ko ulta karo: [c4, c2]. Result: c1, c3, c5, c4, c2. Dekho c1 sabse upar aur c2 sabse neeche, dono kone par.",
      "## Context budget",
      "Prompt me kitne tokens jaayenge pehle se tay karo (jaise 3000). Chunks ko score ke order me tab tak jodo jab tak budget na bhar jaaye. Jawab ke liye bhi jagah chhodo.",
      "> Galti: reranker lagake bhi k=50 chunks seedha LLM ko bhejna. Reranker ka maksad chhota aur saaf set dena hai.",
    ] },
];
