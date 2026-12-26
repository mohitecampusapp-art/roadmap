# 05. Fine-tuning, Multimodal aur Model Serving

---

# Part A. Fine-tuning

## 1. Faisla: kab fine-tune karna

**Seedhi order:** prompting -> few-shot -> structured output -> RAG -> tools -> **tab** fine-tuning.

| Problem | Pehla upay |
|---|---|
| Model ko facts nahi pata / purane | **RAG** |
| Output format galat | Prompt + structured output/schema |
| Tone/style consistent chahiye | Few-shot, phir fine-tune |
| Bahut specific narrow task (classification/extraction), chhota sasta model chahiye | **Fine-tune chhota model** |
| Prompt bahut lamba, cost/latency ka masla | Fine-tune (prompt chhota ho jata hai) |
| Specific domain ki bhasha/jargon/behaviour | Fine-tune |
| Naye facts sikhana | **RAG, fine-tune nahi** (facts bhoolta/gadhta hai) |

Fine-tuning se behaviour badalta hai, knowledge update ka acha tareeka nahi.

## 2. Tareeke (types)

| Method | Kya |
|---|---|
| **Full fine-tuning** | Saare weights train; bahut GPU memory |
| **PEFT (Parameter-Efficient)** | Kam parameters train |
| **LoRA** | Weights ke saath chhote low-rank adapter matrices train; base freeze |
| **QLoRA** | Base model quantized (4-bit) + LoRA: kam memory me bade model |
| **SFT (Supervised Fine-Tuning)** | Input -> sahi output ke examples |
| **Preference tuning (DPO/RLHF jaise)** | "A behtar B se" pairs se behaviour sudharna |
| **Distillation** | Bade model ke outputs se chhote model ko sikhana |
| **Continued pretraining** | Naye domain ke raw text par aur train |

## 3. LoRA ka idea
Weight matrix `W` ko seedha badalne ki jagah `W + (B x A)` jahan `A`, `B` chhote (rank `r`). Sirf `A`, `B` train hote hain => memory/cost bahut kam; adapters alag file me, base model share.

```python
from peft import LoraConfig, get_peft_model
cfg = LoraConfig(r=8, lora_alpha=16, lora_dropout=0.05,
                 target_modules=["q_proj", "v_proj"], task_type="CAUSAL_LM")
model = get_peft_model(base_model, cfg)
model.print_trainable_parameters()      # total ka bahut chhota hissa
```

## 4. Data (sabse important)
- **Quality > quantity.** 200-1000 saaf, alag-alag examples kai baar 10,000 kachre se behtar.
- Format (chat style): list of messages (user, assistant); consistent system prompt.
- Labels galat to model galat seekhta hai; duplicates aur leak hatao.
- **Train/validation/test split;** test ko bilkul alag.
- Synthetic data: bade model se banao, **human review** karo.
- PII aur licensing ka dhyan.

## 5. Process
```
1. Baseline: prompt-only ka eval score
2. Data collect + saaf + split
3. Train (chhote run se shuru; hyperparameters: lr, epochs, rank)
4. Eval: held-out set par base vs fine-tuned (accuracy, format-valid %, latency, cost)
5. Safety/regression check (purane kaam bigde to nahi)
6. Deploy (adapter merge ya alag load) + monitor
```

## 6. Dhyan dene wali baatein
- **Overfitting:** zyada epochs par model examples ratta lagata hai.
- **Catastrophic forgetting:** naye task me purani skills kharab.
- Hosted fine-tuning (provider API) aasan; self-hosted me GPU, libraries (PEFT, TRL, Unsloth, axolotl jaise), checkpoints, monitoring.
- Base model update hone par dobara fine-tune.
- Hamesha **baseline ke saath compare**.

---

# Part B. Multimodal AI

## 1. Types
| Modality | Kaam |
|---|---|
| **Vision (image -> text)** | Image samajhna, OCR, charts/screenshots padhna, document understanding |
| **Image generation** | Text -> image (diffusion models), editing, inpainting |
| **Speech-to-text (ASR)** | Audio -> transcript |
| **Text-to-speech (TTS)** | Text -> awaaz |
| **Audio/video understanding** | Meetings, calls, clips |
| **Embeddings (multimodal)** | Image aur text ko ek space me (image search) |

## 2. Common use cases
- **Document AI:** invoice/ID/form se fields nikalna (OCR + LLM).
- **Visual QA:** screenshot/chart ke baare me sawal.
- **Voice assistants:** ASR -> LLM -> TTS, low latency ke liye streaming.
- **Image search:** CLIP-style embeddings.
- **Content moderation:** images/text ka classification.
- **Accessibility:** alt text, captions.

## 3. Voice agent ka pipeline
```
Mic -> [ASR streaming] -> text -> [LLM (tools)] -> text -> [TTS streaming] -> Speaker
```
Challenges: **latency** (turn-taking), interruptions (barge-in), noise, accents, endpointing. Dhyan: consent aur recording privacy.

## 4. Developer tips
- Image size/resolution ka cost aur accuracy par asar; zyada bada resize karke bhejo.
- OCR + LLM combo aksar sasta aur behtar structured extraction deta hai.
- Vision output ko bhi validate (schema) karo.
- Privacy: faces/IDs/medical images ke rules.

---

# Part C. Model Serving aur Inference

## 1. API vs self-host

| | Hosted API | Self-host (open-weights) |
|---|---|---|
| Shuru karna | Bahut aasan | GPU + setup |
| Cost | Per token | GPU ghante (fixed) |
| Data privacy | Provider policy | Poora control |
| Customization | Limited/fine-tune API | Poori |
| Scale/ops | Provider sambhalta hai | Tumhari zimmedari |
| Kab | Zyadatar apps, prototyping | Privacy/regulation, bahut zyada volume, custom models |

## 2. Inference ka basic
- **Prefill:** poora prompt ek baar process (compute-heavy).
- **Decode:** token-by-token generation (memory-bandwidth-bound).
- **KV cache:** pichhle tokens ke attention data ko cache; context ke saath memory badhti hai.
- **Latency metrics:** **TTFT** (time to first token), **TPOT/inter-token latency**, end-to-end, **throughput** (tokens/sec).

## 3. Optimization techniques
| Technique | Faayda |
|---|---|
| **Quantization** (8-bit/4-bit weights) | Kam memory, tez; thoda quality loss |
| **Batching / continuous batching** | GPU ka behtar use, zyada throughput |
| **KV cache management (paged attention)** | Kam fragmentation, zyada concurrent users |
| **Speculative decoding** | Chhota model draft banata hai, bada verify karta hai: tez |
| **Prompt/prefix caching** | Same prefix dobara compute nahi |
| **Model parallelism (tensor/pipeline)** | Bade model ko kai GPUs par |
| **Distillation / chhota model** | Sasta/tez |
| **Streaming** | Perceived latency kam |

## 4. Serving stack ke types
- Inference servers/engines (open-source: vLLM jaise, TGI, llama.cpp/Ollama local ke liye), model gateways (routing, retries, rate limits), GPU clouds, serverless GPU.
- **Local development:** chhote quantized models laptop par (Ollama/llama.cpp) prototyping ke liye.

## 5. GPU sizing ka mota andaza
- Model memory ~ `parameters x bytes per weight` (16-bit = 2 bytes, 4-bit = 0.5 byte) + KV cache + overhead.
- Udaharan: 7B model 16-bit ~ 14 GB weights; 4-bit ~ 3.5-4 GB (+ cache).
- Real sizing benchmark se; yeh sirf andaza.

## 6. Gateway / routing layer
Ek layer jo: provider abstraction, retries/fallback, rate limits, caching, logging, cost tracking, A/B routing, safety filters deti hai. Faayda: provider badalna aasan, ek jagah observability.

## 7. Cost ka formula
```
API:     (input_tokens x in_price) + (output_tokens x out_price)   [per request]
Self:    GPU $/hour / (requests per hour) + ops cost
```
Compare karo: volume, latency need, privacy, team ki capability.

---

## Self-check
- [ ] RAG vs fine-tuning ka faisla table se samjha sakta hoon.
- [ ] LoRA kya hai aur kyun sasta hai bata sakta hoon.
- [ ] Fine-tune se pehle baseline aur held-out eval banata hoon.
- [ ] Voice agent ka pipeline aur latency challenges jaanta hoon.
- [ ] TTFT, throughput, KV cache, quantization ka matlab bata sakta hoon.
- [ ] API vs self-host ka tradeoff samjha sakta hoon.
