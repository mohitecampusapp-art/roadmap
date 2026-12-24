import { c, o, g } from './h.js';

// "scikit-learn" guide ko deep karne wala extra content
export default {
  more: {
    '1.': [
      '## ML workflow aur sklearn ki API ka design',
      g({ title: 'ML project ka flow', n: [['p', 'Problem|+ metric', 20, 80, 'client'], ['d', 'Data|split first', 160, 80, 'db'], ['e', 'EDA +|features', 300, 80, 'svc'], ['m', 'Baseline|model', 440, 80, 'svc'], ['t', 'Tune +|validate (CV)', 580, 80, 'svc'], ['f', 'Final test|+ deploy', 720, 80, 'hl']], e: [['p', 'd', '', {}], ['d', 'e', '', {}], ['e', 'm', '', {}], ['m', 't', '', {}], ['t', 'f', '', {}]], note: 'Test set sirf aakhir me, ek baar.' }),
      '- **Supervised** (labels hain): regression (number) / classification (class). **Unsupervised:** clustering, dimensionality reduction. **Semi/Self-supervised, Reinforcement** alag.',
      '- **sklearn API (consistent):** `Estimator.fit(X, y)` seekho, `predict(X)` prediction, `transform(X)` (preprocessors), `score(X, y)`. `X` shape `(n_samples, n_features)`, `y` shape `(n_samples,)`.',
      c(`from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y)   # stratify: class ratio same

model = LogisticRegression(max_iter=1000)
model.fit(X_train, y_train)
print(model.score(X_test, y_test))`),
      '- **Sabse pehle baseline:** majority class / mean predictor (`DummyClassifier`). Agar tumhara model isse thoda hi behtar hai to features ya problem par dhyan do.',
      '- **Golden rule:** test set ko tuning ya preprocessing fit karne me kabhi use mat karo. Data **leakage** sabse bada silent bug hai.',
      '- **Bias-variance:** underfit (high bias: train aur test dono kharab) vs overfit (high variance: train achha, test kharab). Fix: simple <-> complex model, regularization, zyada data, features.',
    ],
    '2.': [
      '## Preprocessing: kab kaun sa transformer',
      c(`from sklearn.preprocessing import StandardScaler, MinMaxScaler, OneHotEncoder, OrdinalEncoder
from sklearn.impute import SimpleImputer
from sklearn.compose import ColumnTransformer

num = ["age", "income"];  cat = ["city", "plan"]
pre = ColumnTransformer([
    ("num", Pipeline([("imp", SimpleImputer(strategy="median")), ("sc", StandardScaler())]), num),
    ("cat", Pipeline([("imp", SimpleImputer(strategy="most_frequent")),
                      ("oh", OneHotEncoder(handle_unknown="ignore"))]), cat),
])`),
      '- **StandardScaler** (mean 0, sd 1): linear models, SVM, KNN, neural nets, PCA ke liye zaroori (distance/gradient scale par depend). **MinMaxScaler** (0..1): bounded inputs. **RobustScaler** outliers ke liye. **Trees/forests ko scaling ki zaroorat nahi.**',
      '- **Encoding:** nominal -> OneHot (`handle_unknown="ignore"` taaki test me naya category crash na kare); ordinal -> OrdinalEncoder; bahut zyada categories (1000+) -> target/frequency encoding ya embeddings (leakage se savdhan: CV ke andar karo).',
      '- **Imputation:** median numeric, most_frequent categorical, `add_indicator=True` se "missing tha" ka flag; KNNImputer/IterativeImputer behtar par dheema.',
      '- **Skewed features:** `np.log1p` ya `PowerTransformer`. **Feature engineering** aksar model badalne se zyada fayda deta hai (date se day-of-week, ratios, aggregates).',
      '- **fit_transform sirf train par, transform test par.** Galti: poore data par scaler fit karna = leakage.',
    ],
    '3.': [
      '## Pipeline kyun zaroori hai',
      c(`from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import cross_val_score

clf = Pipeline([("pre", pre), ("model", RandomForestClassifier(n_estimators=300, random_state=0))])
scores = cross_val_score(clf, X, y, cv=5, scoring="roc_auc")
print(scores.mean(), scores.std())
clf.fit(X_train, y_train)
clf.predict(X_test)`),
      '- **Fayde:** (1) leakage nahi: CV ke har fold me preprocessing sirf train hisse par fit, (2) ek object = poora flow (save/deploy aasaan), (3) hyperparameter search poore pipeline par (`pre__num__sc`, `model__max_depth`).',
      '- Parameter naam: `step__param` (double underscore). `clf.named_steps["model"].feature_importances_`.',
      '- **Custom transformer:** `BaseEstimator, TransformerMixin` se class jisme `fit` aur `transform`; ya `FunctionTransformer(np.log1p)`.',
      '- Production me **wahi pipeline** train aur serve me: training-serving skew (alag preprocessing code) bahut common bug.',
    ],
    '4.': [
      '## Regression: models aur metrics',
      c(`from sklearn.linear_model import LinearRegression, Ridge, Lasso, ElasticNet
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import numpy as np

m = Ridge(alpha=1.0).fit(X_train, y_train)
pred = m.predict(X_test)
mae  = mean_absolute_error(y_test, pred)
rmse = np.sqrt(mean_squared_error(y_test, pred))
r2   = r2_score(y_test, pred)`),
      '- **Metrics:** **MAE** (average galti, interpretable, outliers se kam prabhavit), **RMSE** (bade errors ko zyada saza), **R^2** (variance explained; 0 = mean predictor ke barabar, negative bhi ho sakta hai), **MAPE** (% error, zero ke paas problem).',
      '- **Regularization:** **Ridge (L2)** weights chhote rakhta hai (multicollinearity me achha), **Lasso (L1)** kuch weights ko exactly 0 karta hai (feature selection), **ElasticNet** dono. `alpha` badhao = zyada regularization = kam overfit.',
      '- **Linear regression assumptions** (linearity, independent errors, constant variance); non-linear ke liye `PolynomialFeatures` ya trees/GBM. Target skewed ho to `TransformedTargetRegressor(func=np.log1p, inverse_func=np.expm1)`.',
      '- **Residual plot** dekho: pattern ho to model kuch miss kar raha hai.',
    ],
    '5.': [
      '## Classification: threshold, probability aur metrics',
      c(`from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score, precision_recall_curve

proba = model.predict_proba(X_test)[:, 1]
pred  = (proba >= 0.5).astype(int)          # threshold tum control karte ho
print(confusion_matrix(y_test, pred))
print(classification_report(y_test, pred))
print("AUC", roc_auc_score(y_test, proba))`),
      c(`Confusion matrix:        Predicted 0   Predicted 1
Actual 0               TN            FP   (false alarm)
Actual 1               FN (miss)     TP

Precision = TP/(TP+FP)  "positive kaha to kitna sahi"      -> false alarm mehnga ho (spam folder)
Recall    = TP/(TP+FN)  "asli positives me kitne pakde"    -> miss mehnga ho (cancer, fraud)
F1        = 2PR/(P+R)   balance;   Accuracy = (TP+TN)/total (imbalance me dhokha)

Example: TP=40, FP=10, FN=20, TN=930 -> P=0.80, R=0.667, F1=0.727, Acc=0.97`),
      '- **ROC-AUC:** random positive ko random negative se upar rank karne ki probability (0.5 = random, 1 = perfect); threshold-independent. **Imbalanced** me **PR-AUC** zyada informative.',
      '- **Threshold tuning:** business cost ke hisab se (recall 90% chahiye to threshold girao, precision gir jayegi). `precision_recall_curve` se chuno, validation par.',
      '- **Algorithms:** LogisticRegression (baseline, interpretable, calibrated), KNN, SVM, NaiveBayes (text), Trees/Forests/GBM (tabular ka king). **Calibration:** probabilities sach me probabilities hain? `CalibratedClassifierCV`.',
      '- Multi-class: `average="macro"` (sab classes barabar) vs `"weighted"`/`"micro"`.',
    ],
    '6.': [
      '## Trees, Random Forest, Gradient Boosting',
      '- **Decision tree:** features par if-else splits jo impurity (Gini/entropy) ghatate hain. Fayda: interpretable, scaling nahi chahiye, non-linear. Nuksan: **deep tree overfit** (`max_depth`, `min_samples_leaf` se roko).',
      c(`Gini = 1 - sum(p_k^2)
Node me 6 positive, 4 negative:  Gini = 1 - (0.6^2 + 0.4^2) = 1 - 0.52 = 0.48
Pure node (sab ek class): Gini = 0 ;  50-50: Gini = 0.5`),
      '- **Random Forest = bagging:** kai trees alag bootstrap samples + random feature subsets par, predictions average/vote. Variance kam, overfit kam, robust; `n_estimators`, `max_depth`, `max_features`. **OOB score** free validation.',
      '- **Gradient Boosting:** trees **sequence** me, har naya tree pichhle ki galtiyan (residuals) theek karta hai. XGBoost / LightGBM / CatBoost tabular data par aksar sabse achhe. Key params: `learning_rate` (chhota + zyada trees), `n_estimators`, `max_depth`, `subsample`; **early stopping** validation set par.',
      c(`from sklearn.ensemble import HistGradientBoostingClassifier   # sklearn ka tez, missing values handle
gb = HistGradientBoostingClassifier(learning_rate=0.1, max_depth=6, early_stopping=True, random_state=0)
gb.fit(X_train, y_train)`),
      '- **Feature importance** (impurity-based biased hota hai high-cardinality ki taraf) -> `permutation_importance` ya SHAP (explain karne ke liye).',
      '- Bagging (variance kam, parallel) vs Boosting (bias kam, sequential, overfit ho sakta).',
    ],
    '7.': [
      '## Clustering aur PCA ka sahi use',
      c(`from sklearn.cluster import KMeans, DBSCAN
from sklearn.metrics import silhouette_score
from sklearn.decomposition import PCA

Xs = StandardScaler().fit_transform(X)                 # clustering se pehle scale zaroori
for k in range(2, 8):
    km = KMeans(n_clusters=k, n_init=10, random_state=0).fit(Xs)
    print(k, km.inertia_, silhouette_score(Xs, km.labels_))`),
      '- **K-means:** k clusters, centers ke paas points; spherical, similar size clusters maanta hai; k pehle batana padta hai. **Elbow** (inertia ka mod) aur **silhouette** (-1..1, ucha achha) se k chuno. Outliers aur non-spherical par kharab.',
      '- **DBSCAN:** density based, k nahi chahiye, noise points (-1) pehchanta hai, arbitrary shapes; `eps`, `min_samples` tune. **Hierarchical** (dendrogram), **GMM** (soft clusters).',
      '- **PCA:** features ko aise naye orthogonal axes me badalta hai jo variance zyada se zyada rakhein. `explained_variance_ratio_` dekho; 95% variance ke liye `PCA(n_components=0.95)`. Scale pehle karo. Use: visualization (2D), noise/redundancy kam, speed. Components interpret karna mushkil.',
      '- **t-SNE / UMAP:** sirf visualization ke liye (distances/axes ka seedha matlab nahi).',
      '- Clustering me "sahi jawab" nahi hota: validate business meaning se (customer segments ko naam do aur actionable dekho).',
    ],
    '8.': [
      '## Cross-validation aur sahi evaluation',
      c(`from sklearn.model_selection import StratifiedKFold, cross_validate, TimeSeriesSplit, GroupKFold

cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=0)
res = cross_validate(clf, X, y, cv=cv, scoring=["roc_auc", "f1"], return_train_score=True)
print(res["test_roc_auc"].mean(), res["test_roc_auc"].std())
print(res["train_roc_auc"].mean())          # train >> test => overfit`),
      '- **K-fold:** data k hisson me, har baar ek test baaki train; average score + std (stability). **Stratified** class ratio bachata hai.',
      '- **Time series:** random split galat (future se past predict). `TimeSeriesSplit` ya train = pehle ka, test = baad ka. **GroupKFold:** same user/patient ki rows train aur test dono me na jayein (leakage).',
      '- **Train/validation/test:** tuning validation/CV par, test aakhir me ek baar. Test par baar-baar dekh ke sudharoge to test bhi "train" ban jata hai.',
      '- **Learning curve:** train sizes vs score: gap bada = variance (zyada data/regularization), dono kam = bias (complex model/features).',
      '- **Leakage ke udaharan:** target se bana feature, poore data par scaling/imputation, test ka future data, duplicates train/test me. Score "too good to be true" ho to shak karo.',
    ],
    '9.': [
      '## Tuning, imbalance aur model save',
      c(`from sklearn.model_selection import RandomizedSearchCV
from scipy.stats import randint, loguniform

search = RandomizedSearchCV(
    clf,
    param_distributions={"model__n_estimators": randint(100, 600),
                         "model__max_depth": randint(3, 20),
                         "model__min_samples_leaf": randint(1, 20)},
    n_iter=30, cv=5, scoring="roc_auc", n_jobs=-1, random_state=0)
search.fit(X_train, y_train)
print(search.best_params_, search.best_score_)
best = search.best_estimator_`),
      '- **GridSearch** (sab combos, chhota space) vs **RandomizedSearch** (zyada efficient) vs **Optuna** (smart/Bayesian). Pehle bade-bade ranges, phir zoom.',
      '## Imbalanced data',
      c(`# 1) class_weight (sabse pehle ye)
RandomForestClassifier(class_weight="balanced")
# 2) threshold tuning (precision/recall trade-off)
# 3) resampling (imbalanced-learn): SMOTE, undersampling -- sirf TRAIN fold me, pipeline (imblearn.Pipeline) ke andar
# 4) sahi metric: PR-AUC, recall@precision, F-beta; accuracy nahi`),
      '- **Save/load:** `joblib.dump(best, "model.joblib")`, `joblib.load`. Sath me sklearn/Python versions aur feature order note karo (version mismatch par load toot sakta hai). Model ke saath **preprocessing pipeline** save karo.',
      '- **Deploy:** FastAPI endpoint me model startup par load; input validation (Pydantic); monitoring: input drift, prediction distribution, delayed labels se performance, retraining trigger.',
    ],
    '10.': [
      '## Interview Q&A aur project template',
      '- **Overfitting kya, kaise rokte?** Train achha test kharab; zyada data, simpler model, regularization, early stopping, CV, dropout/pruning.',
      '- **Bias vs variance?** Underfit vs overfit; model complexity ka tradeoff.',
      '- **Precision vs recall kab kya?** Fraud/cancer me recall, spam me precision; F1/PR-AUC se balance.',
      '- **Random forest vs gradient boosting?** Parallel bagging (variance kam, robust) vs sequential boosting (zyada accurate par tune/overfit risk).',
      '- **Data leakage kya, example?** Test info train me aana: poore data par scaler fit, target-derived feature.',
      '- **Imbalanced data kaise handle?** class_weight, threshold, PR-AUC, resampling train me hi.',
      '- **Scaling kab zaroori?** Distance/gradient based (KNN, SVM, linear, NN, PCA); trees me nahi.',
      '- **L1 vs L2?** L1 sparse (feature selection), L2 shrink (multicollinearity).',
      '- **Cross-validation kyun?** Ek split ki luck se bachne ke liye stable estimate.',
      '- **Model production me kharab ho gaya (drift)?** Data/concept drift monitor, retrain, shadow/canary, fallback.',
      '## Project template (README me ye sections)',
      '- Problem + business metric -> data description -> EDA insights -> baseline score -> final pipeline + CV score -> error analysis (kahan galat) -> feature importance/SHAP -> limitations -> deploy (API/Streamlit) -> next steps.',
    ],
  },
  add: [
    {
      title: '11. End-to-end project: Customer churn prediction (poora code)',
      def: 'An end-to-end tabular ML project splits data first, builds a preprocessing and model pipeline, evaluates with stratified cross-validation and PR-AUC, tunes the decision threshold for business cost, explains the model and saves the whole pipeline for serving.',
      lines: [
        '## Problem',
        'Telecom customers ka `churn` (0/1, ~15% positive). Goal: churn hone wale customers pehle pakadna taaki retention offer bheja ja sake. Offer ka cost: Rs 200; churn ka nuksan: Rs 2000. Isliye **recall** zaroori par bekaar offers bhi mehnge.',
        '## Code',
        c(`import pandas as pd, numpy as np, joblib
from sklearn.model_selection import train_test_split, StratifiedKFold, cross_val_score
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.impute import SimpleImputer
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.dummy import DummyClassifier
from sklearn.metrics import average_precision_score, precision_recall_curve, classification_report

df = pd.read_csv("churn.csv")
y = df.pop("churn"); df = df.drop(columns=["customer_id"])      # id feature nahi
X_tr, X_te, y_tr, y_te = train_test_split(df, y, test_size=0.2, stratify=y, random_state=0)

num = X_tr.select_dtypes("number").columns.tolist()
cat = X_tr.select_dtypes(exclude="number").columns.tolist()
pre = ColumnTransformer([
    ("num", Pipeline([("i", SimpleImputer(strategy="median")), ("s", StandardScaler())]), num),
    ("cat", OneHotEncoder(handle_unknown="ignore"), cat)])

models = {
    "dummy": DummyClassifier(strategy="prior"),
    "logreg": LogisticRegression(max_iter=2000, class_weight="balanced"),
    "hgb": HistGradientBoostingClassifier(learning_rate=0.08, max_depth=5, random_state=0),
}
cv = StratifiedKFold(5, shuffle=True, random_state=0)
for name, m in models.items():
    pipe = Pipeline([("pre", pre), ("m", m)])
    s = cross_val_score(pipe, X_tr, y_tr, cv=cv, scoring="average_precision")
    print(f"{name:7s} PR-AUC {s.mean():.3f} +- {s.std():.3f}")`),
        '## Threshold ko business cost se chuno',
        c(`best = Pipeline([("pre", pre), ("m", models["hgb"])]).fit(X_tr, y_tr)
proba = best.predict_proba(X_te)[:, 1]
print("PR-AUC (test):", average_precision_score(y_te, proba))

def profit(th, offer_cost=200, saved_value=2000, save_rate=0.4):
    pred = proba >= th
    tp = (pred & (y_te == 1)).sum(); fp = (pred & (y_te == 0)).sum()
    return tp * save_rate * saved_value - (tp + fp) * offer_cost

ths = np.linspace(0.05, 0.8, 40)
th_best = max(ths, key=profit)
print("best threshold:", round(th_best, 2), "profit:", profit(th_best))
print(classification_report(y_te, proba >= th_best))`),
        '## Explain aur save',
        c(`from sklearn.inspection import permutation_importance
r = permutation_importance(best, X_te, y_te, n_repeats=5, scoring="average_precision", random_state=0)
imp = pd.Series(r.importances_mean, index=X_te.columns).sort_values(ascending=False)
print(imp.head(8))                                  # kaun se features zyada asar daalte hain

joblib.dump({"pipeline": best, "threshold": float(th_best)}, "churn_model.joblib")`),
        '## Project ke 6 sawal jo interviewer puchega',
        '- Baseline se kitna behtar? (dummy vs logreg vs hgb) | Leakage kaise roka? (split pehle, pipeline CV) | Metric kyun PR-AUC? (imbalance) | Threshold kaise chuna? (profit curve) | Model kyun galat karta? (error analysis, segments) | Production me drift kaise dekhoge? (input stats, monitoring, retrain).',
        '> `churn.csv` ke liye Kaggle ka "Telco Customer Churn" dataset use kar sakte ho. Poora notebook + README GitHub par daalo.',
      ],
    },
  ],
};
