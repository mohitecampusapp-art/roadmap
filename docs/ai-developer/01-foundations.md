# 01. Foundations: AI se pehle jo aana chahiye

AI Developer banne ke liye sabse pehle **solid software engineering** chahiye. Ye file un buniyadi cheezon ki hai, phir ML aur deep learning ka itna hissa jo AI developer ko samajhna zaroori hai.

---

## Part A. Programming aur engineering base

### A1. Python (primary language)

AI ecosystem ki zyadatar libraries Python me hain. Kya aana chahiye:

**Data structures**
- `list` (ordered, mutable), `tuple` (immutable), `dict` (key -> value, JSON ka seedha roop), `set` (unique).
- Complexity: list index O(1), `x in list` O(n); dict/set lookup average O(1).

**Control flow aur functions**
- `if/elif/else`, `for`, `while`, comprehensions, generators.
- Functions: arguments, default values, `*args`, `**kwargs`, type hints.

**OOP aur data modeling**
- Classes, `dataclass`, aur **Pydantic** (data ko validate karne ke liye; LLM ke JSON output ko check karne me bahut kaam aata hai).

**Errors aur logging**
- `try/except/finally`, custom exceptions, `logging` (print ki jagah).

**Files aur formats**
- JSON (`json.load/dump`), CSV, text, YAML. Context managers (`with open(...)`).

**Async programming**
- LLM/API calls network I/O hoti hain. `asyncio` se kai calls ek saath chal sakti hain:

```python
import asyncio

async def call(i):
    await asyncio.sleep(1)       # asli code me yahan API call
    return i

async def main():
    print(await asyncio.gather(call(1), call(2), call(3)))   # ~1 sec

asyncio.run(main())
```
Rule: **I/O wala kaam async se tez, CPU wala kaam nahi.**

**Packaging aur environments**
- `venv`/`uv`, `pip`, `requirements.txt` ya `pyproject.toml`. Har project ka alag environment.

### A2. HTTP, REST aur APIs

AI developer ka 80% kaam kisi API ko call karna ya apni API banana hai.

- **HTTP methods:** GET (padho), POST (banao), PUT/PATCH (badlo), DELETE.
- **Status codes:** 200 OK, 201 Created, 400 bad request, 401 unauthenticated, 403 forbidden, 404 not found, 422 validation fail, **429 rate limit**, 500/502/503 server error.
- **Headers:** `Authorization`, `Content-Type`.
- **Body:** JSON.
- **Idempotency:** same request baar-baar bhejne par asar ek hi ho (retry safe).
- **Timeouts aur retries:** hamesha timeout lagao; 429/5xx par exponential backoff.

```python
import requests
r = requests.post("https://api.example.com/v1/items",
                  json={"name": "a"}, headers={"Authorization": "Bearer KEY"}, timeout=10)
r.raise_for_status()
print(r.json())
```

### A3. Backend framework (FastAPI)

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI()

class Ask(BaseModel):
    question: str = Field(min_length=3, max_length=2000)

@app.post("/ask")
def ask(body: Ask):
    if "bad" in body.question:
        raise HTTPException(400, "invalid")
    return {"answer": "..."}
```
Samajhne layak: route, Pydantic body validation (422 auto), dependency injection (`Depends`), middleware, CORS, background tasks, streaming response, auto docs (`/docs`).

### A4. Git aur collaboration
`add/commit/branch/merge/rebase`, PR review, `.gitignore`, conflict resolve, `git revert` vs `reset`, `git bisect`. **Secrets kabhi commit nahi.**

### A5. Databases aur SQL
- **Relational (Postgres/MySQL/SQLite):** tables, primary/foreign key, `JOIN`, `GROUP BY`, indexes, transactions (ACID).
- **NoSQL types:** document (MongoDB), key-value (Redis), column, graph. 
- **AI apps ke liye khaas:** Postgres + `pgvector` (vectors bhi isi me), Redis (cache, rate limit, queues), object storage (S3) documents ke liye.
- **Indexes:** query slow ho to `EXPLAIN` dekho.

```sql
SELECT user_id, SUM(tokens) AS total
FROM messages
WHERE created_at >= date_trunc('day', now())
GROUP BY user_id ORDER BY total DESC LIMIT 10;
```

### A6. Linux, shell aur networking basics
- Commands: `ls cd cat grep find tail -f chmod ps kill curl ssh`, pipes `|`, redirects `>`.
- Process vs thread, ports, DNS, TCP/IP, HTTP/HTTPS, TLS (certificates), load balancer, reverse proxy (nginx).
- Kyun: deploy aur debug (502 kyun aa raha, port band kyun hai) isi se hota hai.

### A7. Data structures aur algorithms (thoda, par zaroori)
AI Engineer interviews me DSA kam hota hai par zero nahi. Priority: **arrays, strings, hash maps, two pointers, sliding window, sorting/binary search, basic trees/graphs, heap (top-k)**. (Is app ka DSA course isi ke liye hai.)

### A8. Software engineering habits
- Tests (`pytest`), type checking (`mypy`/pyright), linters (`ruff`), formatting.
- Code review, readable naming, small functions.
- Config via environment variables; 12-factor app idea.
- Observability: logs, metrics, traces.

---

## Part B. Math jo sach me kaam aata hai (minimum)

Zyada math ki zaroorat tab hai jab tum models train/research karo. Application AI developer ke liye ye kaafi hai:

| Topic | Itna jaano | Kahan kaam aata hai |
|---|---|---|
| **Linear algebra** | Vector, matrix, dot product, matrix multiply, norm | Embeddings, similarity, neural nets |
| **Probability** | Probability, conditional, Bayes idea, distribution | Sampling (temperature), uncertainty, metrics |
| **Statistics** | Mean/median/std, sampling, confidence interval, A/B test, p-value idea | Evals, experiments |
| **Calculus** | Derivative = slope, gradient, chain rule ka idea | Training (backprop) samajhne ke liye |
| **Information theory (halka)** | Entropy, cross-entropy ka idea | Loss functions, perplexity |

**Cosine similarity** (sabse zyada kaam wali cheez):
```
cos(a, b) = (a . b) / (|a| * |b|)       # 1 = same disha, 0 = alag, -1 = ulta
```
```python
import numpy as np
cos = lambda a, b: float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))
print(cos(np.array([1, 2, 3]), np.array([2, 4, 6])))   # 1.0
```

---

## Part C. Machine Learning basics

### C1. ML kya hai
Rules haath se likhne ki jagah, **examples (data) se pattern seekhna**.

| Type | Data | Example |
|---|---|---|
| **Supervised** | Input + sahi label | Spam/not spam, price prediction |
| **Unsupervised** | Sirf input | Clustering, anomaly detection |
| **Self-supervised** | Data khud label banata hai | LLM pretraining (agla token predict) |
| **Reinforcement** | Reward se seekhna | Game agents, RLHF ka hissa |

### C2. Workflow
```
Problem define -> Data jama + saaf -> Train/validation/test split -> Features
 -> Model train -> Metrics se evaluate -> Tune -> Deploy -> Monitor
```

### C3. Zaroori concepts
- **Train/val/test split:** test set ko tuning me kabhi use mat karo (data leakage).
- **Overfitting:** train par achha, naye data par bura. **Underfitting:** dono par bura.
- **Bias-variance tradeoff:** simple model = high bias; complex model = high variance.
- **Regularization:** L1/L2, dropout, early stopping, zyada data.
- **Cross-validation:** data ko k hisson me baantkar test.
- **Feature engineering:** raw data se useful inputs banana; scaling, encoding.

### C4. Metrics (kab kya)
| Task | Metrics |
|---|---|
| Classification | Accuracy, **precision, recall, F1**, ROC-AUC, confusion matrix |
| Imbalanced data | Precision/recall/PR-AUC (accuracy dhokha deti hai) |
| Regression | MAE, RMSE, R2 |
| Ranking/retrieval | recall@k, precision@k, **MRR**, nDCG |
| Generation | Human eval, LLM-judge, BLEU/ROUGE (limited) |

**Precision** = jitne ko "haan" bola unme kitne sahi. **Recall** = jitne asli "haan" the unme se kitne pakde.

### C5. Common algorithms (ek line me)
- **Linear/Logistic regression:** simple, interpretable baseline.
- **Decision tree / Random Forest / Gradient Boosting (XGBoost, LightGBM):** tabular data ke king.
- **KNN, SVM:** chhote data par.
- **K-means, DBSCAN:** clustering. **PCA:** dimension kam karna.

### C6. Tools
`numpy`, `pandas`, `scikit-learn`, `matplotlib/seaborn`. Habit: pehle **baseline** (dummy/simple model) banao.

```python
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, stratify=y, random_state=0)
model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000)).fit(Xtr, ytr)
print(model.score(Xte, yte))
```

---

## Part D. Deep Learning basics

### D1. Neural network
- **Neuron:** `output = activation(w . x + b)`.
- **Layers:** input, hidden, output.
- **Activations:** ReLU, GELU, sigmoid, softmax (probabilities).
- **Loss:** model ki galti naapne wala function (cross-entropy classification me, MSE regression me).
- **Training:** forward pass -> loss -> **backpropagation** (gradient nikalna) -> optimizer step (weights update).
- **Optimizers:** SGD, Adam/AdamW. **Learning rate** sabse important hyperparameter.
- **Batches/epochs:** data ko chhote batch me, poora data ek baar = ek epoch.

### D2. Training loop (PyTorch)
```python
for xb, yb in loader:
    opt.zero_grad()
    loss = loss_fn(model(xb), yb)
    loss.backward()
    opt.step()
```

### D3. Architectures ka map
| Architecture | Kis liye | Note |
|---|---|---|
| **MLP** | Tabular, simple | Basic |
| **CNN** | Images | Local patterns (filters) |
| **RNN/LSTM/GRU** | Sequences (purana) | Transformers ne replace kiya |
| **Transformer** | Text, images, audio, sab | **LLMs ki buniyad**, attention par based |
| **Diffusion** | Image/video generation | Noise se image banana |
| **Autoencoder/VAE/GAN** | Compression, generation | Specialized |

### D4. Transfer learning
Naya model scratch se train karne ki jagah **pre-trained model ko apne task par thoda adjust** karna. Aaj ka poora AI ecosystem isi par hai.

### D5. Practical hardware
- CPU kaafi hai API-based apps ke liye. Training/fine-tuning/local inference ke liye **GPU**.
- Memory (VRAM) sabse badi limit: model ka size, batch size, context length.

---

## Is file ke baad kya aana chahiye (self-check)
- [ ] Python me JSON/API/async ka chhota app likh sakta hoon.
- [ ] FastAPI endpoint + Pydantic validation banaya.
- [ ] SQL join/group by likh sakta hoon.
- [ ] Cosine similarity haath se nikal sakta hoon.
- [ ] Precision/recall ka farak bata sakta hoon.
- [ ] Overfitting aur train/test split samjha sakta hoon.
- [ ] Neural network ka training loop (forward, loss, backward, step) bol sakta hoon.
