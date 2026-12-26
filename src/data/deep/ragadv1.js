import { c, d, g, o } from './h.js';

// Advanced RAG: chapters 1-5 (original, Hinglish)
export default [
  { title: '1. RAG kyun chahiye: LLM ki limits', def: 'Retrieval-augmented generation (RAG) gives a language model fresh, private or domain knowledge by retrieving relevant documents at question time and putting them in the prompt, so answers are grounded in sources instead of memory.',
    lines: [
      "## Problem kya hai",
      "LLM ne jo seekha wo uske weights me band hai aur ek tareekh par ruk gaya (knowledge cutoff). Isse teen badi dikkatein aati hain: purani jaankari, aapka private data (company docs, tickets, notes) usne kabhi dekha hi nahi, aur jab pata nahi ho tab bhi wo confident tareeke se kuch bana deta hai (hallucination).",
      "RAG ka seedha idea: sawal aane par pehle apne documents me se kaam ke tukde dhoondho, phir wo tukde prompt me daal kar model se kaho ki sirf inke basis par jawab de.",
      "## RAG ka ek line me flow",
      g({ title: 'RAG: dhoondho, jodo, likho', n: [['q', 'User ka sawal', 0, 0, 'client'], ['r', 'Retrieve|kaam ke chunks', 1, 0, 'svc'], ['k', 'Knowledge base|docs, vectors', 1, 1, 'db'], ['a', 'Augment|prompt = sawal + chunks', 2, 0, 'svc'], ['l', 'LLM|jawab likhta hai', 3, 0, 'hl'], ['o', 'Jawab + sources', 4, 0, 'client']], e: [['q', 'r', '', ''], ['r', 'k', 'search', ''], ['k', 'r', 'top chunks', ''], ['r', 'a', '', ''], ['a', 'l', '', ''], ['l', 'o', '', '']], note: 'Teen kaam: Retrieval (dhoondhna), Augmentation (prompt me jodna), Generation (likhna). Isi se naam RAG bana.' }),
      "## RAG vs Fine-tuning vs Long context",
      "Teeno alag problem solve karte hain, isliye pehle ye farak saaf rakho.",
      "- **RAG:** knowledge badalta rehta hai ya bahut bada hai, aur source dikhana zaroori hai. Naya doc aate hi index me jodo, model nahi badalna.",
      "- **Fine-tuning:** model ka behaviour, style ya format sikhana hai (jaise hamesha JSON, ya company ka tone). Facts yaad karwane ke liye kamzor tareeka hai.",
      "- **Long context:** doc chhota hai (kuch pages) to seedha poora prompt me daal do. Par har sawal par poora doc bhejna mehenga aur dheema hai, aur bahut lambe context me beech ki baatein model aksar miss kar deta hai.",
      "> Interview: Short jawab: facts aur freshness ke liye RAG, behaviour ke liye fine-tuning, chhote fixed doc ke liye long context. Ye teeno saath bhi use hote hain.",
      "## RAG kab kaam nahi aata",
      "- Jab jawab sirf reasoning se milta hai aur kisi doc me likha hi nahi hai.",
      "- Jab data bahut chhota hai: simple prompt me paste kar do, retrieval ka jhanjhat kyun.",
      "- Jab sawal ko poore dataset par aggregate karna hai (jaise total sales). Wahan SQL ya tools chalate hain, RAG se sahi total nahi niklega.",
      "## Is guide me kya milega",
      "Naive RAG se shuru karke Advanced RAG ke teeno hisse (pre-retrieval, retrieval, post-retrieval), Modular RAG, self-correcting RAG, evaluation aur sahi technique chunne ka framework. Har chapter me code aur chhote dry-run hain.",
    ] },

  { title: '2. Naive RAG: sabse simple pipeline', def: 'Naive RAG is the basic three-step pipeline of indexing documents into chunks and embeddings, retrieving the top-k most similar chunks for a query, and generating an answer from them, with no query rewriting, reranking or verification.',
    lines: [
      "## Do phase: Indexing aur Query",
      "RAG ke do alag phase hote hain. **Indexing** offline hoti hai (ek baar ya jab docs badle): docs padho, chhote chunks banao, har chunk ka embedding nikalo, vector store me rakho. **Query** time par live chalta hai: sawal ka embedding banao, sabse milte chunks nikalo, prompt banao, LLM se jawab lo.",
      g({ title: 'Indexing (offline) aur Query (online)', n: [['d', 'Documents|PDF, web, notes', 0, 0, 'ext'], ['ch', 'Chunking', 1, 0, 'svc'], ['em', 'Embedding model', 2, 0, 'svc'], ['vs', 'Vector store', 3, 0, 'db'], ['q', 'Sawal', 0, 1, 'client'], ['qe', 'Query embedding', 2, 1, 'svc'], ['tk', 'Top-k chunks', 3, 1, 'hl'], ['p', 'Prompt + LLM', 4, 1, 'svc']], e: [['d', 'ch', '', ''], ['ch', 'em', '', ''], ['em', 'vs', 'store', ''], ['q', 'qe', '', ''], ['qe', 'vs', 'similarity search', ''], ['vs', 'tk', '', ''], ['tk', 'p', '', '']], note: 'Dono taraf same embedding model chahiye, warna vectors ek hi space me nahi honge.' }),
      "## Embedding aur similarity",
      "Embedding text ko numbers ki list (vector) me badalta hai jisme matlab ka hisaab hota hai: milte-julte matlab wale text ke vectors paas hote hain. Paas hone ko aam taur par cosine similarity se naapte hain (do vectors ke beech ka angle).",
      "## Chhota poora example",
      "Neeche ek minimal pipeline hai. Local embedding model aur numpy se, bina kisi framework ke, taaki har step dikhe.",
      c(`import numpy as np
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("all-MiniLM-L6-v2")

chunks = [
    "Refund 7 din ke andar milta hai agar item unused ho.",
    "Delivery metro shehron me 2 din me hoti hai.",
    "Warranty 1 saal ki hai, battery par 6 mahine.",
]
# normalize_embeddings=True: ab dot product hi cosine similarity hai
vecs = model.encode(chunks, normalize_embeddings=True)

def retrieve(query, k=2):
    q = model.encode([query], normalize_embeddings=True)[0]
    scores = vecs @ q                 # har chunk ka similarity score
    top = np.argsort(-scores)[:k]     # sabse zyada score wale k indices
    return [(chunks[i], float(scores[i])) for i in top]

print(retrieve("paisa wapas kab milega?"))`),
      "## Generation step",
      c(`import anthropic

client = anthropic.Anthropic()
NL = chr(10)   # newline

def answer(question):
    hits = retrieve(question, k=2)
    context = (NL * 2).join(f"[{i+1}] {t}" for i, (t, s) in enumerate(hits))
    prompt = (
        "Sirf neeche diye context se jawab do. Agar jawab context me na ho "
        "to kaho: mujhe pata nahi." + NL * 2 + "Context:" + NL + context +
        NL * 2 + "Sawal: " + question
    )
    r = client.messages.create(
        model="claude-sonnet-5-6", max_tokens=400,
        messages=[{"role": "user", "content": prompt}],
    )
    return r.content[0].text`),
      "> Note: upar ke code snippets samjhane ke liye hain. Apne environment me chalane se pehle libraries install karo aur ek baar khud chala ke dekho.",
      "## Naive RAG ki kamzoriyan",
      "Ye pipeline demo me achha chalta hai, par asli data par kai jagah toot-ta hai:",
      "- **Retrieval galat:** user ke sawal ke shabd aur doc ke shabd alag hon to sahi chunk nahi milta.",
      "- **Chunk kharab kata:** jawab do chunks me bant gaya, ya chunk me context hi nahi bacha.",
      "- **Kachra context:** top-k me kuch irrelevant chunks aa jate hain jo model ko bhatkate hain.",
      "- **Bahut zyada ya kam chunks:** zyada to shor aur kharcha, kam to jawab adhoora.",
      "- **Hallucination:** context kamzor ho to bhi model kuch bol deta hai.",
      "Advanced RAG inhi kamzoriyon ko teen jagah theek karta hai: retrieval se pehle, retrieval me, aur retrieval ke baad.",
    ] },

  { title: '3. Advanced RAG ka naksha: pre, retrieval, post', def: 'Advanced RAG improves the naive pipeline by adding optimisations before retrieval (better indexing and query rewriting), during retrieval (hybrid search and tuning) and after retrieval (reranking, compression and ordering of context).',
    lines: [
      "## Teen jagah sudhaar",
      "Advanced RAG koi ek technique nahi hai. Ye naive pipeline ke teen hisson me chhote-chhote sudhaar ka set hai. Pehle samjho kaun sa hissa kya karta hai, phir har ek par ek-ek chapter.",
      g({ title: 'Advanced RAG ke teen stage', n: [['pre', 'Pre-retrieval|indexing + query', 0, 0, 'svc'], ['ret', 'Retrieval|dhoondhna', 1, 0, 'hl'], ['post', 'Post-retrieval|rerank, compress', 2, 0, 'svc'], ['gen', 'Generation|jawab', 3, 0, 'db']], e: [['pre', 'ret', '', ''], ['ret', 'post', '', ''], ['post', 'gen', '', '']], note: 'Zyada tar quality gain pehle do hisson se aata hai. Generation tab sudharo jab context sahi ho.' }),
      "## 1. Pre-retrieval (retrieval se pehle)",
      "Do cheezein: **indexing optimisation** (data saaf karna, behtar chunking, metadata, alag-alag representations) aur **query optimisation** (user ke sawal ko retrieval ke layak banana: rewrite, expand, decompose).",
      "## 2. Retrieval (dhoondhte waqt)",
      "Sahi embedding model chunna, dense aur keyword search ko jodna (hybrid), top-k aur filters tune karna, diverse results ke liye MMR.",
      "## 3. Post-retrieval (dhoondhne ke baad)",
      "Mile hue chunks ko reorder karna (reranker), chhota karna (compression), duplicates hataana aur prompt me sahi jagah rakhna.",
      "## Kaun sa sudhaar kab",
      "Seedha andaza lagane ke bajaye symptom dekho. Kuch aam symptom aur pehla ilaaj:",
      "- Sahi chunk top-k me aata hi nahi: indexing ya query rewrite, hybrid search.",
      "- Sahi chunk top-10 me hai par top-3 me nahi: reranker.",
      "- Context bahut lamba aur noisy: compression, kam k, chhote chunks.",
      "- Jawab me source ke bahar ki baatein: generation prompt aur verification.",
      "> Interview: Naive RAG ki limitations bata kar Advanced RAG ko teen stage me explain karna sabse saaf jawab hai: pre-retrieval, retrieval, post-retrieval.",
    ] },

  { title: '4. Modular RAG: lego jaisa pipeline', def: 'Modular RAG treats the pipeline as interchangeable modules such as routers, retrievers, rewriters, rerankers and memory that can be arranged in linear, conditional, branching or looping flows depending on the task.',
    lines: [
      "## Idea",
      "Advanced RAG me stages fixed order me chalte hain. Modular RAG kehta hai: har kaam ek alag module hai (router, retriever, rewriter, reranker, memory, validator), aur inhe sawal ke hisaab se alag-alag tareeke se jod sakte ho.",
      "## Aam modules",
      "- **Router:** sawal dekh kar decide kare kaun sa index ya kaun sa tool (vector search, SQL, web, ya seedha LLM).",
      "- **Query module:** rewrite, expand, decompose.",
      "- **Retriever:** dense, sparse, hybrid, graph, SQL.",
      "- **Reranker / Filter:** order aur safai.",
      "- **Memory:** pichli baat-cheet ka context.",
      "- **Generator:** jawab likhna, citations lagana.",
      "- **Validator:** jawab sahi hai ya nahi, nahi to dobara try.",
      "## Flow ke 4 pattern",
      "- **Linear:** ek ke baad ek (naive/advanced RAG).",
      "- **Conditional:** router ke faisle se alag raasta.",
      "- **Branching:** ek sawal ke kai parts parallel chalao, phir jodo.",
      "- **Looping:** jawab check karo, kharab ho to query badal ke dobara.",
      g({ title: 'Conditional flow: router', n: [['q', 'Sawal', 0, 1, 'client'], ['rt', 'Router|sawal ka type', 1, 1, 'hl'], ['v', 'Vector search|docs', 2, 0, 'db'], ['s', 'SQL tool|numbers', 2, 1, 'db'], ['w', 'Seedha LLM|general baat', 2, 2, 'svc'], ['gen', 'Generator', 3, 1, 'svc']], e: [['q', 'rt', '', ''], ['rt', 'v', 'policy sawal', ''], ['rt', 's', 'sales sawal', ''], ['rt', 'w', 'hello, math', ''], ['v', 'gen', '', ''], ['s', 'gen', '', ''], ['w', 'gen', '', '']], note: 'Har sawal ko vector search se bhejna zaroori nahi. Sahi raasta chunne se quality aur kharcha dono sudharte hain.' }),
      "## Chhota router ka code",
      c(`ROUTES = {
    "docs": "company policy, process, product details",
    "sql": "numbers, totals, counts, dates from the database",
    "chat": "greeting, small talk, general knowledge",
}

NL = chr(10)

def route(question):
    options = NL.join(f"- {k}: {v}" for k, v in ROUTES.items())
    prompt = (
        "Sawal ke liye sirf ek label chuno (docs, sql ya chat). "
        "Sirf label likho." + NL + options + NL + "Sawal: " + question
    )
    r = client.messages.create(model="claude-sonnet-5-6", max_tokens=5,
                               messages=[{"role": "user", "content": prompt}])
    label = r.content[0].text.strip().lower()
    return label if label in ROUTES else "docs"   # galat label aaye to safe default`),
      "> Galti: router ko bahut zyada categories dena. 3-5 saaf labels rakho, aur galat output aane par default raasta zaroor rakho.",
      "## Kab modular banao",
      "Jab data kai jagah hai (docs + DB + web), ya sawal alag-alag type ke hain. Agar ek hi PDF folder par Q&A hai to linear advanced RAG kaafi hai, extra modules sirf complexity badhayenge.",
    ] },

  { title: '5. Indexing optimisation 1: data safai aur chunking', def: 'Chunking splits documents into retrievable pieces, and good indexing starts with cleaning the data and choosing a chunk size, overlap and boundary strategy that keeps each piece self-contained and meaningful.',
    lines: [
      "## Pehle data saaf karo",
      "Garbage in, garbage out. Index banane se pehle: header/footer aur page numbers hatao, duplicate pages hatao, PDF ki toot-ti lines jodo, tables ko theek se text me badlo, aur OCR errors dekho. Kharab text ka embedding bhi kharab hota hai.",
      "- Scanned PDF ho to OCR, tables ke liye alag extraction, aur code blocks ko untouched rakho.",
      "- Har doc ke saath metadata rakho: source, title, date, section, author, access level.",
      "## Chunk kyun",
      "Poora doc embed karoge to uska embedding ek average ban jata hai aur specific jawab dhundhna mushkil. Bahut chhote tukde karoge to context chala jata hai. Sahi size beech me hota hai.",
      "## Chunking ke tareeke",
      "- **Fixed size:** har N characters/tokens par kaat do. Aasan, par sentence beech me kat sakta hai.",
      "- **Recursive:** pehle paragraph se todo, phir sentence, phir words, jab tak size me na aaye. Sabse popular default.",
      "- **Structure-aware:** headings, markdown sections, code functions ya HTML tags ki seema par todo.",
      "- **Semantic:** consecutive sentences ke embeddings dekho, jahan topic badle wahan kaato.",
      "- **Sliding window with overlap:** chunks aapas me thoda overlap karein taaki seema par ki baat dono me aaye.",
      "## Size aur overlap ka thumb rule",
      "Shuruaat 200-500 tokens ke chunk aur 10-20 percent overlap se karo, phir apne eval set par badal kar dekho. Sawal chhote aur factual hain to chhote chunks, explanation wale sawal hain to bade.",
      "## Chhota chunker",
      c(`def chunk_words(text, size=200, overlap=40):
    words = text.split()
    step = size - overlap
    chunks = []
    for start in range(0, len(words), step):
        piece = words[start:start + size]
        if piece:
            chunks.append(" ".join(piece))
        if start + size >= len(words):
            break
    return chunks`),
      "## Dry run (overlap kaise kaam karta hai)",
      "Maan lo 10 words hain w1 se w10, size=4, overlap=1, to step = 4 - 1 = 3.",
      d(`
 start=0 : w1  w2  w3  w4            -> chunk 1
 start=3 :         w4  w5  w6  w7    -> chunk 2  (w4 repeat = overlap)
 start=6 :                 w7  w8  w9  w10  -> chunk 3
 start+size >= 10 hone par loop ruk jata hai
`),
      "Dekho w4 aur w7 do-do chunks me hain. Isliye agar koi baat w4 par shuru hoke w5 tak chali ho to kam se kam ek chunk me poori milegi.",
      "> Galti: sirf character count dekhna. Token count (jo model ke context se judta hai) aur sentence ki seema dono dhyan me rakho.",
      "> Interview: Chunk size ka tradeoff: bada chunk = zyada context par noisy embedding aur zyada token kharcha. Chhota chunk = precise match par context ki kami.",
    ] },
];
