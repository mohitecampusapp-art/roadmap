// node tools/add-aiml-topics.cjs : roadmap.sh ML map ke missing 6 topics aiml.json mein jodta hai + guide mapping dobara banata hai.
const fs = require('fs');
const file = __dirname + '/../src/data/aiml.json';
const p = JSON.parse(fs.readFileSync(file, 'utf8'));
if (p.flatMap((x) => x.tasks).some((t) => t.t.startsWith('Feature engineering'))) { console.log('already added'); process.exit(0); }

const oop = {
  t: 'Python OOP, data structures aur errors',
  d: 'Class/object, list-dict-set, exceptions: ML code ko saaf aur reusable banane ke liye.',
  k: ['Class = blueprint, object = instance', 'dict/set lookup O(1)', 'try/except sirf jahan error expected ho'],
  c: 'class Scaler:\n    def fit(self, x): self.m, self.s = x.mean(), x.std(); return self\n    def transform(self, x): return (x - self.m) / self.s',
  q: ['sklearn ke fit/transform ka OOP se kya link?', 'Har estimator ek class hai jiska state (learned params) object mein rehta hai. `fit` state seekhta hai, `transform/predict` use karta hai.'],
  q2: ['list vs dict vs set kab?', 'list: order aur index. dict: key se tez lookup. set: unique items aur membership check. Lookup dict/set mein O(1), list mein O(n).'],
  x: 'PyTorch ka `nn.Module` ek class hi hai. OOP nahi aayega to model code samajh nahi aayega.',
  cp: ['Ek class likhi (fit/transform style)', 'Dict aur set se ek problem solve ki', 'try/except se file/data error handle kiya'],
  n: [
    '## OOP basics', '- Class, object, `__init__`, attributes, methods, `self`.',
    '- Inheritance (`class A(B)`), `super()`, encapsulation, `__repr__`.',
    '## Data structures', '- list, tuple, dict, set, deque; comprehension. Complexity ka andaza: lookup/insert.',
    '## Exceptions', '- `try / except / finally`, `raise`, custom exceptions. Silent `except: pass` mat likho.',
    '## Functions', '- Default args, `*args/**kwargs`, lambda, generators (`yield`), decorators ka idea.',
    '> ML code mein: Dataset class, nn.Module, sklearn estimators sab OOP hain.',
  ],
  f: [
    '## Class ka example',
    '$ class Scaler:\\n    def fit(self, x): self.m, self.s = x.mean(), x.std(); return self\\n    def transform(self, x): return (x - self.m) / self.s',
    '- Train par `fit`, test par sirf `transform`: leakage nahi.',
    '## nn.Module jaisa pattern',
    '$ class Net(nn.Module):\\n    def __init__(self): super().__init__(); self.fc = nn.Linear(4, 2)\\n    def forward(self, x): return self.fc(x)',
    '## Dunder methods',
    '- `__len__` aur `__getitem__` likho to PyTorch `Dataset` ban jaata hai.',
    '## dict aur set ke kaam',
    '$ from collections import Counter; Counter(words).most_common(3)',
    '$ seen = set(); dupes = [x for x in ids if x in seen or seen.add(x)]',
    '## Generators (bada data)',
    '$ def batches(xs, n): [(yield xs[i:i+n]) for i in range(0, len(xs), n)]',
    '- Poora data memory mein nahi, ek ek batch.',
    '## Exceptions',
    '$ try: df = pd.read_csv(path)\\nexcept FileNotFoundError as e: print("file nahi mili:", e)',
    '- Specific exception pakdo, log karo, zaroorat ho to `raise` se aage bhejo.',
    '## dataclass',
    '$ @dataclass\\nclass Config: lr: float = 1e-3; epochs: int = 10',
    '## Practice',
    '- Apna `MinMaxScaler` class likho (fit/transform) aur sklearn se output match karo.',
  ],
};

const advMath = {
  t: 'Advanced maths: Jacobian, Hessian aur statistics',
  d: 'Determinant, inverse, Jacobian/Hessian, discrete maths, descriptive aur inferential statistics.',
  k: ['Determinant 0 = inverse nahi', 'Hessian = curvature', 'Descriptive batata hai, inferential sample se population ka andaza'],
  c: 'np.linalg.det(A); np.linalg.inv(A); np.percentile(x, [25, 50, 75])',
  q: ['Jacobian aur Hessian mein farak?', 'Jacobian: vector function ke saare first derivatives ka matrix. Hessian: scalar function ke second derivatives ka matrix (curvature). Newton-type optimizers Hessian use karte hain.'],
  q2: ['Descriptive vs inferential statistics?', 'Descriptive: jo data hai use summarize karna (mean, std, charts). Inferential: sample se poori population ke baare mein nateeja nikalna (CI, hypothesis test).'],
  x: 'Optimizers (Adam, Newton), PCA aur regularization ke peeche yahi maths hai.',
  cp: ['Determinant/inverse NumPy se nikala', 'Ek function ka Jacobian haath se nikala', 'Dataset ka descriptive summary banaya'],
  n: [
    '## Matrix operations (aage)', '- Determinant (volume scale), inverse (`A^-1`), rank, singular matrix (det = 0).',
    '## Multivariable calculus', '- **Jacobian:** vector output ka derivative matrix. **Hessian:** second derivatives, curvature.',
    '## Discrete maths', '- Sets, logic, combinatorics (permutation/combination), graphs. Probability aur algorithms mein kaam aata hai.',
    '## Descriptive statistics', '- Mean, median, mode, variance, std, quartiles, IQR, skewness, kurtosis.',
    '## Inferential statistics', '- Sampling, confidence interval, hypothesis test, p-value, effect size.',
  ],
  f: [
    '## Determinant aur inverse',
    '$ A = np.array([[2,1],[1,3]]); np.linalg.det(A); np.linalg.inv(A)',
    '=> 5.0  (det)',
    '- Det = 0 matlab columns dependent, inverse nahi. Practice mein `np.linalg.solve(A, b)` use karo, inv nahi.',
    '## Jacobian ka example',
    '- f(x, y) = (x*y, x+y) ka Jacobian = [[y, x], [1, 1]].',
    '- Neural network layer ka Jacobian batata hai output input par kitna depend karta hai.',
    '## Hessian ka matlab',
    '- Gradient slope batata hai, Hessian curve ka mod. Positive definite = minimum. Saddle point: kuch directions upar, kuch neeche.',
    '- Second-order methods (Newton) tez par mehnge; isliye deep learning mein Adam.',
    '## Combinatorics',
    '$ math.comb(10, 3)  # 120 tareeke   math.perm(10, 3)  # 720',
    '## Descriptive summary',
    '$ df.describe(); df["x"].skew(); df["x"].quantile([.25, .75])',
    '- Skewed data: mean khichta hai, median bharosemand. Outlier: `Q1 - 1.5*IQR` se neeche / `Q3 + 1.5*IQR` se upar.',
    '## Inferential steps',
    '- Sample lo -> estimate (mean) -> confidence interval -> hypothesis test.',
    '$ stats.ttest_1samp(sample, popmean=50)',
    '## Chi-square aur ANOVA',
    '- Chi-square: categorical features ka relation. ANOVA: 2 se zyada groups ka mean same hai?',
    '## Practice',
    '- Ek dataset ka full descriptive report banao (histograms, quartiles, skew), phir ek hypothesis test chalao aur likho ki result ka matlab kya hai.',
  ],
};

const feat = {
  t: 'Feature engineering aur data preprocessing',
  d: 'Missing values, encoding, scaling, outliers, feature selection.',
  k: ['Garbage in, garbage out', 'Scaling sirf train par fit', 'Feature banana aksar model badalne se zyada kaam ka'],
  c: 'ColumnTransformer([("num", Pipeline([("imp", SimpleImputer()), ("sc", StandardScaler())]), num), ("cat", OneHotEncoder(handle_unknown="ignore"), cat)])',
  q: ['Scaling kab zaroori?', 'Distance/gradient based models (KNN, SVM, linear, neural nets) mein. Trees ko zaroori nahi.'],
  q2: ['Missing values kaise handle karte ho?', 'Pehle wajah samjho. Median/mean/mode imputation, "missing" indicator column, model-based imputation ya row drop agar bahut kam. Imputer train par fit karo.'],
  x: 'Achhe features ke saath simple model, kharab features ke saath bade model ko haraata hai.',
  cp: ['ColumnTransformer pipeline banayi', 'Ek naya feature banaya jisse score badha', 'Feature selection se features kam kiye'],
  n: [
    '## Cleaning', '- Missing values, duplicates, galat types, outliers, inconsistent labels.',
    '## Encoding', '- One-hot (kam categories), ordinal (order ho), target/frequency encoding (bahut categories).',
    '## Scaling', '- Standardization (mean 0, std 1), Min-Max (0-1), RobustScaler (outliers ke liye), log transform (skew).',
    '## Feature engineering', '- Date se month/weekday, ratios, aggregations, interactions, text length, bins.',
    '## Feature selection', '- Filter (correlation, chi2), wrapper (RFE), embedded (Lasso, tree importance).',
    '> Pehle split, phir preprocessing fit: warna leakage.',
  ],
  f: [
    '## Missing values',
    '$ df.isna().mean().sort_values(ascending=False)  # kitna % missing',
    '$ SimpleImputer(strategy="median").fit(Xtr)',
    '- `add_indicator=True` se "missing tha" ka signal bhi mil jaata hai.',
    '## Encoding',
    '$ OneHotEncoder(handle_unknown="ignore", sparse_output=False)',
    '- Bahut categories (city, user_id): frequency/target encoding, par target encoding CV ke andar karo (leakage).',
    '## Scaling',
    '$ StandardScaler().fit(Xtr).transform(Xte)',
    '- Right-skewed (income, price): `np.log1p(x)`.',
    '## Outliers',
    '- IQR rule ya z-score se pakdo, phir socho: galti hai ya asli rare event? Galti ho to hatao, asli ho to cap (winsorize) ya robust model.',
    '## Feature engineering ideas',
    '$ df["month"] = df.date.dt.month; df["price_per_sqft"] = df.price / df.area',
    '- Domain knowledge sabse bada source. Group stats: `df.groupby("user").amount.transform("mean")`.',
    '## Feature selection',
    '$ RFE(LogisticRegression(), n_features_to_select=10).fit(X, y)',
    '- Lasso zero kar deta hai bekaar features. Tree importance ya permutation importance bhi.',
    '## Sab ek pipeline mein',
    '$ pre = ColumnTransformer([("n", num_pipe, num_cols), ("c", cat_pipe, cat_cols)]); model = Pipeline([("pre", pre), ("clf", clf)])',
    '- Ek `fit` poori chain, deploy mein wahi object.',
    '## Practice',
    '- Messy dataset (Titanic/housing) par pipeline banao, 3 naye features jodo aur CV score ka before/after likho.',
  ],
};

const sup = {
  t: 'Supervised algorithms: KNN, SVM, Naive Bayes, regularization',
  d: 'KNN, SVM, Naive Bayes, polynomial regression, Lasso/Ridge/ElasticNet.',
  k: ['Regularization overfit rokta hai', 'KNN: scaling zaroori', 'SVM margin max karta hai'],
  c: 'Ridge(alpha=1.0).fit(Xtr, ytr); Lasso(alpha=0.01).fit(Xtr, ytr)',
  q: ['L1 vs L2 regularization?', 'L1 (Lasso) weights ko exactly zero kar sakta hai (feature selection). L2 (Ridge) weights ko chhota karta hai par zero nahi. ElasticNet dono.'],
  q2: ['SVM kaise kaam karta hai?', 'Classes ke beech sabse bada margin wali boundary dhundta hai. Kernel trick se nonlinear data ko higher dimension mein separate karta hai.'],
  x: 'Naya model try karne se pehle regularization aur sahi baseline se aksar kaam ban jaata hai.',
  cp: ['KNN mein k badal ke dekha', 'Ridge/Lasso compare kiye', 'SVM ka kernel badal kar result dekha'],
  n: [
    '## KNN', '- Nazdeeki k points ka vote/average. Lazy learner, scaling zaroori, bade data par slow.',
    '## SVM', '- Max margin, support vectors, kernels (linear, RBF), C aur gamma.',
    '## Naive Bayes', '- Bayes + "features independent" ka assumption. Text (spam) par tez baseline.',
    '## Polynomial regression', '- Features ke powers: curve fit. Degree zyada = overfit.',
    '## Regularization', '- Ridge (L2), Lasso (L1), ElasticNet. `alpha` jitna bada, utna simple model.',
  ],
  f: [
    '## KNN',
    '$ KNeighborsClassifier(n_neighbors=5).fit(Xtr_scaled, ytr)',
    '- k chhota = overfit (noisy), k bada = underfit. CV se k chuno.',
    '## SVM',
    '$ SVC(kernel="rbf", C=1.0, gamma="scale").fit(Xtr_scaled, ytr)',
    '- C bada = galtiyon par zyada penalty (overfit risk). gamma bada = har point ka chhota asar.',
    '## Naive Bayes',
    '$ MultinomialNB().fit(tfidf_train, ytrain)',
    '- Assumption galat hota hai phir bhi text par achha chalta hai.',
    '## Polynomial regression',
    '$ make_pipeline(PolynomialFeatures(3), StandardScaler(), LinearRegression())',
    '- Degree badhao to train score badhta, test girta: overfit.',
    '## Regularization',
    '$ Ridge(alpha=1.0); Lasso(alpha=0.01); ElasticNet(alpha=0.01, l1_ratio=0.5)',
    '- `RidgeCV/LassoCV` alpha khud chunte hain. Features scale karke hi regularize karo.',
    '## Kab kya',
    '- Chhota tabular: Ridge/LogReg baseline. Text: NB/LogReg. Chhota-medium data nonlinear: SVM. Bahut features: Lasso.',
    '## Practice',
    '- Ek dataset par KNN, SVM, NB, Ridge, Lasso compare karo (same CV) aur ek table banao.',
  ],
};

const unsup = {
  t: 'Unsupervised: GMM, dimensionality reduction, anomaly, autoencoders',
  d: 'Probabilistic clustering, PCA/t-SNE/UMAP, anomaly detection, autoencoders.',
  k: ['Labels nahi hote', 'PCA se pehle scaling', 't-SNE sirf visualization'],
  c: 'GaussianMixture(n_components=3).fit(Xs).predict_proba(Xs)',
  q: ['KMeans vs Gaussian Mixture?', 'KMeans hard assignment aur gol clusters. GMM soft probabilities deta hai aur alag shape/size ke clusters sambhalta hai.'],
  q2: ['Autoencoder kya hai?', 'Neural net jo input ko chhote code (bottleneck) mein compress karke wapas banata hai. Dimensionality reduction, denoising aur anomaly detection mein use.'],
  x: 'Zyadatar data unlabeled hota hai. Structure dhundhna aur anomalies pakadna asli kaam ke tasks hain.',
  cp: ['PCA explained variance plot kiya', 'GMM fit kiya', 'IsolationForest se anomalies pakdi'],
  n: [
    '## Clustering types', '- Exclusive (KMeans), overlapping/soft (GMM, fuzzy), hierarchical, probabilistic.',
    '## Dimensionality reduction', '- PCA (linear), t-SNE/UMAP (visualization), autoencoders (nonlinear).',
    '## Anomaly detection', '- IsolationForest, One-Class SVM, z-score, autoencoder reconstruction error.',
    '## Evaluation', '- Silhouette, Davies-Bouldin, elbow. Labels ho to ARI.',
  ],
  f: [
    '## Gaussian Mixture',
    '$ gmm = GaussianMixture(n_components=3, random_state=0).fit(Xs); gmm.predict_proba(Xs[:3])',
    '- BIC/AIC se components ki sankhya chuno.',
    '## Hierarchical',
    '$ AgglomerativeClustering(n_clusters=4, linkage="ward")',
    '- Dendrogram se dekho kahan kaatna hai.',
    '## PCA',
    '$ pca = PCA(n_components=0.95).fit(Xs); pca.explained_variance_ratio_.cumsum()',
    '- 95% variance bachane wale components rakho.',
    '## t-SNE / UMAP',
    '- 2D plot ke liye. Distances/cluster sizes ko literally mat lo; perplexity badal kar dekho.',
    '## Anomaly detection',
    '$ IsolationForest(contamination=0.01, random_state=0).fit_predict(X)  # -1 = anomaly',
    '- Fraud, sensor faults, server logs.',
    '## Autoencoder (PyTorch)',
    '$ enc = nn.Sequential(nn.Linear(784, 32), nn.ReLU()); dec = nn.Sequential(nn.Linear(32, 784), nn.Sigmoid())',
    '- Loss = reconstruction (MSE). Reconstruction error bada = anomaly.',
    '## Practice',
    '- Customer data ko scale karo, PCA se 2D mein dikhao, GMM se segments banao aur har segment ko ek naam do.',
  ],
};

const rl = {
  t: 'Reinforcement learning',
  d: 'Agent, reward, Q-learning, DQN, policy gradient, actor-critic.',
  k: ['Agent action leta hai, reward milta hai', 'Exploration vs exploitation', 'Reward design galat to agent cheat karta hai'],
  c: 'Q[s, a] += alpha * (r + gamma * Q[s2].max() - Q[s, a])',
  q: ['Q-learning kya hai?', 'Har (state, action) ki expected future reward (Q value) seekhna. Update: Q ko reward + discounted best next Q ki taraf khiskana.'],
  q2: ['Exploration vs exploitation?', 'Exploration: naye actions try karna. Exploitation: ab tak ka best action lena. Epsilon-greedy dono ka balance deta hai.'],
  x: 'LLMs ko human feedback se align karne (RLHF) ka base RL hai.',
  cp: ['Gymnasium environment chalaya', 'Q-table se chhota game solve kiya', 'DQN ya policy gradient ka idea samjhaya'],
  n: [
    '## Basics', '- Agent, environment, state, action, reward, policy, episode, discount factor (gamma).',
    '## Value-based', '- Q-learning, DQN (neural net se Q approx, replay buffer, target network).',
    '## Policy-based', '- Policy gradient (REINFORCE): policy ko seedha optimize.',
    '## Actor-Critic', '- Actor policy deta hai, critic value batata hai (A2C, PPO).',
    '> PPO aaj sabse common practical algorithm hai (robotics, RLHF).',
  ],
  f: [
    '## MDP ka idea',
    '- State -> action -> naya state + reward. Goal: total discounted reward `sum(gamma^t * r_t)` max karna.',
    '## Q-learning (tabular)',
    '$ env = gym.make("FrozenLake-v1"); Q = np.zeros((env.observation_space.n, env.action_space.n))',
    '$ Q[s, a] += 0.1 * (r + 0.99 * Q[s2].max() - Q[s, a])',
    '## Epsilon-greedy',
    '$ a = env.action_space.sample() if np.random.rand() < eps else Q[s].argmax()',
    '- eps ko dheere dheere ghatao.',
    '## DQN',
    '- Neural net Q(s, a) approximate karta hai. **Replay buffer** (purane experiences random sample) aur **target network** (stable targets) training ko stable karte hain.',
    '## Policy gradient',
    '- Achhe returns wale actions ki probability badhao: `loss = -log_prob * return`. High variance, isliye baseline/critic.',
    '## Actor-Critic aur PPO',
    '- PPO policy ko ek step mein zyada badalne se rokta hai (clipping): stable aur popular. `stable-baselines3` se try karo.',
    '## Challenges',
    '- Sparse reward, sample inefficiency, reward hacking, simulation se real world gap.',
    '## RLHF connection',
    '- LLM ke answers par human preference se reward model, phir PPO/DPO se model ko align.',
    '## Practice',
    '- FrozenLake ya CartPole solve karo (Q-learning ya `stable-baselines3` PPO), reward curve plot karo.',
  ],
};

const xai = {
  t: 'NLP basics aur Explainable AI',
  d: 'Tokenization, stemming/lemmatization, TF-IDF aur SHAP/LIME se model explain karna.',
  k: ['Lemma stem se saaf hota hai', 'TF-IDF = word ka weight', 'Accuracy ke saath explanation bhi do'],
  c: 'TfidfVectorizer(ngram_range=(1,2), min_df=2).fit_transform(texts)',
  q: ['Stemming vs lemmatization?', 'Stemming rules se kaat deta hai (studies -> studi). Lemmatization dictionary se asli base word deta hai (studies -> study). Lemma behtar par slow.'],
  q2: ['SHAP kya batata hai?', 'Har feature ne ek prediction ko kitna upar/neeche kiya (Shapley values). Local (ek prediction) aur global (overall) dono explanation.'],
  x: 'Banking/health mein "kyun" batana zaroori hai. Explainability trust aur debugging dono deti hai.',
  cp: ['Text ko clean aur tokenize kiya', 'TF-IDF + LogReg classifier banaya', 'SHAP plot se ek prediction explain ki'],
  n: [
    '## NLP basics', '- Tokenization, lowercase, stopwords, stemming, lemmatization, n-grams.',
    '## Text representation', '- Bag of words, TF-IDF, embeddings (word2vec, transformer embeddings).',
    '## Explainable AI', '- Global: feature importance, permutation importance, PDP. Local: SHAP, LIME.',
    '## Responsible use', '- Explanation correlation dikhati hai, causation nahi.',
  ],
  f: [
    '## Text cleaning',
    '$ re.sub(r"[^a-z\\s]", "", text.lower()).split()',
    '## Stemming vs lemma',
    '$ PorterStemmer().stem("studies")   # studi',
    '$ spacy.load("en_core_web_sm")(text)[0].lemma_',
    '## TF-IDF',
    '- Jo word is document mein zyada par poore corpus mein kam, uska weight zyada.',
    '$ clf = make_pipeline(TfidfVectorizer(), LogisticRegression()); clf.fit(train_texts, y)',
    '## Tokenization (modern)',
    '- Subword (BPE/WordPiece): "unhappiness" -> "un", "happi", "ness". Unknown words ka masla kam.',
    '## Permutation importance',
    '$ permutation_importance(model, Xte, yte, n_repeats=10)',
    '- Ek feature shuffle karo, score kitna girta hai.',
    '## SHAP',
    '$ explainer = shap.Explainer(model, Xtr); sv = explainer(Xte[:100]); shap.plots.waterfall(sv[0])',
    '## LIME',
    '- Ek prediction ke aas-paas chhota simple model fit karke explain karta hai.',
    '## Limits',
    '- Correlated features mein importance bant jaati hai; explanation model ki hai, duniya ki nahi.',
    '## Practice',
    '- Reviews ka sentiment classifier banao aur top positive/negative words ya SHAP se dikhao model kya seekha.',
  ],
};

// insert karo: phase 0 end, phase 1 end, phase 2 (feat, sup, unsup), phase 3 end (rl), phase 4 start (xai)
p[0].tasks.splice(2, 0, oop);
p[1].tasks.push(advMath);
const c = p[2].tasks;
p[2].tasks = [c[0], feat, sup, c[1], unsup, c[2]];
p[3].tasks.push(rl);
p[4].tasks.unshift(xai);

// gates mein nayi cheezein
p[0].gate.push('Python class (fit/transform) khud likhi');
p[2].gate.push('Preprocessing pipeline (impute + encode + scale) banayi');
p[3].gate.push('Ek RL environment (CartPole/FrozenLake) solve kiya');
fs.writeFileSync(file, JSON.stringify(p, null, 1));

// guide mapping title se
const g = {
  'Python + NumPy + tensors': ['python', 'numpy', 'tensors'], 'Python OOP, data structures aur errors': ['python'],
  'Data handling: pandas, EDA, features': ['pandas'], 'Matplotlib, SQL, Git aur Jupyter': ['sql', 'git'],
  'Linear algebra': ['numpy'], 'Calculus aur gradient descent': ['numpy'], 'Probability, statistics aur hypothesis tests': ['statistics'],
  'Advanced maths: Jacobian, Hessian aur statistics': ['statistics', 'numpy'],
  'Regression, sklearn aur ML workflow': ['sklearn'], 'Feature engineering aur data preprocessing': ['sklearn', 'pandas'],
  'Supervised algorithms: KNN, SVM, Naive Bayes, regularization': ['sklearn'], 'Trees, boosting aur clustering': ['sklearn'],
  'Unsupervised: GMM, dimensionality reduction, anomaly, autoencoders': ['sklearn'],
  'Evaluation: CV, metrics aur data leakage': ['sklearn', 'statistics'],
  'Neural networks aur PyTorch': ['tensors'], 'Training practice: debugging aur tuning': ['tensors'], 'Reinforcement learning': ['python'],
  'NLP basics aur Explainable AI': ['llm'], 'LLM fundamentals aur prompting': ['llm'], 'RAG: embeddings aur vector search': ['rag'], 'Agents, tools aur evals': ['llm'],
  'Deployment aur serving': ['fastapi', 'docker', 'cloud'], 'Responsible AI aur safety': ['security'],
};
const idx = __dirname + '/../src/data/deep/index.js';
let s = fs.readFileSync(idx, 'utf8');
const st = s.indexOf('export const topicGuides = {'); const en = s.indexOf('};', st) + 2;
const obj = new Function('return ' + s.slice(st + 'export const topicGuides = '.length, en - 1))();
for (const k of Object.keys(obj)) if (k.startsWith('aiml-')) delete obj[k];
p.forEach((ph, i) => ph.tasks.forEach((t, j) => { if (g[t.t]) obj[`aiml-${i}-${j}`] = g[t.t]; }));
const order = ['fde', 'sde', 'ds', 'aiml', 'qa', 'da', 'devops'];
const keys = Object.keys(obj).sort((a, b) => { const [x, pa, ia] = a.split('-'), [y, pb, ib] = b.split('-'); return order.indexOf(x) - order.indexOf(y) || pa - pb || ia - ib; });
s = s.slice(0, st) + 'export const topicGuides = {\n' + keys.map((k) => `  '${k}': [${obj[k].map((x) => `'${x}'`).join(', ')}],`).join('\n') + '\n};' + s.slice(en);
fs.writeFileSync(idx, s);
console.log(p.map((x) => x.tasks.length).join('/'), 'topics', p.flatMap((x) => x.tasks).length);
console.log(p.flatMap((x) => x.tasks).filter((t) => t.n.length + t.f.length < 28).map((t) => t.t + ':' + (t.n.length + t.f.length)).join(' | ') || 'sab 28+ lines');
