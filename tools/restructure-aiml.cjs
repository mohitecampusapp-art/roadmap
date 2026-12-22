// node tools/restructure-aiml.cjs : aiml.json ko 6-phase plan (Python, Maths, Classic ML, DL, LLM, Deployment) mein dobara jodta hai.
const fs = require('fs');
const path = require('path');
const file = path.join(__dirname, '../src/data/aiml.json');
const old = JSON.parse(fs.readFileSync(file, 'utf8'));
if (old.length !== 4) { console.log('already restructured, skip'); process.exit(0); }
const T = (p, i) => JSON.parse(JSON.stringify(old[p].tasks[i]));

// section helper: "## heading" se agle "## " tak ki lines
const sections = (lines) => {
  const out = []; let cur = null;
  for (const l of lines) { if (l.startsWith('## ')) { cur = { h: l, body: [] }; out.push(cur); } else if (cur) cur.body.push(l); else out.push({ h: null, body: [l] }); }
  return out;
};
const pick = (lines, names) => sections(lines).filter((s) => s.h && names.some((n) => s.h.includes(n))).flatMap((s) => [s.h, ...s.body]);
const math = T(0, 1);

// ---------- Phase 1: Python + tools ----------
const py = T(0, 0);
const pandasT = T(0, 3);
const tools = {
  t: 'Matplotlib, SQL, Git aur Jupyter',
  d: 'Data dikhana, database se nikalna, code ka record rakhna, notebook mein experiment.',
  k: ['Chart ka title insight batata hai', '`GROUP BY` + `JOIN` roz ka kaam', 'Notebook clean rakho: Restart & Run All'],
  c: 'df.groupby("city")["price"].mean().plot(kind="bar", title="Avg price by city"); plt.show()',
  q: ['Notebook aur script mein kya farak?', 'Notebook exploration ke liye (cells, charts), script repeatable/production ke liye. Final kaam script/module mein jaata hai.'],
  q2: ['SQL kyun seekhein agar pandas aata hai?', 'Data aksar database mein hota hai. SQL se wahin filter/aggregate karke chhota data laate ho, aur interviews mein poocha jaata hai.'],
  x: 'Bina chart ke EDA andha hota hai. Ek achha chart 10 tables se zyada batata hai.',
  cp: ['5 alag charts banaye (hist, box, scatter, bar, heatmap)', 'JOIN + GROUP BY query likhi', 'Project GitHub par commit/push kiya'],
  n: [
    '## Matplotlib',
    '- `plt.plot`, `plt.hist`, `plt.scatter`, `plt.bar`, `plt.subplots`. Seaborn upar ka layer hai.',
    '- Chart ka title, axis labels aur units zaroor.',
    '## SQL (analyst level)',
    '- `SELECT`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `JOIN`, subquery/CTE.',
    '## Git',
    '- `init`, `add`, `commit`, `branch`, `merge`, `push`, `pull`. Har din commit.',
    '## Jupyter',
    '- Cells, markdown notes, magic commands. Experiments ke liye; final code `.py` mein.',
    '> Jupyter mein cells ulte-seedhe chalane se hidden state bug aate hain. Restart & Run All se check karo.',
  ],
  f: [
    '## Matplotlib basics',
    '$ fig, ax = plt.subplots(figsize=(6,4)); ax.hist(df["price"], bins=30); ax.set_title("Price distribution"); plt.show()',
    '- Kab kaunsa chart: hist (distribution), box (outliers), scatter (relation), bar (tulna), line (time), heatmap (correlation).',
    '$ sns.heatmap(df.corr(numeric_only=True), annot=True)',
    '## Sab chart ek jagah',
    '$ fig, axes = plt.subplots(1, 2, figsize=(10,4)); axes[0].hist(df.x); axes[1].scatter(df.x, df.y)',
    '## SQL ka flow',
    '$ SELECT city, AVG(price) AS avg_price FROM houses WHERE area > 500 GROUP BY city HAVING COUNT(*) > 20 ORDER BY avg_price DESC;',
    '- Order: WHERE (rows filter) -> GROUP BY -> HAVING (groups filter) -> ORDER BY.',
    '$ SELECT o.id, c.name FROM orders o JOIN customers c ON c.id = o.customer_id;',
    '## Python se SQL',
    '$ df = pd.read_sql("SELECT * FROM houses LIMIT 1000", conn)',
    '## Git workflow',
    '$ git checkout -b eda; git add .; git commit -m "EDA notebook"; git push -u origin eda',
    '- `.gitignore` mein data, `.env`, `__pycache__`, `.ipynb_checkpoints`. Bade data ko git mein mat daalo.',
    '## Jupyter tips',
    '- `%matplotlib inline`, `%timeit`, `df.head()`. Secrets notebook mein kabhi nahi.',
    '- Output clear karke commit karo (diff chhota rahe), ya `nbstripout` use karo.',
    '## Reproducibility',
    '- `requirements.txt`, seeds (`np.random.seed(42)`), data ka source/version likho.',
    '## Practice',
    '- Public dataset (Kaggle) lo: 5 sawaal likho, har ka chart banao, SQL se ek aggregate nikalo, README mein findings likho aur GitHub par daalo.',
  ],
};

// ---------- Phase 2: Maths ----------
const mathBase = (t, d, k, c, q, q2, x, cp, nNames, fNames, extraN, extraF) => ({
  t, d, k, c, q, q2, x, cp,
  n: [...pick(math.n, nNames), ...extraN],
  f: [...pick(math.f, fNames), ...extraF],
});
const linalg = mathBase(
  'Linear algebra',
  'Vectors, matrices, dot product, SVD/PCA ka idea.',
  ['Matrix multiply = linear transformation', 'Dot product = similarity', 'Shapes pehle check karo'],
  'scores = Q @ K.T  # attention ka dil: har query ka har key se dot product',
  ['Dot product kya batata hai?', 'Do vectors kitne same direction mein hain (similarity). Embeddings aur attention ka base.'],
  ['Eigenvector kya hota hai?', 'Wo direction jo transformation ke baad sirf scale hoti hai, ghoomti nahi. PCA mein data ki sabse badi variance wali directions yehi hain.'],
  'ML mein har cheez matrix hai: data X (rows x features), weights W, output X @ W.',
  ['Dot product aur matmul haath se kiya', 'NumPy mein shapes debug kiye', 'PCA ka idea samjha'],
  ['Linear algebra'], ['Linear algebra'],
  [
    '## Shapes ka ilm',
    '- (m, n) @ (n, p) = (m, p). Beech wale n barabar hone chahiye.',
    '- Khan Academy / 3Blue1Brown "Essence of linear algebra" dekho.',
  ],
  [
    '## NumPy mein',
    '$ A = np.array([[1,2],[3,4]]); v = np.array([1,0]); A @ v',
    '=> array([1, 3])',
    '$ np.linalg.eig(A); np.linalg.svd(A)',
    '## PCA ka idea',
    '- Data ko un directions par project karo jahan variance sabse zyada ho. Features kam, info zyada.',
    '$ from sklearn.decomposition import PCA; PCA(n_components=2).fit_transform(X)',
    '## Practice',
    '- 3x3 matrix ko haath se multiply karo, phir NumPy se verify. Ek image ko SVD se compress karke dekho.',
  ],
);
const calc = mathBase(
  'Calculus aur gradient descent',
  'Derivative, chain rule, gradient aur optimizers.',
  ['Gradient = sabse tez badhne ki direction', 'Chain rule = backprop', 'Learning rate sabse important hyperparameter'],
  'for _ in range(1000): w -= lr * (2 * X.T @ (X @ w - y) / len(y))',
  ['Gradient descent kaise kaam karta hai?', 'Loss ka gradient nikalo aur parameters ko uski ulti direction mein thoda (learning rate) hilao. Baar baar karo jab tak loss kam na ho.'],
  ['Learning rate bahut bada ho to?', 'Loss kood kar diverge ho jaata hai. Bahut chhota ho to training bahut slow. Isliye lr tune/schedule karte hain.'],
  'Gradient descent khud likhoge to backprop, Adam aur PyTorch autograd sab samajh aayenge.',
  ['Derivative haath se nikala', 'Gradient descent sirf NumPy se likha', 'Numerical gradient se verify kiya'],
  ['Calculus', 'Optimization'], ['Calculus', 'Chhota example', 'Gradient descent variants', 'Numerical stability'],
  ['- 3Blue1Brown "Essence of calculus" aur neural network series dekho.'],
  [
    '## Linear regression via gradient descent',
    '$ w = np.zeros(X.shape[1]); [w := w - 0.01 * (2/len(y)) * X.T @ (X @ w - y) for _ in range(1000)]',
    '- Loss curve plot karo: girna chahiye. Na gire to lr ya data scaling dekho.',
    '## Gradient check',
    '$ num = (loss(w + 1e-5) - loss(w - 1e-5)) / 2e-5  # analytic gradient se match karna chahiye',
    '## Practice',
    '- **Project:** sirf NumPy se linear regression gradient descent ke saath. Loss curve, final weights aur sklearn se comparison.',
  ],
);
const prob = mathBase(
  'Probability, statistics aur hypothesis tests',
  'Distributions, Bayes, sampling, likelihood, A/B test.',
  ['Bayes: prior x likelihood', 'p-value "galti se hone ki sambhavna" hai, sach hone ki nahi', 'Sample size matter karta hai'],
  'from scipy import stats; stats.ttest_ind(a, b)',
  ['Bayes rule kya hai?', 'P(A|B) = P(B|A) P(A) / P(B). Naye evidence se belief update karna. Spam filter, medical test jaise examples.'],
  ['p-value kya hai?', 'Agar null hypothesis sach hoti to itna extreme data milne ki sambhavna. 0.05 se kam ho to null ko reject karte hain. Ye effect ka size nahi batata.'],
  'Model ki accuracy 2% badhi ya sirf luck tha? Statistics yehi batata hai.',
  ['Normal/Bernoulli distribution samjhe', 'Bayes ka ek example haath se kiya', 'Ek t-test/A-B test chalaya'],
  ['Probability', 'Information theory'], ['Probability for ML', 'Likelihood', 'Cross-entropy'],
  [
    '## Statistics',
    '- Mean, median, variance, std, correlation, sampling, central limit theorem.',
    '## Hypothesis testing',
    '- Null/alternative, p-value, confidence interval, t-test, chi-square, A/B test.',
  ],
  [
    '## Sampling aur CLT',
    '- Bade sample ka mean normal ke paas aata hai, chahe data kaisa bhi ho. Isliye confidence interval bante hain.',
    '## Hypothesis test ka flow',
    '$ t, p = stats.ttest_ind(model_a_scores, model_b_scores); print(p < 0.05)',
    '- Steps: null likho -> test chuno -> p-value -> decision. Multiple tests ho to Bonferroni jaisa correction.',
    '## Confidence interval',
    '$ stats.t.interval(0.95, len(x)-1, loc=x.mean(), scale=stats.sem(x))',
    '## A/B test ki galtiyan',
    '- Beech mein peek karna, chhota sample, kai metrics par fishing, practical significance ignore karna.',
    '## Practice',
    '- Do versions ke conversion rates par A/B test chalao, CI nikalo aur batao ki farak asli hai ya nahi.',
  ],
);

// ---------- Phase 3: Classic ML ----------
const classic = T(0, 2);
classic.t = 'Regression, sklearn aur ML workflow';
classic.d = 'Linear/logistic regression, pipelines, baseline, end-to-end project.';
const trees = {
  t: 'Trees, boosting aur clustering',
  d: 'Decision tree, random forest, gradient boosting (XGBoost), KMeans.',
  k: ['Boosting tabular data ka king', 'Trees ko scaling nahi chahiye', 'Clustering mein "sahi" k ka koi ek jawab nahi'],
  c: 'xgboost.XGBClassifier(n_estimators=300, learning_rate=0.05, max_depth=4).fit(Xtr, ytr)',
  q: ['Random forest vs gradient boosting?', 'RF: kai independent trees ka average (variance kam, parallel). GB: trees ek ke baad ek, pichli galtiyan sudharte hue (bias kam, tuning zyada).'],
  q2: ['KMeans kaise kaam karta hai?', 'k centers random rakho, har point ko nazdeeki center do, centers ko cluster ke mean par le jao, repeat. Scaling zaroori aur k elbow/silhouette se chuno.'],
  x: 'Tabular data par XGBoost/LightGBM aksar neural network ko haraate hain, aur tez bhi hain.',
  cp: ['Decision tree ko plot karke padha', 'RF aur XGBoost compare kiye', 'KMeans par silhouette score nikala'],
  n: [
    '## Decision tree',
    '- Data ko sawaalon se baanta hai (feature <= value). Overfit aasan: `max_depth` limit karo.',
    '## Ensembles',
    '- **Bagging / Random Forest:** kai trees, average.',
    '- **Boosting (GBM, XGBoost, LightGBM):** sequential, galtiyon par focus.',
    '## Clustering',
    '- KMeans, hierarchical, DBSCAN. Unsupervised: labels nahi.',
    '## Feature importance',
    '- Trees batate hain kaun si feature kitni kaam ki (par correlated features par dhyan).',
  ],
  f: [
    '## Tree ka overfit',
    '$ DecisionTreeClassifier(max_depth=5, min_samples_leaf=20).fit(Xtr, ytr)',
    '- Gehra tree train par 100%, test par kharab.',
    '## Random forest',
    '$ RandomForestClassifier(n_estimators=300, n_jobs=-1, random_state=42).fit(Xtr, ytr)',
    '- Kam tuning, achha baseline, `oob_score` free validation.',
    '## XGBoost / LightGBM',
    '$ model = xgboost.XGBClassifier(n_estimators=1000, learning_rate=0.05, early_stopping_rounds=50); model.fit(Xtr, ytr, eval_set=[(Xv, yv)])',
    '- Zaroori knobs: `learning_rate`, `n_estimators`, `max_depth`, `subsample`, `colsample_bytree`. Early stopping ke saath.',
    '## Imbalanced classes',
    '- `scale_pos_weight`/`class_weight`, threshold tuning, accuracy ki jagah PR-AUC.',
    '## KMeans',
    '$ km = KMeans(n_clusters=4, n_init=10, random_state=0).fit(Xs); silhouette_score(Xs, km.labels_)',
    '- Pehle `StandardScaler`. Elbow plot aur silhouette se k.',
    '## DBSCAN aur PCA',
    '- DBSCAN arbit shapes aur noise pakadta hai. PCA se 2D mein plot karke clusters dekho.',
    '## Explain karo',
    '$ shap.TreeExplainer(model).shap_values(Xte)  # har prediction ki wajah',
    '## Practice',
    '- Ek dataset par LogReg, RF, XGBoost compare karo (same CV), feature importance plot karo aur customers ko KMeans se segment karo.',
  ],
};
const evalT = {
  t: 'Evaluation: CV, metrics aur data leakage',
  d: 'Train/test split, cross-validation, overfitting, sahi metrics, leakage pakadna.',
  k: ['Test set sirf ek baar', 'Leakage = jhoota achha score', 'Metric business se chuno'],
  c: 'cross_val_score(pipe, X, y, cv=StratifiedKFold(5, shuffle=True, random_state=0), scoring="f1").mean()',
  q: ['Data leakage kya hai?', 'Train ke time aisi info jo prediction ke waqt milti nahi (future data, target ka copy, test ka stats scaling mein). Score jhootha achha aata hai, production mein girta hai.'],
  q2: ['Accuracy kab bekaar hai?', 'Imbalanced classes mein: 99% negatives ho to "sab negative" bolne par 99% accuracy. Precision/recall/F1/PR-AUC dekho.'],
  x: 'Zyadatar ML project "accha model" nahi, "galat evaluation" se fail hote hain.',
  cp: ['Stratified K-fold chalaya', 'Confusion matrix padhi', 'Ek leakage example pakda aur theek kiya'],
  n: [
    '## Split',
    '- Train / validation / test. Time series mein time ke hisaab se split.',
    '## Cross-validation',
    '- K-fold, stratified K-fold. Model chunne ke liye, test set final check ke liye.',
    '## Metrics',
    '- Classification: precision, recall, F1, ROC-AUC, PR-AUC, confusion matrix. Regression: MAE, RMSE, R2.',
    '## Overfitting / underfitting',
    '- Train score >> val score = overfit. Dono kharab = underfit.',
    '## Data leakage',
    '- Scaling/imputation poore data par fit, target se bani feature, duplicate rows, future info.',
  ],
  f: [
    '## Sahi split',
    '$ Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)',
    '## Pipeline se leakage roko',
    '$ pipe = Pipeline([("sc", StandardScaler()), ("m", LogisticRegression())]); cross_val_score(pipe, X, y, cv=5)',
    '- Scaler har fold ke train par hi fit hota hai.',
    '## Metrics ka matlab',
    '- **Precision:** jo positive bola unme se sahi kitne. **Recall:** asli positives mein se kitne pakde. **F1:** dono ka balance.',
    '$ classification_report(yte, pred); confusion_matrix(yte, pred)',
    '- Fraud/cancer: recall zaroori. Spam: precision zaroori.',
    '## Threshold',
    '- 0.5 magic nahi. PR curve se business ke hisaab se threshold chuno.',
    '## Learning curve',
    '- Data badhane se val score badhta hai? Haan to data lao. Nahi to model/features badlo.',
    '## Leakage ke red flags',
    '- Score "too good to be true", ek feature bahut zyada important, production mein girna.',
    '## Error analysis',
    '- Galat predictions ko dekho: kis type ke samples par fail? Wahi se agla improvement milta hai.',
    '## Practice',
    '- **Project:** house price ya churn predict karo. Baseline -> model -> CV -> error analysis, aur 5 sabse bade errors explain karo.',
  ],
};

// ---------- Phase 6: tracking ----------
const tracking = {
  t: 'Experiment tracking aur monitoring',
  d: 'MLflow/W&B, model versioning, drift aur production monitoring.',
  k: ['Har run ka config + metric log', 'Data aur model version karo', 'Production mein drift hota hai'],
  c: 'with mlflow.start_run(): mlflow.log_params(cfg); mlflow.log_metric("f1", f1); mlflow.sklearn.log_model(model, "model")',
  q: ['Experiment tracking kyun?', 'Kai runs mein yaad nahi rehta kaun sa config/data/code se kaun sa result aaya. Tracking se reproduce aur compare kar sakte ho.'],
  q2: ['Data drift kya hai?', 'Production ka input data training se alag hone lagta hai (naye users, season), model ki quality girti hai. Monitoring aur retraining se handle karte hain.'],
  x: 'Deploy karna aadha kaam hai. Model ko zinda rakhna (monitor + retrain) baaki aadha.',
  cp: ['MLflow ya W&B mein 3 runs log kiye', 'Model ko version/registry mein rakha', 'Ek drift metric (PSI/KS) nikala'],
  n: [
    '## Tracking',
    '- Params, metrics, artifacts, code version, data version: MLflow, Weights & Biases.',
    '## Model registry',
    '- Staging/production stages, rollback.',
    '## Monitoring',
    '- Latency, errors, input drift, prediction drift, aur jahan label mile wahan asli accuracy.',
    '## Retraining',
    '- Schedule ya trigger (drift/performance girne par).',
  ],
  f: [
    '## MLflow',
    '$ mlflow.set_experiment("churn"); mlflow.autolog()',
    '$ mlflow ui   # localhost:5000 par runs compare karo',
    '## Reproducibility',
    '- Seed, `requirements.txt`/lock file, data ka hash/version (DVC), git commit id log karo.',
    '## Drift pakadna',
    '$ from scipy.stats import ks_2samp; ks_2samp(train["age"], live["age"]).pvalue',
    '- PSI, KS test; Evidently jaise tools dashboard dete hain.',
    '## Alerts',
    '- Latency, error rate, empty/odd inputs, prediction distribution badalna: threshold par alert.',
    '## Safe release',
    '- Shadow mode, canary, A/B; pichla model rollback ke liye ready.',
    '## LLM apps ka monitoring',
    '- Prompts/responses ka log (privacy ke saath), cost, latency, thumbs up/down, regression evals.',
    '## Practice',
    '- Apne deployed model par logging lagao, ek drift report banao, aur README mein monitoring plan likho.',
  ],
};

const phase = (n, o) => ({ n, col: `var(--c${n})`, ...o });
const out = [
  phase(0, {
    title: '1. Python aur tools', weeks: 'Month 1-2 (Week 1-8)',
    goal: 'Python, NumPy, pandas, Matplotlib, SQL, Git, Jupyter: data ko saaf karna aur dikhana.',
    tasks: [T(0, 0), T(0, 3), tools],
    gate: ['Messy dataset ko khud clean kiya aur chart banaye', 'Ek SQL query (JOIN + GROUP BY) likhi', 'Project GitHub par README ke saath hai'],
    proj: 'Ek public dataset explore karo aur findings ka write-up likho (charts ke saath).',
  }),
  phase(1, {
    title: '2. Maths', weeks: 'Month 2-3 (Week 9-12)',
    goal: 'Linear algebra, calculus aur probability jitni ML samajhne ke liye chahiye.',
    tasks: [linalg, calc, prob],
    gate: ['Gradient descent khud NumPy mein likha', 'Bayes aur p-value samjha sakta hoon', 'Matrix shapes bina galti ke debug karta hoon'],
    proj: 'Sirf NumPy se linear regression gradient descent ke saath, loss curve ke saath.',
  }),
  phase(2, {
    title: '3. Classic machine learning', weeks: 'Month 3-4 (Week 13-16)',
    goal: 'Regression, trees, boosting, clustering aur sahi evaluation.',
    tasks: [classic, trees, evalT],
    gate: ['Train/val/test aur CV sahi se kiya', 'Leakage ka ek example samjha sakta hoon', 'Ek model ko honestly evaluate karke errors explain kiye'],
    proj: 'House prices ya customer churn predict karo aur errors explain karo.',
  }),
  phase(3, { ...Object.fromEntries(['goal', 'gate', 'proj'].map((k) => [k, old[1][k]])), title: '4. Deep learning', weeks: 'Month 5-6 (Week 17-24)', tasks: old[1].tasks }),
  phase(4, { ...Object.fromEntries(['goal', 'gate', 'proj'].map((k) => [k, old[2][k]])), title: '5. LLMs aur generative AI', weeks: 'Month 7-8 (Week 25-32)', tasks: old[2].tasks }),
  phase(5, {
    title: '6. Deployment aur job search', weeks: 'Month 9-10 (Week 33-40)',
    goal: 'Model ko online daalna, monitor karna aur 3 strong projects ke saath job ke liye tayyar hona.',
    tasks: [T(3, 0), tracking, T(3, 1), T(3, 2), T(3, 3)],
    gate: old[3].gate,
    proj: 'Apna best model/app public demo ke saath deploy karo aur GitHub par 3 projects clear README ke saath rakho.',
  }),
];
// Q&A ka field "n" order se phase tasks ke naam badle; purane phase titles ke 'n' fields ka koi use nahi
fs.writeFileSync(file, JSON.stringify(out, null, 1));
console.log('aiml', out.length, 'phases', out.map((p) => p.tasks.length).join('/'));
