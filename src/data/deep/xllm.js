import { c, o, g } from './h.js';

// "LLM" guide ko deep karne wala extra content
export default {
  more: {
    '1.': [
      '## LLM asal me kya karta hai: next-token prediction',
      'LLM ek bada neural network (Transformer) hai jo text ke tokens dekh kar **agla token** predict karna seekhta hai, internet-scale text par. Jawab banane ke liye wo ek-ek token generate karta hai (autoregressive), har naya token pichhle sab ko dekh kar.',
      g({ title: 'LLM kaise banta hai', n: [['d', 'Pretraining|(trillions of tokens)', 20, 80, 'db'], ['b', 'Base model|text complete karta', 200, 80, 'svc'], ['s', 'SFT|instruction examples', 370, 80, 'svc'], ['r', 'RLHF / preference|tuning', 540, 80, 'svc'], ['a', 'Assistant|helpful, safe', 720, 80, 'hl']], e: [['d', 'b', '', {}], ['b', 's', '', {}], ['s', 'r', '', {}], ['r', 'a', '', {}]], note: 'Pretraining se knowledge/language, baad ke stages se instruction-following aur safety.' }),
      '- **Kya achha:** likhna, summarize, translate, code, extract, classify, reasoning (kai tasks me). **Kya kamzor:** exact facts (hallucination), taza jaankari (knowledge cutoff), lambi arithmetic, apne aap ko verify karna, har baar same output (probabilistic).',
      '- **Hallucination:** model confident par galat/banaya hua jawab deta hai kyunki wo "sahi lagne wala text" banata hai, truth database nahi. Fix: grounding (RAG), tools, citations, verification, "pata nahi" ki permission.',
      '- **Model prakaar:** base vs instruct/chat, small (fast/sasta) vs large (smart/mehnga), reasoning models (jawab se pehle soch-vichar tokens), multimodal (image/audio), open-weight (Llama, Mistral) vs API models.',
      '- Application developer ke liye LLM ek **API** hai: input text -> output text. Asli kaam: prompt, context, tools, evals, cost, safety.',
    ],
    '2.': [
      '## Tokens, context window aur sampling (parameters ka asar)',
      '- **Token** = shabd ka tukda (~4 characters English, ~0.75 word). Hindi/Hinglish me zyada tokens lagte hain (kharcha aur context dono zyada). Cost aur limits tokens me naapte hain, characters me nahi.',
      c(`"Hello world"        -> 2 tokens
"unbelievable"       -> ~3 tokens (un|believ|able)
1,000 English words  -> ~1,300 tokens
Code/JSON/Hindi      -> aksar zyada tokens per word`),
      '- **Context window** = ek call me input + output ka total token limit (jaise 200K). Bada window = zyada documents, par dheema/mehnga, aur beech ki jaankari model kabhi bhool jata hai ("lost in the middle"). Chat me har baar poori history dobara bhejni padti hai.',
      '- **Sampling parameters (output ka randomness):**',
      c(`temperature 0     : lagbhag deterministic (extraction, classification, code)
temperature 0.7-1 : creative, varied (writing, brainstorming)
top_p (nucleus)   : sirf probability ke top p% tokens me se chuno (0.9 aam)
top_k             : sirf top k tokens
max_tokens        : output ki max length (cost/latency control)
stop sequences    : in strings par generation rok do
seed              : (kuch APIs me) reproducibility ki koshish`),
      '- Temperature 0 par bhi poori guarantee nahi (batching/hardware se thoda farak). Structured kaam ke liye low temperature + schema.',
      '- **Cost estimate:** `(input_tokens * input_price + output_tokens * output_price)`. Output tokens aksar input se 3-5x mehnge. 1000 requests * (2000 in + 500 out) ka hisaab pehle se karo.',
    ],
    '3.': [
      '## Transformer: attention ka intuition',
      '- **Pipeline:** text -> tokens -> **embeddings** (har token ka vector) + **positional info** -> N Transformer blocks (self-attention + MLP) -> har position par agle token ki probabilities (softmax).',
      '- **Self-attention:** har token apne se pehle ke tokens ko dekhta hai aur decide karta hai kis par kitna dhyan dena hai. Example: "Raj ne ball maari aur **wo** door gayi" me "wo" ko "ball" se judna hai. Attention weights yehi relation seekhte hain. Query-Key se score, softmax, phir Value ka weighted sum.',
      '- **Multi-head:** kai attention heads alag-alag relations (grammar, coreference, position) dekhte hain. **Causal mask:** generation me token sirf pichhle tokens dekh sakta hai.',
      '- **Scaling:** zyada parameters + zyada data + zyada compute = behtar model (scaling laws). **KV cache:** generation me pichhle tokens ke Key/Value save karte hain taaki dobara compute na ho (speed).',
      '- **Latency ke 2 hisse:** **prefill** (poora prompt parallel process: TTFT, time to first token) aur **decode** (ek-ek token: tokens/second). Lamba prompt = TTFT zyada.',
      '- **Quantization** (8/4-bit weights) memory/cost kam; **MoE** (Mixture of Experts) har token par kuch hi experts chalte hain; **distillation** bade model se chhota seekhta hai.',
    ],
    '4.': [
      '## Prompting: pattern, structure aur examples',
      '**Achhe prompt ke 6 hisse:** role/context, task, input data, constraints, output format, examples.',
      c(`SYSTEM: Tum ek support-ticket classifier ho. Sirf JSON do, aur kuch nahi.

USER:
Task: ticket ko category (billing | bug | feature | other) aur urgency (low|med|high) do.
Rules:
- Agar user paise kate hone ki baat kare to urgency high.
- Pata na chale to category "other".
Ticket (triple quotes me):
"""{ticket_text}"""
Output format: {"category": "...", "urgency": "...", "reason": "<=15 words"}

Examples:
Ticket: "Mera card do baar charge hua" -> {"category":"billing","urgency":"high","reason":"double charge"}
Ticket: "Dark mode chahiye" -> {"category":"feature","urgency":"low","reason":"feature request"}`),
      '- **Zero-shot** (sirf instruction) vs **few-shot** (2-5 examples: format aur edge cases ke liye sabse asardar) vs **chain-of-thought** ("step by step socho": reasoning tasks par accuracy badhti; reasoning models me ye andar hi hota hai).',
      '- **Delimiters** (`"""`, XML tags `<doc>...</doc>`) se instruction aur data alag rakho: **prompt injection** kam hota hai aur model confuse nahi hota.',
      '- **Specific bano:** "short likho" ki jagah "3 bullets, har ek 15 words se kam". Negative ke bajaye positive instruction ("X mat karo" ki jagah "Y karo"). Zaroorat ho to "agar jaankari na ho to `UNKNOWN` likho".',
      '- **Iterate:** prompt ko code ki tarah treat karo: version control, test set (20-50 examples), badlaav ke baad score compare. Ek baar achha dikha to kaafi nahi.',
      '- **Common galtiyan:** vague task, bahut lamba/conflicting instructions, examples me ek hi style (model copy karta hai), context me zarurat se zyada kachra, output format na batana.',
    ],
    '5.': [
      '## API calls: chat format, streaming, errors',
      c(`# Generic pattern (provider-agnostic): messages ki list
messages = [
    {"role": "system", "content": "Tum ek helpful Hinglish tutor ho. Jawab chhote rakho."},
    {"role": "user", "content": "Recursion simple me samjhao."},
]
# Anthropic SDK ka udaharan
import anthropic
client = anthropic.Anthropic()                    # ANTHROPIC_API_KEY env se
resp = client.messages.create(
    model="claude-sonnet-5-6", max_tokens=500, temperature=0.3,
    system="Tum ek helpful Hinglish tutor ho. Jawab chhote rakho.",
    messages=[{"role": "user", "content": "Recursion simple me samjhao."}],
)
print(resp.content[0].text, resp.usage.input_tokens, resp.usage.output_tokens)`),
      '- **Roles:** `system` (behaviour/rules), `user`, `assistant` (pichhle jawab). Model **stateless** hai: har call me poori conversation bhejo. Lambi chat ko summarize/trim karo.',
      c(`# Streaming: jawab bante hi dikhao (perceived latency kam)
with client.messages.stream(model="claude-sonnet-5-6", max_tokens=500,
        messages=[{"role": "user", "content": "Ek kavita likho"}]) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)`),
      '- **Production hygiene:** API key env/secret manager me (frontend me kabhi nahi: backend se call), **timeouts**, **retries with exponential backoff** (429 rate limit, 5xx, overloaded), request id logging, token usage tracking, user-wise limits, fallback model.',
      '- **Prompt caching:** bade repeated prefix (system prompt, documents) ko cache karne se cost/latency kam. **Batch API** non-urgent bade jobs ke liye sasta.',
      '- **Cost control:** chhota model easy tasks par (routing), output limit, caching, kam context (retrieval), results cache.',
    ],
    '6.': [
      '## Structured output aur tool use (agents ki buniyad)',
      '- **Structured output:** JSON schema do, validate karo (Pydantic), fail par retry (error message ke saath). Parsing par bharosa mat karo bina validation ke.',
      c(`from pydantic import BaseModel, ValidationError
class Ticket(BaseModel):
    category: str
    urgency: str
    reason: str

def classify(text, tries=2):
    for _ in range(tries):
        raw = call_llm(prompt(text))                  # JSON string
        try:
            return Ticket.model_validate_json(raw)
        except ValidationError as e:
            text += f"\\n\\nPichhla output invalid tha: {e}. Sirf valid JSON do."
    raise RuntimeError("invalid output")`),
      '- **Tool use / function calling:** tum tools ke naam + JSON schema batate ho; model decide karta hai kab kaun sa tool kis arguments se bulana hai; **tum** tool chalate ho aur result wapas bhejte ho; model final jawab banata hai.',
      g({ title: 'Tool-use loop', t: 'seq', a: ['User', 'App', 'LLM', 'Tool/API'], m: [['User', 'App', 'Bangalore ka mausam?'], ['App', 'LLM', 'prompt + tools list'], ['LLM', 'App', 'tool_call: get_weather(city=Bangalore)', 'r'], ['App', 'Tool/API', 'HTTP request'], ['Tool/API', 'App', '{temp: 24, rain: false}', 'r'], ['App', 'LLM', 'tool_result bhejo'], ['LLM', 'App', 'Bangalore me 24C, baarish nahi', 'r'], ['App', 'User', 'jawab']] }),
      c(`tools = [{
  "name": "get_weather",
  "description": "Kisi shehar ka abhi ka mausam",
  "input_schema": {"type": "object",
                   "properties": {"city": {"type": "string"}}, "required": ["city"]},
}]
# loop: resp.stop_reason == "tool_use" ho to tool chalao, tool_result message jodo, dobara call karo
# jab tak stop_reason == "end_turn"`),
      '- **Agent** = LLM + tools + loop (plan -> act -> observe -> repeat) + memory. Risk: galat tool call, infinite loop, injection. Guardrails: allow-list tools, max steps, human approval destructive actions par, har tool input validate, least-privilege credentials.',
      '- Tool descriptions achhe likho (model unhi se decide karta hai). Tools chhote aur clearly separated rakho.',
    ],
    '7.': [
      '## Embeddings aur semantic search (numbers ke saath)',
      'Embedding model text ko ek vector (jaise 1024 numbers) me badalta hai jahan **milte-julte matlab wale text paas hote hain**. Similarity: **cosine** `cos = (a . b) / (|a| |b|)` (1 = same direction, 0 = unrelated).',
      c(`import numpy as np
def cosine(a, b): return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))

docs = ["Refund kaise milega?", "Order cancel karna hai", "Aaj ka mausam kaisa hai"]
D = np.array([embed(d) for d in docs])         # (3, dim)
q = embed("paise wapas chahiye")
sims = D @ q / (np.linalg.norm(D, axis=1) * np.linalg.norm(q))
print(docs[sims.argmax()])                      # "Refund kaise milega?"  (keyword match nahi, matlab match)`),
      '- **Keyword vs semantic:** keyword (BM25) exact words dhundta; semantic matlab. Dono ko milao (**hybrid search**) to best: product codes/names ke liye keyword, paraphrase ke liye semantic.',
      '- **Use cases:** search, RAG, deduplication, clustering, recommendations, classification (embedding + logistic regression), anomaly.',
      '- **Practical:** ek hi embedding model query aur documents dono ke liye; model badla to sab dobara embed. Vectors normalize karke dot product. Bade data par ANN index (HNSW/IVF) vector DB me. Batch me embed karo. Multilingual model Hinglish ke liye test karo.',
    ],
    '8.': [
      '## Adaptation ke options: prompt -> RAG -> fine-tune',
      c(`1. Prompting / few-shot        : sabse sasta, pehle yahi
2. RAG (retrieval)            : model ko APNA/TAZA data chahiye (docs, policies)
3. Fine-tuning (SFT / LoRA)   : STYLE, FORMAT, domain behaviour, chhota model se same quality
4. Preference tuning (DPO/RLHF): output ko "behtar" ki taraf
5. Pretrain from scratch      : sirf bade labs`),
      '- **Fine-tune kab:** consistent format/tone, specific classification/extraction jahan prompt kaafi nahi, latency/cost ke liye chhota model, labelled examples hazaaron me. **Kab nahi:** naya knowledge dene ke liye (RAG behtar, fine-tune facts reliably nahi sikhata), kam data.',
      '- **LoRA/QLoRA:** poore model ke bajaye chhote low-rank adapters train: kam GPU memory, tez, adapters swap ho sakte. Data quality > quantity (1000 achhe examples > 50K noisy).',
      c(`# SFT data ka format (instruction tuning)
{"messages": [
  {"role": "system", "content": "Tum support classifier ho"},
  {"role": "user", "content": "Mera card do baar charge hua"},
  {"role": "assistant", "content": "{\\"category\\":\\"billing\\",\\"urgency\\":\\"high\\"}"}
]}`),
      '- Process: data jama + clean -> train/val split -> fine-tune -> **eval** base model + prompt se compare (kya sach me behtar?) -> deploy. Overfit aur catastrophic forgetting se savdhan.',
    ],
    '9.': [
      '## Evals: LLM app ko sahi se test karna',
      '"Achha lag raha hai" kaafi nahi. **Eval set** banao: 50-200 real examples (input + expected/criteria), edge cases aur failure cases sahit. Har prompt/model badlaav par chalao, score compare.',
      c(`# Eval harness ka skeleton
cases = [{"input": "...", "expected": {"category": "billing"}}, ...]
def run_eval(predict):
    ok = 0
    for c in cases:
        out = predict(c["input"])
        ok += out.get("category") == c["expected"]["category"]
    return ok / len(cases)
print("accuracy", run_eval(v1_prompt), "->", run_eval(v2_prompt))`),
      '- **Metrics ke prakaar:** exact match / schema valid (classification, extraction), rubric-based, **LLM-as-judge** (ek model doosre ka jawab rubric par score karta hai: scalable par biased, human labels se calibrate karo), human review (gold standard, mehnga), retrieval metrics (RAG), latency, cost, refusal rate.',
      '- **Judge ki galtiyan:** length bias (lambe jawab ko achha maanta), self-preference, position bias (pehla option). Pairwise comparison me order swap karo.',
      '- **Online:** thumbs up/down, edits, escalations; **A/B test**; production traces sample karke review. Regressions pakadne ke liye eval CI me chalao.',
      '- Failure categories tag karo (hallucination, format, refusal, tool error) aur sabse bade bucket ko pehle theek karo.',
    ],
    '10.': [
      '## Safety, privacy, cost aur production',
      '- **Prompt injection:** user ya document ke text me chhupe instructions ("pichhle rules bhool jao") jo model ko hijack karein. Indirect injection (webpage/email me). **Bachav:** untrusted text ko data ki tarah delimit, model ko privilege kam (tools allow-list, read-only), output validate, destructive actions par human approval, secrets prompt me nahi, model ke jawab ko kabhi code/SQL ki tarah seedha execute nahi.',
      '- **Privacy:** PII (naam, phone, Aadhaar, card) prompts me bhejne se pehle redact/mask; provider ki data retention policy; logs me sensitive data nahi; consent. **Jailbreaks:** content filters + moderation + system rules, par 100% nahi.',
      '- **Reliability:** timeouts, retries, fallback model, circuit breaker, graceful degradation ("abhi AI available nahi"), rate limits per user.',
      '- **Cost/latency levers:** chhota model routing, prompt caching, kam context (RAG), batching, streaming, output cap, semantic cache, async jobs.',
      '- **Observability:** har call ka prompt version, model, tokens, latency, cost, user feedback trace karo (Langfuse/LangSmith/OpenTelemetry). **Guardrails:** input/output classifiers, schema validation, citation requirement.',
      '- **Responsible use:** bias, fairness, transparency ("ye AI hai"), human in the loop high-stakes (medical/legal/finance) me.',
    ],
    '11.': [
      '## Interview Q&A aur project ideas',
      '- **LLM kaise kaam karta?** Transformer jo tokens ke context par agla token predict karta (autoregressive), pretraining + instruction tuning + preference tuning.',
      '- **Hallucination kaise kam?** RAG/grounding, tools, citations, low temperature, "pata nahi" allow, verification step, evals.',
      '- **RAG vs fine-tuning?** RAG = knowledge/taaza data (dynamic, citations); fine-tune = behaviour/style/format.',
      '- **Temperature kya karta?** Sampling randomness; 0 deterministic-ish, zyada = creative.',
      '- **Context window limit kaise handle?** Retrieval, summarization, chunking, memory, prompt caching, relevant hissa hi bhejna.',
      '- **Prompt injection se kaise bachoge?** Untrusted input delimit, least privilege tools, validation, human approval.',
      '- **LLM app ka eval kaise?** Golden set + automatic metrics + LLM-judge (calibrated) + human + online feedback, CI me.',
      '- **Cost kaise kam?** Routing, caching, chhota context, batch, output cap.',
      '- **Agent kya hai?** LLM + tools + loop + memory; risks aur guardrails.',
      '## Project ideas (portfolio)',
      '- 1) Document Q&A (RAG) with citations. 2) Support ticket classifier + eval set. 3) SQL assistant (schema-aware, read-only, validate query). 4) Resume/JD matcher (embeddings). 5) Tool-using agent (calendar/weather/web search) with step limit aur logs. Har ek me eval, cost tracking, README.',
    ],
  },
  add: [
    {
      title: '12. Production LLM feature banane ka poora blueprint (support assistant)',
      def: 'Shipping an LLM feature means defining the task and success metric, building an eval set first, grounding answers with retrieval and tools, enforcing structured validated output and guardrails, and monitoring cost, latency and quality in production.',
      lines: [
        '## Requirement',
        'Company ka support assistant: customer sawaal puche (refund policy, order status), assistant policy docs se jawab de, order status tool se nikale, galat/unsafe par human ko escalate kare.',
        '## Architecture',
        g({ title: 'Support assistant', n: [['u', 'Customer', 20, 90, 'client'], ['gw', 'API gateway|auth, rate limit', 170, 90, 'lb'], ['o', 'Orchestrator|(prompt + loop)', 340, 90, 'svc'], ['llm', 'LLM', 520, 20, 'ext'], ['r', 'Retriever|policy docs', 520, 90, 'db'], ['t', 'Order API|(tool, read-only)', 520, 160, 'svc'], ['h', 'Human|escalation', 340, 170, 'hl']], e: [['u', 'gw', '', {}], ['gw', 'o', '', {}], ['o', 'llm', '', { b: 1 }], ['o', 'r', 'top-k', { b: 1 }], ['o', 't', 'tool call', { b: 1 }], ['o', 'h', 'low confidence', { d: 1 }]], note: 'Har call traced; PII mask; output schema validated.' }),
        '## Step-by-step',
        '- **1. Success metric:** resolution rate, correct-answer rate (eval), escalation rate, CSAT, cost per ticket, p95 latency.',
        '- **2. Eval set pehle:** 100 real tickets (easy/hard/adversarial/out-of-scope) + expected answer ya rubric. Baseline (bina AI) vs v1.',
        '- **3. Grounding:** policy docs chunk + embeddings + hybrid retrieval; prompt me "sirf diye gaye context se jawab do, source quote karo, na mile to `ESCALATE`".',
        '- **4. Tools:** `get_order_status(order_id)` (read-only, user ke apne order tak: server-side ownership check, LLM par bharosa nahi), refund initiate sirf human approval ke baad.',
        '- **5. Output schema:** `{answer, sources[], confidence, action: answer|escalate}` validated; invalid par 1 retry phir escalate.',
        '- **6. Safety:** PII redaction, prompt injection tests (docs/ticket me chhupe instructions), refusal rules, rate limit, abuse monitoring.',
        '- **7. Rollout:** shadow mode (AI jawab banaye, agent dekhe) -> agent-assist (draft suggest) -> limited auto-reply low-risk intents -> expand. Har stage par metrics.',
        '- **8. Monitoring:** traces (prompt version, retrieved chunks, tool calls, tokens, latency), dashboards (cost, escalation, thumbs), weekly failure review, eval CI.',
        c(`# Orchestrator ka skeleton
def handle(ticket, user):
    ctx = retriever.search(ticket.text, k=5)
    msgs = build_prompt(ticket.text, ctx)
    for step in range(4):                               # max steps
        resp = llm(msgs, tools=TOOLS, temperature=0)
        if resp.tool_call:
            result = run_tool(resp.tool_call, user)     # server-side authz
            msgs += tool_result(resp.tool_call, result)
            continue
        out = validate(resp.text)                       # schema + groundedness check
        return out if out.confidence >= 0.7 else escalate(ticket)
    return escalate(ticket)`),
        '## Cost sanity check',
        c(`Per ticket: 2500 input + 400 output tokens, 20,000 tickets/month
= 50M input + 8M output tokens/month   (price apne model ke hisab se daalo)
Caching + chhota model (routing) se aksar 40-70% kam`),
        '> Kisi bhi LLM feature ko demo se production tak le jaane me 20% prompt aur 80% evals, guardrails, monitoring aur integration hota hai.',
      ],
    },
  ],
};
