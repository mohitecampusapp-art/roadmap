# 02. LLM Core: LLM ko developer ke nazariye se samjho

Is file me: LLM kya hai, andar kaise kaam karta hai (itna jitna developer ko chahiye), kaise banta hai, kaise use karte hain: prompting, structured output, tool calling, MCP, streaming, reliability.

---

## 1. LLM kya hai

**LLM (Large Language Model)** ek bada neural network (Transformer) hai jo bahut saare text par train hua hai aur **agla token predict karta hai**. Isi ek kaam se wo likhna, summarize, translate, code, reasoning jaisi cheezein karta hai.

```
Input text -> tokens -> model -> agle token ki probabilities -> ek token chuno -> repeat
```

Model **text ke patterns** par bana hai, kisi database se facts nahi dhundhta. Isliye:
- Fluent likhta hai (achha).
- Galat baat bhi confidently bol sakta hai: **hallucination** (bura).
- Training cutoff ke baad ka ya private data nahi jaanta (isliye RAG/tools).

## 2. Tokens

- **Token** = shabd ka tukda. "unbelievable" -> "un", "believ", "able" jaisa. Hindi/Hinglish me zyada tokens lagte hain.
- API ka **cost, speed aur limits tokens me** naapi jaati hain.
- Thumb rule (English): ~4 characters = 1 token; ~0.75 words = 1 token. Sahi count ke liye provider ka tokenizer/usage field.
- **Tokenizer** alag models ke alag hote hain; ek ka count doosre me nahi chalta.

```python
# andaza
approx_tokens = len(text) // 4
```

## 3. Context window

- Ek request me model kitne tokens **dekh** sakta hai: **input + output dono**.
- Isme aata hai: system prompt, chat history, retrieved documents, tool results, aur model ka jawab.
- Bhar jaye to: error, ya purana hissa cut.
- **"Lost in the middle":** bahut lambe context me beech ki baatein model chhod sakta hai. Zyada context = zyada achha nahi hota.

## 4. Embeddings

- **Embedding** = text (ya image/audio) ka **vector** (numbers ki list, jaise 768-3072 dimensions) jahan **milte-julte matlab wale paas** hote hain.
- Use: semantic search, RAG, clustering, deduplication, recommendations, classification.
- **Similarity:** cosine similarity ya dot product (normalized vectors par same).
- Query aur documents ke liye **same embedding model** use karo.
- Embedding models LLM se alag chhote models hote hain (sasta, tez).

## 5. Attention aur Transformer (developer-level)

- Transformer har token ke liye dekhta hai ki **baaki tokens me se kis par kitna dhyan** dena hai: **self-attention**.
- Yeh parallel ho sakta hai, isliye bade data par train hona possible hua.
- **Layers** ka stack: attention + feed-forward + normalization.
- Developer ke liye matlab: context jitna bada, attention ka cost utna zyada; isliye lambe context me latency aur cost badhte hain.

```
token embeddings -> [attention + MLP] x N layers -> next-token probabilities
```

## 6. LLM kaise banta hai (training stages)

| Stage | Kya hota hai | Output |
|---|---|---|
| **1. Pretraining** | Internet-scale text par agla token predict karna | Base model (text complete karta hai) |
| **2. Supervised fine-tuning (SFT)** | Instruction-jawab ke examples se sikhana | Instruction-following model |
| **3. Preference tuning (RLHF / DPO jaise)** | Insaano ki pasand (kaunsa jawab behtar) se sudharna | Helpful, safer assistant |
| **4. Safety/policy tuning** | Harmful requests par behaviour | Aligned model |
| **5. (Optional) Reasoning training** | Soch-vichar wale steps ke liye RL | "Thinking" models |

Developer ke liye ahem: **base vs instruct/chat models**, aur **reasoning (thinking) models** jo jawab se pehle andar soch-vichar karte hain (zyada accurate, par dheema/mehnga).

## 7. Sampling parameters (output kaise chuna jaata hai)

| Parameter | Kya karta hai | Kab |
|---|---|---|
| **temperature** | Probability distribution ko tez (low) ya flat (high) karta hai | Extraction/classification: 0 ke paas. Creative: zyada |
| **top_p** (nucleus) | Sirf top-probability tokens me se chunta hai | Temperature ke saath alternate control |
| **max_tokens** | Output ki limit | Cost control, runaway rokna |
| **stop sequences** | In strings par rukna | Structured format |
| **seed** (agar available) | Reproducibility ki koshish | Debug (guarantee nahi) |

Temperature 0 par bhi **bilkul same output ki guarantee nahi**.

## 8. Models ka landscape (concept-level)

- **Closed/hosted (API):** provider ke servers par chalta hai; tum tokens ke hisaab se paise dete ho. Aasan, strong, par data provider ko jaata hai (policy dekho).
- **Open-weights:** weights download karke khud host kar sakte ho (privacy, customization, kam variable cost ki jagah GPU cost).
- **Size aur speed:** bade models behtar reasoning, par mehnge/dheeme; chhote models sasta/tez (classification, extraction, routing).
- **Chunav ka tareeka:** task ke 30-50 examples par 2-3 models ko eval karo (quality, latency, cost), phir chuno. Naam se mat chuno.
- **Model routing:** simple kaam chhote model se, mushkil bade se.
- **Multimodal:** text ke saath image/audio samajhne wale models.

---

## 9. Prompting (model se kaam lene ki kala)

### 9.1 Prompt ke hisse
```
System prompt   -> model ka role, niyam, format (aksar fixed)
User message    -> asli task/sawal
(Assistant msg) -> pichhle jawab (history)
Context/Docs    -> RAG se mile chunks
Examples        -> few-shot
```

### 9.2 Achhe prompt ke gun
- **Specific:** "summarize" ki jagah "5 bullet me, har bullet 15 words se kam".
- **Role + task + constraints + format.**
- **Examples (few-shot):** 2-5 input/output examples format sikhate hain.
- **Delimiters:** user ka data tags me (`<document>...</document>`), taaki instructions aur data alag dikhein.
- **Reasoning ke liye jagah:** mushkil sawal me "step by step socho" ya model ko soch ka budget.
- **Negative instructions** kam, positive zyada ("sirf JSON do" > "extra text mat likho").
- **Ek prompt = ek kaam.** Bahut bada multi-task prompt toot jata hai; chhote steps me todo (prompt chaining).

### 9.3 Common patterns
| Pattern | Matlab |
|---|---|
| **Zero-shot** | Bina example ke seedha task |
| **Few-shot** | Examples ke saath |
| **Chain-of-thought** | Pehle reasoning, phir answer |
| **Self-consistency** | Kai baar sample karke majority |
| **Self-check/critique** | Jawab ko khud verify/sudharwana |
| **ReAct** | Reason + Act (tool) ka loop |
| **Prompt chaining** | Output 1 -> input 2 |
| **Routing** | Pehle classify, phir sahi prompt/model |
| **Map-reduce** | Bade doc ko hisson me summarise, phir combine |

### 9.4 Prompt ko code ki tarah treat karo
- File me rakho, **version** karo (`triage_v3.txt`), git me.
- Har change ke baad **eval** chalao; score na badhe to reject.
- Prompt me secrets nahi.

---

## 10. Structured output

LLM ke jawab ko baaki code use kare, iske liye format pakka hona chahiye.

**Tareeke (reliability ke order me, badhti hui):**
1. Prompt me "sirf JSON do".
2. JSON schema do + **Pydantic se validate**, fail par ek retry.
3. **Tool/function schema** ya provider ka **schema-constrained / JSON mode** output (agar available).

```python
from pydantic import BaseModel, ValidationError
import json

class Triage(BaseModel):
    category: str
    priority: int
    summary: str

def parse(text: str) -> Triage | None:
    try:
        return Triage(**json.loads(text))
    except (ValidationError, json.JSONDecodeError):
        return None          # retry ya fallback
```

Rule: **model ke output par kabhi andha bharosa nahi**; hamesha validate.

---

## 11. Tool calling (function calling)

Model ko duniya se jodne ka tareeka.

**Flow**
```
1. Tum model ko tools ki list do (naam + description + JSON schema).
2. Model jawab me "tool_use" deta hai: kaunsa tool + arguments.
3. TUMHARA code tool chalata hai (model khud nahi chalata).
4. Result "tool_result" me model ko wapas bhejte ho.
5. Model final jawab (ya agla tool call) deta hai.
```

```python
tools = [{
  "name": "get_order",
  "description": "Order id se order ka status deta hai.",
  "input_schema": {"type": "object",
                   "properties": {"order_id": {"type": "string"}},
                   "required": ["order_id"]},
}]
# loop: r = client.messages.create(..., tools=tools, messages=msgs)
# if r.stop_reason == "tool_use": run tool, append tool_result, call again
```

**Design rules**
- Tools chhote, ek kaam wale; description me **kab use karna hai** saaf likho.
- 5-8 achhe tools > 20 dhundhle.
- Arguments **validate** karo; timeouts lagao.
- **Read-only** tools safe; write/delete/payment par **human approval**.
- Tool output bada ho to trim karo (context bachao).
- Tool error ko model ko batao (`is_error`), wo dusra raasta soch sakta hai.
- **Max steps** limit zaroor.

### Parallel tool calls
Kuch models ek saath kai tool calls maangte hain; tumhe sab chalakar sab results wapas dene hote hain.

---

## 12. MCP (Model Context Protocol) ka idea

- **MCP** ek **open standard** hai jisse AI apps ko **tools, data sources aur prompts** ek standard tareeke se mil sakte hain (har tool ke liye alag integration likhne ki jagah).
- Do taraf: **MCP server** (tool/data expose karta hai: files, DB, GitHub, Slack...) aur **MCP client/host** (AI app jo unhe use karta hai).
- Faayda: ek baar server likho, kai AI apps me chale; ecosystem ke tayyar servers use karo.
- Dhyan: **trust aur permissions.** Third-party server ko kitna access doge, uske tools kya karte hain, prompt injection (data ke andar chhupe instructions) ka khatra. Least privilege lagao.

---

## 13. Streaming

- Poora jawab banne ka intezaar karne ki jagah tokens **turant bhejna** (Server-Sent Events/websocket). User ko pehla token jaldi dikhta hai (perceived latency kam).
- Server: streaming response; client: chunks ko append.
- Dhyan: beech me error ho to clean tareeke se handle karo; streaming ke saath **validation** mushkil (JSON poora aane ke baad hi check).

---

## 14. Reliability aur cost engineering (LLM calls ke liye)

| Problem | Upay |
|---|---|
| 429 rate limit | Exponential backoff + jitter, queue, concurrency limit |
| Timeout/5xx | Timeout lagao, retry (sirf safe/idempotent), fallback model |
| Galat/invalid JSON | Validate + retry + schema-constrained output |
| Lamba latency | Streaming, chhota model, chhota prompt, caching, parallel calls |
| Bada bill | `max_tokens`, chhota prompt, history trim, **prompt caching**, model routing, response cache, per-user budget |
| Non-determinism | Temperature 0, evals, regression tests |
| Model/API update | Model version pin, eval se nayi version test, fallback |

**Prompt caching:** jo bada hissa (system + docs) har request me same hai use provider-side cache karwao; sasta aur tez. Badalne wala hissa end me rakho.

```python
import time, random
def with_retry(fn, tries=5):
    for i in range(tries):
        try:
            return fn()
        except Exception:                      # asli code me sirf 429/5xx pakdo
            if i == tries - 1: raise
            time.sleep(2 ** i + random.random())
```

---

## 15. Hallucination: kaaran aur upay

**Kaaran:** model next-token predict karta hai, fact-check nahi; training data me gap; ambiguous sawal; context me jawab nahi.

**Upay (layers me)**
1. **Grounding:** RAG se sahi source do, "sirf context se jawab do".
2. **Citations** maango aur verify karo.
3. **"Pata nahi" ki permission.**
4. **Tools** (calculator, DB, search) se facts lao.
5. **Validation/self-check:** claims ko context se milao.
6. **Evals + feedback loop.**
7. **UI me uncertainty/sources dikhao.**

---

## 16. Self-check (is file ke baad)
- [ ] Token, context window, temperature samjha sakta hoon.
- [ ] Embedding aur cosine similarity ka kaam bata sakta hoon.
- [ ] Pretraining, SFT, preference tuning ka farak bata sakta hoon.
- [ ] Structured output + Pydantic validate + retry likha.
- [ ] Tool calling ka poora loop khud likha (bina framework).
- [ ] Retry/backoff, streaming aur usage logging lagayi.
- [ ] MCP kya hai aur uske security risks bata sakta hoon.
