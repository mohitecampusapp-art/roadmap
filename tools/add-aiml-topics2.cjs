// node tools/add-aiml-topics2.cjs : baaki gaps (intro/ML types, data sources+formats, metrics A-Z, DL libraries, NN blocks+GRU+GAN) jodta hai.
const fs = require('fs');
const file = __dirname + '/../src/data/aiml.json';
const idxf = __dirname + '/../src/data/deep/index.js';
const p = JSON.parse(fs.readFileSync(file, 'utf8'));
if (p.flatMap((x) => x.tasks).some((t) => t.t.startsWith('ML kya hai'))) { console.log('already added'); process.exit(0); }

// purani guide mapping ko title ke saath yaad rakho
let s = fs.readFileSync(idxf, 'utf8');
const st = s.indexOf('export const topicGuides = {'); const en = s.indexOf('};', st) + 2;
const obj = new Function('return ' + s.slice(st + 'export const topicGuides = '.length, en - 1))();
const byTitle = {};
p.forEach((ph, i) => ph.tasks.forEach((t, j) => { if (obj[`aiml-${i}-${j}`]) byTitle[t.t] = obj[`aiml-${i}-${j}`]; }));

const intro = {
  t: 'ML kya hai: roles aur types of learning',
  d: 'ML Engineer vs AI Engineer, skills, supervised/unsupervised/semi/self-supervised/reinforcement.',
  k: ['ML = data se pattern seekhna', 'Label hai to supervised', 'LLM pretraining self-supervised hai'],
  c: 'model.fit(X, y)  # supervised: X features, y labels',
  q: ['ML Engineer vs AI Engineer?', 'ML Engineer models banata/train/deploy karta hai (data, training, MLOps). AI Engineer aksar pre-trained models (LLM APIs) ko apps mein jodta hai (prompting, RAG, agents).'],
  q2: ['Self-supervised learning kya hai?', 'Labels data se hi bante hain, insaan nahi lagata. Jaise sentence ka agla word chhupa kar predict karna. GPT aur BERT isi se pretrain hote hain.'],
  x: 'Pehle samjho kaun si problem kis type ki hai: sahi type chunna aadha kaam hai.',
  cp: ['Har ML type ka ek real example likha', 'ML vs AI vs DL ka farak samjhaya', 'Apna target role (ML/AI Engineer) chuna'],
  n: [
    '## ML Engineer', '- Definition: data se model banata, train, evaluate aur production mein deploy karta hai.',
    '- Skills: Python, maths, ML/DL, data pipelines, MLOps, cloud.',
    '## ML Engineer vs AI Engineer', '- ML Eng: model khud banata. AI Eng: foundation models ko product mein lagata (RAG, agents, evals).',
    '## AI vs ML vs DL', '- AI sabse bada (machine se smart kaam), ML uska hissa (data se seekhna), DL ML ka hissa (neural networks).',
    '## Types of ML', '- Supervised, Unsupervised, Semi-supervised, Self-supervised, Reinforcement.',
  ],
  f: [
    '## Supervised learning',
    '- Definition: labels ke saath seekhna (input -> sahi jawab). Classification (category) aur Regression (number).',
    '- Example: email spam hai ya nahi; ghar ka price.',
    '$ LogisticRegression().fit(X, y)',
    '## Unsupervised learning',
    '- Definition: bina labels ke structure dhundhna: clustering, dimensionality reduction, anomaly.',
    '- Example: customers ko segments mein baantna.',
    '$ KMeans(n_clusters=4).fit(X)',
    '## Semi-supervised learning',
    '- Definition: thoda labeled + bahut unlabeled data. Model pehle labeled se seekhta, phir unlabeled par pseudo-labels banata.',
    '- Example: 1000 X-rays labeled, 100000 unlabeled.',
    '$ SelfTrainingClassifier(SVC(probability=True)).fit(X, y_with_minus1_for_unlabeled)',
    '## Self-supervised learning',
    '- Definition: data se hi labels banana (masking/next-token). Bade pretraining ka tareeka.',
    '- Example: "Mera naam ___ hai" mein missing word predict karna (BERT), agla token (GPT).',
    '## Reinforcement learning',
    '- Definition: agent action leta, reward/penalty se seekhta. Example: game khelna, robot walk.',
    '## Role ka comparison',
    '- Data Scientist: insight aur experiments. ML Engineer: models production-ready. AI Engineer: LLM-based apps. MLOps: pipeline aur reliability.',
    '## Skills aur responsibilities',
    '- Problem framing, data collection/cleaning, modeling, evaluation, deployment, monitoring, stakeholders ko samjhana.',
    '## Practice',
    '- 5 real problems likho (spam, fraud, recommendations, chatbot, game AI) aur har ka type aur algorithm family batao.',
  ],
};

const data = {
  t: 'Data sources, collection aur file formats',
  d: 'Databases, APIs, mobile/IoT, CSV/JSON/Parquet/Excel: data kahan se aata aur kaise padhte hain.',
  k: ['Parquet bade data ke liye', 'API se data page-by-page', 'Schema aur types pehle check karo'],
  c: 'pd.read_parquet("events.parquet", columns=["user", "ts"])',
  q: ['CSV vs Parquet?', 'CSV text row-based, bada aur slow, types nahi. Parquet columnar binary, compressed, tez, types save karta hai: analytics/ML ke liye behtar.'],
  q2: ['SQL vs NoSQL?', 'SQL: structured tables, schema, joins, ACID. NoSQL: flexible schema (document/key-value), easy horizontal scale. Data ki shape aur access pattern se chuno.'],
  x: 'Model se pehle data ka source aur format samajhna pipeline ka aadha kaam hai.',
  cp: ['Ek API se data fetch kiya', 'Ek SQL table se pandas mein load kiya', 'Ek CSV ko Parquet mein convert karke size/speed compare kiya'],
  n: [
    '## Data sources', '- Databases (SQL/NoSQL), Internet (web scraping), APIs, Mobile apps, IoT sensors, logs.',
    '## Formats', '- CSV, JSON, Excel, Parquet, Avro, images/audio/text files.',
    '## Collection ke sawaal', '- Kitna data? Kitna fresh? Kaun owner? Consent/privacy? Labels kaun dega?',
  ],
  f: [
    '## Databases',
    '- Definition: structured storage. Example SQL: Postgres/MySQL. NoSQL: MongoDB (documents), Redis (key-value).',
    '$ df = pd.read_sql("SELECT * FROM orders WHERE ts > \'2025-01-01\'", conn)',
    '## APIs',
    '- Definition: program-to-program interface. Example: weather API se JSON.',
    '$ r = requests.get("https://api.example.com/items", params={"page": 1}, timeout=10); r.raise_for_status(); data = r.json()',
    '- Pagination, rate limit, API keys (env mein), retries.',
    '## Web scraping',
    '- Pehle `robots.txt`/terms dekho. Example: `BeautifulSoup(html).select("h2")`.',
    '## Mobile apps aur IoT',
    '- Events (clicks, location) aur sensor readings (temperature) stream ya batch mein aate hain: Kafka/MQTT. Time-stamped data, missing/noisy readings aam.',
    '## CSV',
    '- Text, comma-separated. Example: `pd.read_csv("a.csv", parse_dates=["date"])`. Encoding/delimiter ki dikkatein.',
    '## JSON',
    '- Nested key-value. Example: `pd.json_normalize(data["items"])` se flat table.',
    '## Excel',
    '$ pd.read_excel("sales.xlsx", sheet_name="Q1")',
    '- Business teams ka format: merged cells aur formulas se savdhan.',
    '## Parquet',
    '- Columnar, compressed, typed. Example: `df.to_parquet("a.parquet")`; sirf zaroori columns padh sakte ho.',
    '## Kab kya',
    '- Chhota/share karna: CSV. Nested/API: JSON. Bada analytics/ML: Parquet. Business input: Excel.',
    '## Data quality check',
    '$ df.info(); df.describe(include="all"); df.duplicated().sum()',
    '## Practice',
    '- Ek public API se 1000 rows fetch karo, JSON ko flatten karo, CSV aur Parquet dono mein save karke file size compare karo.',
  ],
};

const metrics = {
  t: 'Metrics aur validation A-Z',
  d: 'Accuracy, precision, recall, F1, ROC-AUC, log loss, confusion matrix, K-Fold, LOOCV, tuning.',
  k: ['Imbalanced data mein accuracy dhokha', 'Log loss confidence ko bhi penalize karta hai', 'LOOCV chhote data ke liye'],
  c: 'log_loss(y_true, y_prob); roc_auc_score(y_true, y_prob); cross_val_score(m, X, y, cv=LeaveOneOut())',
  q: ['ROC-AUC kya batata hai?', 'Random positive ko random negative se upar rank karne ki sambhavna. 0.5 = random, 1.0 = perfect. Threshold se independent.'],
  q2: ['K-Fold vs LOOCV?', 'K-Fold data ko k hisson mein baantta (k baar train). LOOCV mein har sample ek baar test: chhote data par kam bias par bahut mehnga.'],
  x: 'Galat metric = galat model chuna jayega, chahe code kitna bhi achha ho.',
  cp: ['Confusion matrix haath se bhari', 'Log loss aur accuracy ka farak dekha', 'Grid ya random search chalaya'],
  n: [
    '## Classification metrics', '- Accuracy, Precision, Recall, F1, ROC-AUC, Log Loss, Confusion Matrix.',
    '## Regression metrics', '- MAE, MSE/RMSE, R2.',
    '## Validation', '- Hold-out, K-Fold, Stratified K-Fold, LOOCV, time-series split.',
    '## Tuning', '- Grid search, random search, Bayesian (Optuna).',
  ],
  f: [
    '## Confusion matrix',
    '- Definition: predictions vs asli ki table: TP, FP, FN, TN. Example: 100 mein 10 positive; model ne 8 pakde, 5 galat positive bole -> TP=8, FN=2, FP=5, TN=85.',
    '## Accuracy',
    '- (TP+TN)/total = 93%. Imbalanced mein bharosa mat karo.',
    '## Precision / Recall / F1',
    '- Precision = TP/(TP+FP) = 8/13 = 0.62. Recall = TP/(TP+FN) = 8/10 = 0.8. F1 = dono ka harmonic mean = 0.70.',
    '$ precision_score(y, p); recall_score(y, p); f1_score(y, p)',
    '## ROC-AUC',
    '- ROC: har threshold par TPR vs FPR. AUC = us curve ke neeche ka area. Imbalanced mein PR-AUC behtar.',
    '$ roc_auc_score(y, model.predict_proba(X)[:, 1])',
    '## Log loss',
    '- Definition: sahi class ki probability ka -log. Confident galat jawab ko bahut saza.',
    '- Example: asli 1, model ne 0.9 -> loss 0.105; model ne 0.1 -> loss 2.30.',
    '$ log_loss(y, probs)',
    '## Regression metrics',
    '- MAE: average |error| (outliers ke liye robust). RMSE: bade errors ko zyada saza. R2: variance kitna explain hua.',
    '## K-Fold aur LOOCV',
    '$ cross_val_score(model, X, y, cv=StratifiedKFold(5, shuffle=True, random_state=0))',
    '$ cross_val_score(model, X, y, cv=LeaveOneOut())  # n baar train, sirf chhote data par',
    '## Hyperparameter tuning',
    '$ GridSearchCV(SVC(), {"C": [0.1, 1, 10], "gamma": ["scale", 0.1]}, cv=5, scoring="f1").fit(X, y)',
    '$ RandomizedSearchCV(model, dists, n_iter=30, cv=5)  # bade space mein tez',
    '- Test set par tuning kabhi nahi: CV ke andar karo.',
    '## Practice',
    '- Ek imbalanced dataset par accuracy, F1, PR-AUC aur log loss nikalo aur batao kaunsa metric kya chhupa raha tha.',
  ],
};

const libs = {
  t: 'DL libraries: PyTorch, TensorFlow aur Keras',
  d: 'Teen frameworks ka farak aur ek hi model teeno mein.',
  k: ['PyTorch research/industry mein aam', 'Keras = high-level API', 'Concepts same hain, syntax alag'],
  c: 'model = keras.Sequential([layers.Dense(64, activation="relu"), layers.Dense(1, activation="sigmoid")])',
  q: ['PyTorch vs TensorFlow?', 'PyTorch: dynamic graph, Pythonic, research aur ab industry mein bhi common. TensorFlow: mature production tooling (TF Serving, TFLite). Dono autograd aur GPU dete hain.'],
  q2: ['Keras kya hai?', 'High-level deep learning API (ab multi-backend: TF, JAX, PyTorch). Kam code mein model banao, `compile` aur `fit`.'],
  x: 'Ek framework achhe se seekho; doosra us se 2 din mein aa jaata hai.',
  cp: ['Ek model PyTorch mein train kiya', 'Wahi model Keras mein banaya', 'Model save aur load kiya'],
  n: [
    '## PyTorch', '- Tensors, autograd, `nn.Module`, `DataLoader`. Explicit training loop.',
    '## TensorFlow', '- Tensors, `tf.function`, `tf.data`, SavedModel, TF Lite (mobile), TF Serving.',
    '## Keras', '- `Sequential`/Functional API, `compile`, `fit`, callbacks.',
    '## scikit-learn', '- Classical ML (deep learning nahi), preprocessing aur pipelines ke liye saath mein.',
  ],
  f: [
    '## PyTorch',
    '- Definition: dynamic computation graph wala framework. Example:',
    '$ model = nn.Sequential(nn.Linear(10, 64), nn.ReLU(), nn.Linear(64, 1)); opt = torch.optim.Adam(model.parameters(), 1e-3)',
    '$ for x, y in loader: loss = F.binary_cross_entropy_with_logits(model(x).squeeze(), y); opt.zero_grad(); loss.backward(); opt.step()',
    '## Keras',
    '- Definition: high-level API, kam boilerplate. Example:',
    '$ model.compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy"]); model.fit(X, y, epochs=10, validation_split=0.2)',
    '## TensorFlow',
    '- Definition: Google ka framework, production tooling. Example:',
    '$ ds = tf.data.Dataset.from_tensor_slices((X, y)).shuffle(1000).batch(32)',
    '$ model.save("model.keras"); tf.keras.models.load_model("model.keras")',
    '## Callbacks (Keras)',
    '$ callbacks=[EarlyStopping(patience=3, restore_best_weights=True), ModelCheckpoint("best.keras")]',
    '## Save aur load',
    '$ torch.save(model.state_dict(), "m.pt"); model.load_state_dict(torch.load("m.pt"))',
    '## Kab kya',
    '- Research, Hugging Face, LLMs: PyTorch. Mobile/edge ya purana TF code: TensorFlow/Keras. Jaldi prototype: Keras.',
    '## scikit-learn ka role',
    '- Preprocessing, metrics, splits, classical models: deep learning ke saath bhi use hota hai.',
    '## Practice',
    '- Same MNIST classifier PyTorch aur Keras dono mein banao aur lines of code aur accuracy compare karo.',
  ],
};

const blocks = {
  t: 'NN blocks: perceptron, forward prop, GRU aur GAN',
  d: 'Perceptron/MLP, forward propagation, activations, loss functions, GRU aur GAN ki definition + example.',
  k: ['Perceptron = weighted sum + activation', 'Forward prop = input se output', 'GAN: generator vs discriminator'],
  c: 'y = relu(X @ W1 + b1) @ W2 + b2  # 2-layer forward pass',
  q: ['Activation function kyun?', 'Bina activation har layer linear hoti, poora network ek linear map ban jaata. ReLU/sigmoid nonlinearity dete hain jisse complex patterns seekhe jaate hain.'],
  q2: ['GAN kaise kaam karta hai?', 'Generator fake data banata, discriminator real vs fake pehchanta. Dono ek-doosre ko behtar karte hain jab tak fake real jaisa na lage.'],
  x: 'Har bada model bas inhi blocks ko bade scale par jodta hai.',
  cp: ['Perceptron NumPy mein likha', 'Forward pass haath se compute kiya', 'Simple GAN ya GRU model chalaya'],
  n: [
    '## Perceptron aur MLP', '- Ek neuron: `y = f(w.x + b)`. Kai layers = Multi-Layer Perceptron.',
    '## Forward propagation', '- Input layer-dar-layer guzarta hai output tak.',
    '## Activation functions', '- ReLU, sigmoid, tanh, softmax, GELU.',
    '## Loss functions', '- MSE (regression), cross-entropy (classification).',
    '## GRU / LSTM', '- Sequence ke liye gated RNN: purani information rakhna/bhoolna seekhte hain.',
    '## GAN', '- Generator + discriminator ka khel; image generation.',
  ],
  f: [
    '## Perceptron',
    '- Definition: ek neuron jo inputs ka weighted sum leke activation lagata hai.',
    '- Example: AND gate: w=[1,1], b=-1.5, step activation.',
    '$ out = 1 if (w @ x + b) > 0 else 0',
    '## Forward propagation',
    '- Example: 2 inputs, 1 hidden (2 neurons), 1 output.',
    '$ h = np.maximum(0, X @ W1 + b1); out = 1 / (1 + np.exp(-(h @ W2 + b2)))',
    '## Activation functions',
    '- **ReLU** max(0, x): default hidden layers. **Sigmoid** 0-1: binary output. **tanh** -1 se 1. **Softmax**: multi-class probabilities.',
    '## Loss functions',
    '- MSE: `((y - p)**2).mean()`. Binary cross-entropy: `-(y*log p + (1-y)*log(1-p))`. Categorical CE: softmax ke saath.',
    '## Backprop (yaad)',
    '- Forward ka loss -> chain rule se peeche gradients -> optimizer step. (Details: Neural networks wale topic mein.)',
    '## GRU',
    '- Definition: LSTM ka simplified roop; **update gate** (kitna purana rakhna) aur **reset gate** (kitna bhoolna). Kam parameters, tez.',
    '$ nn.GRU(input_size=16, hidden_size=32, batch_first=True)',
    '- Example: stock/sensor/text sequence ka agla step predict karna.',
    '## LSTM vs GRU',
    '- LSTM: 3 gates + cell state. GRU: 2 gates. Performance aksar similar; GRU chhote data par tez.',
    '## GAN',
    '- Definition: do networks ka min-max game: `min_G max_D  E[log D(real)] + E[log(1 - D(G(z)))]`.',
    '- Example: noise z se face images banana.',
    '$ fake = G(torch.randn(64, 100)); d_loss = bce(D(real), 1) + bce(D(fake.detach()), 0); g_loss = bce(D(fake), 1)',
    '- Problems: mode collapse, unstable training. Aaj image generation mein diffusion zyada common.',
    '## Practice',
    '- NumPy mein XOR solve karne wala 2-layer network banao, phir PyTorch mein ek chhota GAN (MNIST) chalao.',
  ],
};

// insert: intro phase0 start, data phase0 after pandas, metrics phase2 end, libs+blocks phase3 (blocks pehle, libs NN ke baad)
p[0].tasks.unshift(intro);
const di = p[0].tasks.findIndex((t) => t.t.startsWith('Data handling'));
p[0].tasks.splice(di, 0, data);
p[2].tasks.push(metrics);
const ni = p[3].tasks.findIndex((t) => t.t.startsWith('Neural networks'));
p[3].tasks.splice(ni, 0, blocks);
p[3].tasks.splice(ni + 2, 0, libs);
p[0].gate.push('Data source aur format (CSV/JSON/Parquet) ka farak samjha sakta hoon');
p[2].gate.push('Confusion matrix, log loss aur ROC-AUC ka matlab example ke saath bata sakta hoon');
fs.writeFileSync(file, JSON.stringify(p, null, 1));

// mapping dobara
byTitle[intro.t] = ['python']; byTitle[data.t] = ['pandas', 'sql']; byTitle[metrics.t] = ['sklearn', 'statistics'];
byTitle[libs.t] = ['tensors']; byTitle[blocks.t] = ['tensors', 'numpy'];
for (const k of Object.keys(obj)) if (k.startsWith('aiml-')) delete obj[k];
p.forEach((ph, i) => ph.tasks.forEach((t, j) => { if (byTitle[t.t]) obj[`aiml-${i}-${j}`] = byTitle[t.t]; }));
const order = ['fde', 'sde', 'ds', 'aiml', 'qa', 'da', 'devops'];
const keys = Object.keys(obj).sort((a, b) => { const [x, pa, ia] = a.split('-'), [y, pb, ib] = b.split('-'); return order.indexOf(x) - order.indexOf(y) || pa - pb || ia - ib; });
s = s.slice(0, st) + 'export const topicGuides = {\n' + keys.map((k) => `  '${k}': [${obj[k].map((x) => `'${x}'`).join(', ')}],`).join('\n') + '\n};' + s.slice(en);
fs.writeFileSync(idxf, s);
console.log(p.map((x) => x.tasks.length).join('/'), 'total', p.flatMap((x) => x.tasks).length);
console.log(p.flatMap((x) => x.tasks).map((t) => t.t.slice(0, 14) + ':' + (t.n.length + t.f.length)).join(' '));
