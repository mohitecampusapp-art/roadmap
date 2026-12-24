import { c, o, g } from './h.js';

// "Tensors / PyTorch" guide ko deep karne wala extra content
export default {
  more: {
    '1.': [
      '## Tensor kya hai aur kyun (NumPy se farak)',
      'Tensor = n-dimensional array. 0-D scalar, 1-D vector, 2-D matrix, 3-D+ (images `(C,H,W)`, batch `(B,C,H,W)`, text `(B,T,D)`). PyTorch tensor NumPy jaisa hai par: (1) **GPU** par chal sakta hai, (2) **autograd** (automatic gradient) support karta hai.',
      c(`import torch
x = torch.tensor([[1., 2.], [3., 4.]])
print(x.shape, x.dtype, x.device)         # torch.Size([2, 2]) torch.float32 cpu
torch.zeros(2, 3); torch.ones(2); torch.arange(5); torch.rand(2, 2); torch.randn(3)
torch.manual_seed(0)                       # reproducible
x.to("cuda") if torch.cuda.is_available() else x
x.numpy(); torch.from_numpy(arr)           # NumPy se memory share hoti hai (cpu)`),
      '- **dtype:** `float32` (default, training), `float16/bfloat16` (mixed precision: tez + kam memory), `int64` (class labels/indices: `CrossEntropyLoss` ko `long` targets chahiye), `bool`.',
      '- **Device mismatch** sabse common error: model GPU par, data CPU par (`Expected all tensors to be on the same device`). Dono ko `.to(device)`.',
      '- **Memory:** `numel * bytes`. 1000x1000 float32 = 4 MB. Training me activations + gradients + optimizer state (Adam = params ka ~3-4x) bhi lagte hain.',
    ],
    '2.': [
      '## Shape ki ladhai: view/reshape, broadcasting, matmul',
      c(`x = torch.arange(12)                 # (12,)
x.view(3, 4)                         # reshape (memory contiguous ho to; warna .reshape)
x.reshape(2, -1)                     # (2, 6)
y = x.view(3, 4)
y.T, y.permute(1, 0)                 # transpose / axes reorder
y.unsqueeze(0).shape                 # (1,3,4)   naya axis (batch dim)
y.unsqueeze(0).squeeze(0).shape      # (3,4)
torch.cat([y, y], dim=0)             # (6,4)   existing dim par jodo
torch.stack([y, y])                  # (2,3,4) naya dim`),
      '- **Broadcasting NumPy jaisa:** shapes peeche se compare, barabar ya 1.',
      c(`a = torch.randn(32, 10)          # batch of 32, 10 features
b = torch.randn(10)                # bias
(a + b).shape                      # (32,10)
a @ torch.randn(10, 5)             # matmul => (32,5)    (* element-wise hai)
torch.einsum("bi,ij->bj", a, torch.randn(10, 5))     # einsum: matmul ka general rup
a.mean(dim=0), a.sum(dim=1, keepdim=True)`),
      '- **Indexing:** `x[:, 0]`, `x[x > 0]`, `x.gather`, `torch.where(cond, a, b)`, `x.argmax(dim=1)`, `topk`. Slicing **view** deta hai (in-place badla to original badlega).',
      '- **In-place ops** (`x.add_(1)`, `x += 1`) autograd ke saath galat gradient/error de sakte hain; `_` suffix wale methods dhyan se.',
      c(`# Shape debugging habit
print(x.shape, x.dtype, x.device, x.requires_grad)
assert logits.shape == (batch, num_classes)`),
    ],
    '3.': [
      '## Autograd andar se: computation graph aur backward',
      'PyTorch har operation ka **graph** banata hai (jab `requires_grad=True`). `loss.backward()` chain rule se har parameter ka gradient `param.grad` me bhar deta hai.',
      c(`w = torch.tensor(2.0, requires_grad=True)
x = torch.tensor(3.0)
y = w * x + 1            # y = 7
loss = (y - 10) ** 2     # (7-10)^2 = 9
loss.backward()
print(w.grad)            # d loss/dw = 2*(y-10)*x = 2*(-3)*3 = -18`),
      o('tensor(-18.)'),
      c(`# Gradient descent haath se: w = w - lr * grad
with torch.no_grad():
    w -= 0.01 * w.grad     # no_grad: is update ko graph me mat jodo
w.grad.zero_()             # ZAROORI: gradients accumulate hote hain!`),
      '- **Gradient accumulate hota hai** (`+=`). Isliye har step se pehle `optimizer.zero_grad()`. (Ye feature gradient accumulation se bada effective batch banane me kaam aata hai.)',
      '- **`torch.no_grad()`** inference/eval me graph nahi banata (memory + speed). **`.detach()`** tensor ko graph se kaat deta hai. **`model.eval()`** dropout/batchnorm ka behaviour badalta hai (alag cheez, dono lagao: `model.eval()` + `no_grad`).',
      '- **Vanishing/exploding gradients:** gradient clipping (`torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)`), sahi init, normalization, residual connections.',
      '- Non-scalar par `backward()` ke liye gradient argument chahiye; loss hamesha scalar hota hai.',
    ],
    '4.': [
      '## nn.Module: apna model banana aur samajhna',
      c(`import torch.nn as nn

class MLP(nn.Module):
    def __init__(self, d_in, d_hidden, n_classes, p=0.2):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(d_in, d_hidden), nn.ReLU(), nn.Dropout(p),
            nn.Linear(d_hidden, d_hidden), nn.ReLU(),
            nn.Linear(d_hidden, n_classes),            # logits (softmax yahan nahi)
        )
    def forward(self, x):
        return self.net(x)

model = MLP(20, 64, 3)
print(sum(p.numel() for p in model.parameters()))     # params ki ginti
print(model)`),
      '- `nn.Linear(in, out)` = `x @ W.T + b`, W shape `(out, in)`. Parameters (`nn.Parameter`) khud register hote hain, `model.parameters()` me aate hain, `state_dict()` me save.',
      '- **Activations:** ReLU (default), GELU (transformers), Sigmoid (binary prob), Tanh, Softmax (multi-class prob; **loss ke andar hota hai**). **Normalization:** BatchNorm (CNN, batch par depend), LayerNorm (transformers, har sample par). **Dropout** train me neurons random band, eval me nahi.',
      '- **Init:** default theek; deep nets me Kaiming (ReLU) / Xavier. **Parameter count** ka andaza: Linear(d_in,d_out) = d_in*d_out + d_out.',
      '- Custom layer = `nn.Module`; `forward` me `self.` layers use karo. `nn.ModuleList` (list of layers; plain Python list me layers register nahi hote!).',
    ],
    '5.': [
      '## Loss, optimizer aur poora training loop',
      c(`import torch, torch.nn as nn
from torch.utils.data import TensorDataset, DataLoader

device = "cuda" if torch.cuda.is_available() else "cpu"
model = MLP(20, 64, 3).to(device)
loss_fn = nn.CrossEntropyLoss()                      # logits + class indices (long)
opt = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-2)
sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=20)

def run_epoch(loader, train=True):
    model.train(train)
    total, correct, loss_sum = 0, 0, 0.0
    with torch.set_grad_enabled(train):
        for xb, yb in loader:
            xb, yb = xb.to(device), yb.to(device)
            logits = model(xb)
            loss = loss_fn(logits, yb)
            if train:
                opt.zero_grad()
                loss.backward()
                torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
                opt.step()
            loss_sum += loss.item() * len(yb)
            correct += (logits.argmax(1) == yb).sum().item()
            total += len(yb)
    return loss_sum / total, correct / total

best = 1e9
for epoch in range(20):
    tr = run_epoch(train_loader, True)
    va = run_epoch(val_loader, False)
    sched.step()
    print(epoch, tr, va)
    if va[0] < best:
        best = va[0]; torch.save(model.state_dict(), "best.pt")     # best checkpoint`),
      '- **Losses:** regression `MSELoss`/`L1Loss`/`HuberLoss`; binary `BCEWithLogitsLoss` (sigmoid + BCE, stable); multi-class `CrossEntropyLoss` (logits chahiye, softmax khud andar). **Galti:** softmax laga ke CrossEntropy dena.',
      '- **Optimizers:** SGD (+momentum), **Adam/AdamW** (default choice, AdamW me weight decay sahi). **Learning rate sabse important hyperparameter:** bada = loss ud jata/NaN, chhota = dheema. Scheduler/warmup (transformers).',
      '- **Overfit pehchano:** train loss girta, val loss badhta. Fix: dropout, weight decay, data augmentation, early stopping, chhota model, zyada data.',
      '- **Sanity checks:** pehle ek chhote batch par overfit karke dekho (loss ~0 hona chahiye); initial loss ~ `ln(num_classes)` (3 classes: 1.10); labels shuffle kar ke accuracy chance par aani chahiye.',
    ],
    '6.': [
      '## Dataset/DataLoader aur GPU ka sahi use',
      c(`from torch.utils.data import Dataset, DataLoader

class CsvDataset(Dataset):
    def __init__(self, X, y):
        self.X = torch.as_tensor(X, dtype=torch.float32)
        self.y = torch.as_tensor(y, dtype=torch.long)
    def __len__(self): return len(self.X)
    def __getitem__(self, i): return self.X[i], self.y[i]

train_loader = DataLoader(CsvDataset(Xtr, ytr), batch_size=64, shuffle=True,
                          num_workers=4, pin_memory=True, drop_last=True)
val_loader   = DataLoader(CsvDataset(Xva, yva), batch_size=256, shuffle=False)`),
      '- `__getitem__` me heavy kaam (image decode, augmentation) hota hai aur `num_workers` use karke parallel; `pin_memory=True` GPU transfer tez. Validation me `shuffle=False`.',
      '- **GPU tips:** data aur model dono `.to(device)`; batch size jitna memory me aaye; **mixed precision** (`torch.autocast` + GradScaler / bfloat16) 2x tak tez; `torch.compile(model)` (PyTorch 2); `CUDA out of memory` par batch chhota, gradient accumulation, `del` + `torch.cuda.empty_cache()`, gradient checkpointing.',
      c(`scaler = torch.cuda.amp.GradScaler()
with torch.autocast(device_type="cuda", dtype=torch.float16):
    loss = loss_fn(model(xb), yb)
scaler.scale(loss).backward()
scaler.step(opt); scaler.update()`),
      '- **Reproducibility:** `torch.manual_seed`, `DataLoader(generator=..., worker_init_fn=...)`, `torch.backends.cudnn.deterministic = True` (thoda dheema). Experiments ka config + seed + git commit save karo (W&B/MLflow).',
    ],
    '7.': [
      '## CNN, sequence models aur Transformer: andar ka idea',
      c(`class SmallCNN(nn.Module):
    def __init__(self, n_classes=10):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, 32, 3, padding=1), nn.BatchNorm2d(32), nn.ReLU(), nn.MaxPool2d(2),   # 32x32 -> 16x16
            nn.Conv2d(32, 64, 3, padding=1), nn.BatchNorm2d(64), nn.ReLU(), nn.MaxPool2d(2),  # -> 8x8
        )
        self.head = nn.Sequential(nn.Flatten(), nn.Linear(64 * 8 * 8, 128), nn.ReLU(), nn.Linear(128, n_classes))
    def forward(self, x): return self.head(self.features(x))

x = torch.randn(4, 3, 32, 32)
print(SmallCNN()(x).shape)       # torch.Size([4, 10])`),
      '- **Conv layer:** chhota filter poori image par slide karke local patterns (edges -> shapes -> objects) seekhta hai; **weight sharing** se kam parameters. Output size: `(W - K + 2P)/S + 1` (32,3,pad 1,stride 1 => 32).',
      '- **Augmentation** (flip, crop, color jitter) overfit kam karta hai. **Pretrained** (ResNet, EfficientNet, ViT) se start karo, scratch se nahi.',
      '- **RNN/LSTM:** sequence step-by-step (hidden state); lambe sequences me vanishing gradient, parallel nahi. Ab zyadatar **Transformer**.',
      c(`# Self-attention ka core (ek head)
def attention(Q, K, V, mask=None):
    d = Q.size(-1)
    scores = Q @ K.transpose(-2, -1) / d ** 0.5       # (B,T,T): har token doosre se kitna milta
    if mask is not None: scores = scores.masked_fill(mask == 0, float("-inf"))
    return torch.softmax(scores, dim=-1) @ V            # weighted average of values`),
      '- **Transformer block:** (LayerNorm -> multi-head self-attention -> residual) + (LayerNorm -> MLP -> residual). Positional encoding se order. **Causal mask** GPT me future tokens chhupata hai. Attention cost `O(T^2)`: lambe context mehnge (FlashAttention).',
      '- Encoder (BERT: understanding) vs decoder (GPT: generation) vs encoder-decoder (T5: translation).',
    ],
    '8.': [
      '## Transfer learning, save/load aur debugging',
      c(`import torchvision
m = torchvision.models.resnet18(weights="IMAGENET1K_V1")
for p in m.parameters(): p.requires_grad = False          # backbone freeze
m.fc = nn.Linear(m.fc.in_features, 5)                      # naya head (5 classes)
opt = torch.optim.AdamW(m.fc.parameters(), lr=1e-3)        # sirf head train
# Phase 2 (fine-tune): kuch last layers unfreeze, chhota lr (1e-5..1e-4)`),
      '- **Freeze -> train head -> unfreeze + chhota lr** fine-tune. Kam data me pretrained model bahut bada fayda. Input normalization pretrained model wali (ImageNet mean/std) rakho.',
      c(`torch.save(model.state_dict(), "m.pt")                 # sirf weights (recommended)
model = MLP(20, 64, 3); model.load_state_dict(torch.load("m.pt", map_location="cpu")); model.eval()
# Full checkpoint (resume ke liye)
torch.save({"model": model.state_dict(), "opt": opt.state_dict(), "epoch": e}, "ckpt.pt")
torch.onnx.export(model, torch.randn(1, 20), "m.onnx")     # deploy ke liye (ONNX/TorchScript)`),
      '## Debugging checklist (jab model seekh nahi raha)',
      '- Loss NaN: lr bada, log(0), division by 0, data me NaN -> lr kam, clip, `torch.isnan(x).any()`. Loss nahi gir raha: `zero_grad` bhula, lr galat, labels galat/shuffled, model.train() bhula, data normalize nahi.',
      '- Shapes/dtypes print karo; ek batch overfit karo; gradients check (`p.grad.abs().mean()`); chhota model + chhota data se shuru; learning curves dekho; val set me leakage.',
      '- `model.eval()` bhool jana (dropout chalu), `no_grad` bhool jana (memory), loss me `.item()` ke bajaye tensor jama karna (graph memory leak): `loss_sum += loss.item()`.',
    ],
    '9.': [
      '## Interview Q&A aur practice roadmap',
      '- **zero_grad kyun?** Gradients accumulate hote hain; har step ke liye fresh chahiye.',
      '- **model.eval() vs no_grad?** eval layers ka behaviour (dropout/BN), no_grad graph/memory band: dono alag, saath lagao.',
      '- **CrossEntropyLoss me softmax kyun nahi lagate?** Andar log-softmax + NLL hai (numerically stable).',
      '- **view vs reshape?** view contiguous chahta (no copy), reshape zaroorat par copy.',
      '- **Batch size ka asar?** Bada = stable gradient, tez per epoch, par generalization/memory; lr ke saath scale.',
      '- **Overfit kaise rokte?** Data/augmentation, dropout, weight decay, early stopping, chhota model.',
      '- **BatchNorm vs LayerNorm?** Batch ke upar vs feature ke upar (sequence/transformer me LayerNorm).',
      '- **Transformer RNN se kyun behtar?** Parallel training, long-range dependency attention se; cost O(T^2).',
      '- **Gradient checkpointing/mixed precision?** Memory/speed ke tareeke.',
      '## Practice roadmap',
      '- 1) MNIST MLP scratch loop. 2) CIFAR-10 CNN + augmentation. 3) Transfer learning (apna chhota dataset). 4) Char-level language model (LSTM -> transformer). 5) Hugging Face se text classification fine-tune. Har project me seed, curves, error analysis.',
    ],
  },
  add: [
    {
      title: '10. Scratch se: MNIST-jaisa classifier aur autograd ka manual check',
      def: 'Building a classifier from scratch in PyTorch means writing the dataset, model, loss, optimizer and loop yourself, verifying gradients against hand calculation, and using sanity checks such as overfitting one batch and checking the initial loss to catch bugs early.',
      lines: [
        '## 1. Autograd ko haath se verify karo',
        c(`import torch
x = torch.tensor([1.0, 2.0, 3.0])
w = torch.tensor([0.5, -1.0, 2.0], requires_grad=True)
b = torch.tensor(0.1, requires_grad=True)
y_true = torch.tensor(4.0)

y_pred = (w * x).sum() + b          # 0.5 - 2 + 6 + 0.1 = 4.6
loss = (y_pred - y_true) ** 2        # 0.36
loss.backward()
print(y_pred.item(), loss.item())
print(w.grad, b.grad)
# Haath se: dL/dy = 2*(4.6-4) = 1.2 ;  dL/dw = 1.2 * x = [1.2, 2.4, 3.6] ;  dL/db = 1.2`),
        '## 2. Poora classifier (synthetic data par, 3 classes)',
        c(`import torch, torch.nn as nn
torch.manual_seed(0)

# 3 gaussian blobs
N = 300
centers = torch.tensor([[0., 0.], [3., 3.], [-3., 3.]])
X = torch.cat([torch.randn(N, 2) + c for c in centers])
y = torch.cat([torch.full((N,), i) for i in range(3)])
perm = torch.randperm(len(X)); X, y = X[perm], y[perm]
Xtr, ytr, Xva, yva = X[:720], y[:720], X[720:], y[720:]

model = nn.Sequential(nn.Linear(2, 16), nn.ReLU(), nn.Linear(16, 3))
loss_fn = nn.CrossEntropyLoss()
opt = torch.optim.Adam(model.parameters(), lr=1e-2)

with torch.no_grad():
    print("initial loss", loss_fn(model(Xtr), ytr).item(), "expected ~", torch.log(torch.tensor(3.)).item())   # ln 3 = 1.0986

for epoch in range(100):
    perm = torch.randperm(len(Xtr))
    for i in range(0, len(Xtr), 64):
        idx = perm[i:i + 64]
        loss = loss_fn(model(Xtr[idx]), ytr[idx])
        opt.zero_grad(); loss.backward(); opt.step()
    if epoch % 20 == 0:
        with torch.no_grad():
            acc = (model(Xva).argmax(1) == yva).float().mean().item()
        print(epoch, round(loss.item(), 3), "val acc", round(acc, 3))`),
        '- **Kya dekhna hai:** initial loss ~1.10 (ln 3), loss gir ke ~0.1 ke aas-paas, val accuracy ~0.97-0.99 (blobs thode overlap karte hain). Agar initial loss bahut alag ho to bug (softmax double, labels float, etc.).',
        '## 3. Ek batch par overfit test (bug pakadne ki trick)',
        c(`xb, yb = Xtr[:16], ytr[:16]
for _ in range(300):
    loss = loss_fn(model(xb), yb)
    opt.zero_grad(); loss.backward(); opt.step()
print(loss.item())            # ~0.00x hona chahiye; nahi to model/loss/labels me bug`),
        '## 4. Decision boundary dekho (intuition)',
        c(`import matplotlib.pyplot as plt
gx, gy = torch.meshgrid(torch.linspace(-6, 6, 200), torch.linspace(-4, 7, 200), indexing="ij")
grid = torch.stack([gx.ravel(), gy.ravel()], 1)
with torch.no_grad(): pred = model(grid).argmax(1).reshape(gx.shape)
plt.contourf(gx, gy, pred, alpha=0.3); plt.scatter(Xva[:, 0], Xva[:, 1], c=yva, s=10); plt.show()`),
        '## Aage',
        '- Is code ko `nn.Module` class + `Dataset/DataLoader` me badlo, early stopping jodo, MNIST/CIFAR par chalao, phir GPU + mixed precision. Har badlaav ke baad curves compare karo.',
        '> Pehle simple + chhota, phir complex. 90% deep learning bugs data/labels/shape ke hote hain, model ke nahi.',
      ],
    },
  ],
};
