const fs=require('fs');const f=__dirname+'/../src/data/aiml.json';const p=JSON.parse(fs.readFileSync(f,'utf8'));
const add=(ph,i,n,fl)=>{const t=p[ph].tasks[i];t.n.push(...n);t.f.push(...fl)};
add(1,0,[
 '## Key terms','- Scalar, vector, matrix, tensor. Norm (length), orthogonal (dot = 0), rank, identity.',
 '## ML mein kahan','- Embeddings = vectors; cosine similarity = search; weights = matrices; PCA = SVD.',
 '## Common galtiyan','- `*` (elementwise) aur `@` (matmul) mein confusion; shapes ka mismatch; broadcasting ka andha bharosa.',
 '> Interview: "Matrix multiply kab valid?" Pehle ka column count = dusre ka row count.',
],[
 '## Dot product aur cosine similarity','$ cos = a @ b / (np.linalg.norm(a) * np.linalg.norm(b))','- 1 = same direction, 0 = unrelated, -1 = opposite. Embedding search yehi hai.',
 '## Broadcasting','$ X - X.mean(axis=0)  # (m,n) - (n,) har row se mean ghatata hai','- Rule: shapes ko peeche se match karo; 1 wali dimension khichti hai.',
 '## Norms','$ np.linalg.norm(v)  # L2 length   np.abs(v).sum()  # L1','- L2 regularization = weights ka norm penalize karna.',
 '## Linear layer','$ y = X @ W + b   # neural network ki ek layer','- X: (batch, in), W: (in, out), y: (batch, out).',
 '## SVD se compression','$ U, S, Vt = np.linalg.svd(img); approx = U[:, :k] @ np.diag(S[:k]) @ Vt[:k]','- Top-k singular values rakho: kam data, zyada tar info. Low-rank idea LoRA mein bhi aata hai.',
]);
add(1,1,[
 '## Key terms','- Slope, partial derivative, gradient vector, learning rate, local/global minimum, convex.',
 '## Convex vs non-convex','- Linear regression ka loss convex (ek hi minimum). Neural nets non-convex par practice mein theek chalte hain.',
 '## Autograd','- PyTorch gradients khud nikalta hai: `loss.backward()`. Tum bas chain rule samjho.',
 '> Interview: "Vanishing gradient kya?" Bahut layers mein chhote gradients multiply hote hain aur ~0 ho jaate hain; ReLU, residual connections, normalization se solve.',
],[
 '## Derivative ka matlab','- f(x)=x^2 ka derivative 2x: x par curve kitni tez chadh rahi hai.','$ (f(x + h) - f(x - h)) / (2 * h)  # numerical derivative',
 '## Gradient','- Kai variables ka derivative vector: har weight ke liye ek number. Ulta chalo to loss ghatta hai.',
 '## Backprop chhote network par','$ z = w*x + b; a = max(0, z); loss = (a - y)**2','$ dloss_da = 2*(a-y); da_dz = float(z>0); dw = dloss_da*da_dz*x','- Peeche se ek-ek local derivative multiply: yehi backprop.',
 '## Learning rate ke asar','- Bahut bada: loss oscillate/blow up. Bahut chhota: slow. Adam aur schedules madad karte hain.',
 '## Mini-batch','- Poora data har step par bhaari hai: 32-256 samples ka batch lo, thoda noisy par tez.',
 '## Loss curve padhna','- Train loss girta, val loss badhta = overfit. Dono flat = lr/data/model dekho.',
]);
add(1,2,[
 '## Key terms','- Random variable, PMF/PDF, expectation, variance, independence, correlation vs causation.',
 '## Common distributions','- Bernoulli (0/1), Binomial, Normal (bell curve), Uniform, Poisson (counts).',
 '## Bias-variance','- Simple model: high bias (underfit). Complex: high variance (overfit). Beech ka sweet spot dhundna.',
 '> Interview: "Correlation = causation?" Nahi. Confounder ho sakta hai; causation ke liye experiment (A/B) chahiye.',
],[
 '## Bayes ka example','- Test 99% sahi, bimari 1% logon mein. Positive aaye to bimari ki sambhavna ~50% (base rate ka asar).','$ p = 0.99*0.01 / (0.99*0.01 + 0.01*0.99)',
 '## Normal distribution','$ np.random.normal(loc=0, scale=1, size=1000)','- 68% data 1 std ke andar, 95% 2 std ke andar. Outlier pakadne ka z-score: (x - mean) / std.',
 '## Correlation','$ df.corr(numeric_only=True)','- -1 se +1; sirf linear relation naapta hai.',
 '## MLE ka idea','- Wo parameters chuno jinke tahat dekha hua data sabse zyada sambhav ho. Cross-entropy loss yehi hai.',
]);
add(5,1,[
 '## Common tools','- MLflow, Weights & Biases, DVC, Evidently, Prometheus + Grafana.',
 '## Checklist','- Config, seed, data version, metric, model file, git commit: sab ek run ke saath saved.',
],[
 '## W&B jaisa log','$ wandb.init(project="churn", config=cfg); wandb.log({"val_f1": f1})',
 '## Data version (DVC)','$ dvc add data/train.csv; git add data/train.csv.dvc; git commit -m "data v1"',
 '## Model card','- Model kis data par bana, kahan fail hota hai, metrics, limitations: README mein likho.',
 '## Cost aur latency','- p50/p95 latency aur per-request cost track karo; chhota model ya batching se kam karo.',
]);
fs.writeFileSync(f,JSON.stringify(p,null,1));
console.log(p.flatMap(x=>x.tasks).map(t=>t.t.slice(0,18)+':'+(t.n.length+t.f.length)).join('  '));
