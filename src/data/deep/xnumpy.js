import { c, o, g } from './h.js';

// "NumPy" guide ko deep karne wala extra content
export default {
  more: {
    '1.': [
      '## NumPy kyun tez hai: memory layout aur vectorization',
      'Python list me har element ek alag object ka pointer hota hai (type info + refcount). NumPy `ndarray` ek **contiguous memory block** hai jisme same type (dtype) ke raw numbers hote hain, aur loop C me chalta hai. Isliye 10-100x tez.',
      c(`import numpy as np
a = np.arange(1_000_000)
%timeit a * 2                       # ~1 ms  (vectorized, C loop)
%timeit [x * 2 for x in range(1_000_000)]   # ~60 ms (Python loop)`),
      '- **dtype:** `int64`, `float64` (default), `float32` (ML me half memory), `bool`, `uint8` (images). Array ka size `a.nbytes`. dtype galat ho to overflow: `np.array([200], dtype=np.uint8) + 100` = `44` (wrap around).',
      c(`a = np.array([[1, 2, 3], [4, 5, 6]])
print(a.shape, a.ndim, a.size, a.dtype)         # (2, 3) 2 6 int64
print(np.zeros((2, 3)), np.ones(3), np.full((2, 2), 7))
print(np.arange(0, 10, 2), np.linspace(0, 1, 5))   # [0 2 4 6 8] [0. 0.25 0.5 0.75 1.]
print(np.eye(3), a.astype(np.float32).dtype)`),
      '- **view vs copy:** slicing aksar **view** deta hai (same memory, badla to original bhi badlega). Alag copy ke liye `.copy()`.',
      c(`b = a[0]            # view
b[0] = 99
print(a[0, 0])      # 99   (original badal gaya!)
c2 = a[0].copy(); c2[0] = 0   # a par asar nahi`),
      '- Array banane ka sabse tez tareeka `np.empty` (initialize nahi karta), `np.zeros` safe default. Python list se banana (`np.array(list)`) copy karta hai.',
    ],
    '2.': [
      '## Indexing ke 4 tareeke aur boolean masking',
      c(`a = np.array([[10, 20, 30],
              [40, 50, 60],
              [70, 80, 90]])
a[1, 2]          # 60          (row 1, col 2)
a[:, 1]          # [20 50 80]  (poora column)
a[0:2, 1:]       # [[20 30], [50 60]]
a[::-1]          # rows ulte
a[[0, 2], [1, 2]]       # fancy: (0,1) aur (2,2) => [20 90]   (COPY milti hai)
a[a > 50]        # boolean mask => [60 70 80 90]
a[(a > 20) & (a < 70)]  # & | ~ use karo (and/or/not nahi), har condition bracket me
np.where(a > 50, 1, 0)  # condition se values chuno
np.argmax(a), np.argmax(a, axis=0)    # flat index, har column ka max ki row`),
      '- **Boolean mask se update:** `a[a < 30] = 0`. Missing/outlier saaf karne ka sabse common tareeka.',
      '- **Fancy indexing (list/array se) hamesha copy** deta hai, basic slicing view. Ye interview me aata hai.',
      c(`x = np.array([5, 3, 9, 1])
idx = np.argsort(x)            # [3 1 0 2]  (sort order ke indices)
x[idx]                         # [1 3 5 9]
np.sort(x)[::-1]               # descending
np.unique([1, 2, 2, 3, 3, 3], return_counts=True)   # (array([1,2,3]), array([1,2,3]))`),
    ],
    '3.': [
      '## Reshape, axis, stacking: shape ki soch',
      c(`a = np.arange(12)
a.reshape(3, 4)             # 3 rows x 4 cols
a.reshape(2, -1)            # -1 = baaki khud nikaalo => (2, 6)
a.reshape(3, 4).T           # transpose => (4, 3)
a.reshape(3, 4).flatten()   # copy;  .ravel() view (jahan ho sake)
a[:, None].shape            # (12, 1)   np.newaxis se naya axis`),
      '- **axis kya hai:** `axis=0` = rows ke upar-neeche (column-wise result), `axis=1` = columns ke aar-paar (row-wise result). Aggregation us axis ko **khatam** kar deta hai.',
      c(`m = np.array([[1, 2, 3],
              [4, 5, 6]])
m.sum()          # 21
m.sum(axis=0)    # [5 7 9]     har column ka sum  (shape (3,))
m.sum(axis=1)    # [ 6 15]     har row ka sum     (shape (2,))
m.mean(axis=1, keepdims=True)   # shape (2,1): broadcasting me aasaani`),
      c(`np.concatenate([m, m], axis=0)    # (4, 3) neeche jodo
np.hstack([m, m])                  # (2, 6) side me
np.vstack([m, m])                  # (4, 3)
np.stack([m, m])                   # (2, 2, 3) NAYA axis
np.split(np.arange(6), 3)          # [array([0,1]), array([2,3]), array([4,5])]`),
      '- Galat shape ki error `cannot reshape array of size 12 into shape (5,3)`: total elements same hone chahiye. Debugging ka rule: har step ke baad `.shape` print karo.',
    ],
    '4.': [
      '## Broadcasting: poora rule aur examples',
      '**Rule:** shapes ko **peeche (right) se** compare karo. Har dimension me ya to barabar ho, ya koi ek 1 ho (wo stretch ho jata hai), ya ek array me wo dimension na ho. Warna `ValueError`.',
      c(`A = np.ones((3, 4))
A + np.array([1, 2, 3, 4])        # (3,4)+(4,)   => OK, har row me add
A + np.array([[1], [2], [3]])     # (3,4)+(3,1)  => OK, har column me add
A + np.array([1, 2, 3])           # (3,4)+(3,)   => ERROR (4 vs 3)`),
      g({ title: 'Broadcasting: (3,1) + (1,4)', n: [['a', '(3,1)|[[1],[2],[3]]', 20, 70, 'client', 130, 56], ['b', '(1,4)|[10,20,30,40]', 20, 150, 'client', 130, 56], ['r', 'result (3,4)|har pair ka sum', 260, 110, 'hl', 140, 56]], e: [['a', 'r', 'column 4 baar copy', {}], ['b', 'r', 'row 3 baar copy', {}]], note: 'Copy actually banti nahi, sirf stride trick se; isliye memory bachti hai.' }),
      c(`x = np.array([[1], [2], [3]])      # (3,1)
y = np.array([10, 20, 30, 40])      # (4,)
print(x + y)
# [[11 21 31 41]
#  [12 22 32 42]
#  [13 23 33 43]]`),
      '- **Normalization (real use):** `(X - X.mean(axis=0)) / X.std(axis=0)`: (n,d) - (d,) broadcasting se har feature standardize.',
      '- **Ufuncs:** `np.sqrt, np.exp, np.log, np.abs, np.clip(a, 0, 1), np.maximum(a, b)`, aur reductions `sum, mean, std, var, min, max, cumsum, prod`. NaN-safe: `np.nanmean`. Floating compare: `np.isclose(a, b)` (`==` nahi).',
      c(`a = np.array([1.0, np.nan, 3.0])
np.mean(a)         # nan
np.nanmean(a)      # 2.0
np.isnan(a).sum()  # 1`),
    ],
    '5.': [
      '## Random aur Linear algebra ka practical use',
      c(`rng = np.random.default_rng(42)       # naya recommended Generator (reproducible)
rng.random(3)                    # [0,1) uniform
rng.integers(0, 10, size=5)      # 0..9
rng.normal(loc=0, scale=1, size=1000)   # normal distribution
rng.choice([1, 2, 3, 4], size=2, replace=False)
rng.permutation(10)              # shuffle
# purana: np.random.seed(42); np.random.rand(3)  (global state, kam safe)`),
      '- **Seed** se result reproducible (experiments me zaroori). Alag components ke liye alag generators.',
      c(`A = np.array([[2, 1], [1, 3]])
b = np.array([1, 2])
A @ A               # matrix multiply (* element-wise hai!)
A.T                 # transpose
np.linalg.inv(A)    # inverse
np.linalg.det(A)    # 5.0 (approx 5.000000000000001)
x = np.linalg.solve(A, b)    # Ax = b hal: x = [0.2 0.6]  (inv se behtar/stable)
vals, vecs = np.linalg.eig(A)    # eigenvalues/vectors
np.linalg.norm(b)    # vector ki length (sqrt(5))
np.dot([1, 2, 3], [4, 5, 6])     # 32`),
      '- `np.dot` vs `@` vs `*`: `*` element-wise, `@` matrix product. Inverse nikalne ki jagah `solve` use karo. ML me: linear regression `w = np.linalg.lstsq(X, y)`, PCA = covariance ka eig, cosine similarity = `a@b / (norm(a)*norm(b))`.',
      c(`def cosine(a, b):
    return a @ b / (np.linalg.norm(a) * np.linalg.norm(b))
cosine(np.array([1, 0]), np.array([1, 1]))     # 0.7071...`),
    ],
    '6.': [
      '## File I/O, performance aur interview',
      c(`np.save("a.npy", arr);  arr = np.load("a.npy")          # binary, tez
np.savez_compressed("data.npz", X=X, y=y)                  # kai arrays ek file me
arr = np.loadtxt("d.csv", delimiter=",", skiprows=1)       # chhota text; bade ke liye pandas
np.genfromtxt("d.csv", delimiter=",", missing_values="")   # missing values handle`),
      '## Performance ke rules',
      '- Python loop ki jagah **vectorize** karo. Bar-bar `np.append` mat karo (har baar copy): list me jama karke ek baar `np.array`, ya size pehle se `np.empty`.',
      '- Intermediate temp arrays bachao: `np.add(a, b, out=a)` / in-place `a += b`. `float32` memory aadhi. Bade data par `np.memmap` (disk-backed).',
      c(`# Galat (slow)
out = np.empty(len(a))
for i in range(len(a)):
    out[i] = a[i] ** 2 + 1
# Sahi
out = a ** 2 + 1`),
      '## Interview Q&A',
      '- **List vs ndarray?** Homogeneous contiguous memory, vectorized C ops, kam memory vs heterogeneous pointers.',
      '- **view vs copy?** Slice view; fancy/boolean index copy. Check: `np.shares_memory(a, b)`, `b.base is a`.',
      '- **Broadcasting rule?** Peeche se compare, equal ya 1.',
      '- **`axis` ka matlab?** Jis axis par aggregate, wo hat jata hai.',
      '- **`==` ke saath floats?** `np.isclose`/`allclose`.',
      '- **Memory bachane ke tareeke?** dtype chhota, in-place ops, generators/chunking, memmap.',
    ],
  },
  add: [
    {
      title: '7. NumPy se ML ke core algorithms (scratch se)',
      def: 'Many machine learning algorithms reduce to vectorized NumPy: standardization uses broadcasting, linear regression solves the normal equation or gradient descent, k-means alternates distance computation and mean updates, and softmax needs the max-subtraction trick for numerical stability.',
      lines: [
        '## 1. Standardization aur train/test split',
        c(`import numpy as np
rng = np.random.default_rng(0)
X = rng.normal(5, 2, size=(100, 3))
mu, sd = X.mean(axis=0), X.std(axis=0)
Xs = (X - mu) / sd                    # broadcasting: (100,3) - (3,)
print(Xs.mean(axis=0).round(6), Xs.std(axis=0).round(6))   # ~0 aur 1

idx = rng.permutation(len(X)); cut = int(0.8 * len(X))
train, test = X[idx[:cut]], X[idx[cut:]]
# Dhyan: mu/sd sirf train se nikalo, test par wahi lagao (data leakage se bacho)`),
        '## 2. Linear regression: normal equation aur gradient descent',
        c(`# Data: y = 3x + 2 + noise
x = rng.uniform(0, 10, 200)
y = 3 * x + 2 + rng.normal(0, 1, 200)
X = np.c_[np.ones_like(x), x]                  # bias column

w = np.linalg.solve(X.T @ X, X.T @ y)          # normal equation: w = (X^T X)^-1 X^T y
print(w.round(2))                              # ~ [2.0 3.0]

w = np.zeros(2); lr = 0.01
for _ in range(5000):
    grad = (2 / len(y)) * X.T @ (X @ w - y)    # MSE ka gradient
    w -= lr * grad
print(w.round(2))                              # ~ [2.0 3.0]`),
        '## 3. Sigmoid, softmax (stable) aur logistic regression',
        c(`def sigmoid(z): return 1 / (1 + np.exp(-z))

def softmax(z):
    z = z - z.max(axis=-1, keepdims=True)      # max ghatao: exp overflow nahi hoga
    e = np.exp(z)
    return e / e.sum(axis=-1, keepdims=True)

print(softmax(np.array([1000., 1001., 1002.])))   # [0.09 0.245 0.665]  (bina trick ke nan)`),
        '## 4. K-means (vectorized)',
        c(`def kmeans(X, k, iters=20, seed=0):
    rng = np.random.default_rng(seed)
    C = X[rng.choice(len(X), k, replace=False)]            # random centers
    for _ in range(iters):
        d = ((X[:, None, :] - C[None, :, :]) ** 2).sum(axis=2)   # (n,k) distances via broadcasting
        labels = d.argmin(axis=1)
        C = np.array([X[labels == j].mean(axis=0) if (labels == j).any() else C[j] for j in range(k)])
    return labels, C`),
        '## 5. Pairwise distance aur cosine similarity (embeddings)',
        c(`A = rng.normal(size=(5, 8)); B = rng.normal(size=(7, 8))
An = A / np.linalg.norm(A, axis=1, keepdims=True)
Bn = B / np.linalg.norm(B, axis=1, keepdims=True)
sim = An @ Bn.T          # (5,7) cosine similarity, ek matrix multiply me
best = sim.argmax(axis=1)    # har A ke liye sabse milta B (semantic search ka core)`),
        '## 6. Image ke saath NumPy',
        '- Image = `(H, W, 3)` uint8 array. Grayscale: `img @ [0.299, 0.587, 0.114]`. Crop: `img[10:100, 20:200]`. Flip: `img[:, ::-1]`. Brightness: `np.clip(img.astype(int) + 40, 0, 255).astype(np.uint8)` (uint8 overflow se bachne ko pehle int me).',
        '> In 5 programs ko khud likho aur har step ka shape print karo. NumPy me 80% bugs shape ke hote hain.',
      ],
    },
  ],
};
