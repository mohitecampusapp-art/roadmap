import { c, o, g } from './h.js';

// "Statistics" guide ko deep karne wala extra content (saare numbers calculate karke check kiye gaye hain)
export default {
  more: {
    '1.': [
      '## Data ke types aur sahi statistic chunna',
      c(`Categorical -> Nominal  (city, color)         : mode, counts, bar chart
             -> Ordinal  (low/mid/high, rating) : median, mode
Numerical   -> Discrete   (orders count)       : mean, median, histogram
             -> Continuous (height, price)      : mean, sd, histogram, boxplot`),
      '- **Population vs sample:** population = poora group (saare users), sample = uska hissa. Hum sample se population ke baare me **inference** karte hain. Population ke numbers **parameters** (mu, sigma), sample ke **statistics** (x-bar, s).',
      '- **Sampling bias:** survey sirf online logon ka, survivorship bias (sirf bache hue dikhte), selection bias. Bada sample bias ko theek nahi karta; random aur representative sample chahiye.',
      '- **Descriptive vs inferential:** descriptive = data ko summarize karna; inferential = sample se population ke baare me conclusion (CI, hypothesis tests).',
      '- **Variable roles:** independent (cause/feature), dependent (outcome/target), confounder (dono ko prabhavit karne wala chhupa factor: garmi -> ice cream aur drowning dono badhte hain).',
    ],
    '2.': [
      '## Mean, median, sd ka sahi use (worked example)',
      'Data: `[2, 4, 4, 4, 5, 5, 7, 9]` (n = 8).',
      c(`mean   = (2+4+4+4+5+5+7+9) / 8 = 40/8 = 5
median = (4 + 5) / 2 = 4.5          # beech ke 2 elements
mode   = 4
range  = 9 - 2 = 7

Squared deviations: (2-5)^2=9, 1, 1, 1, 0, 0, 4, 16  => sum = 32
Population variance  = 32 / 8 = 4       -> sd = 2
Sample variance      = 32 / 7 = 4.571   -> s  = 2.138    (n-1: Bessel correction)`),
      '- **n-1 kyun:** sample ka mean data ke bahut kareeb hota hai, isliye sample se nikla spread asli spread se chhota aata hai. n-1 se divide karne par variance ka estimate unbiased hota hai. (NumPy `np.std` default population (ddof=0); `ddof=1` sample; pandas `.std()` default sample.)',
      c(`import numpy as np
x = np.array([2, 4, 4, 4, 5, 5, 7, 9])
x.mean(), np.median(x), x.std(), x.std(ddof=1)     # 5.0 4.5 2.0 2.138...`),
      '- **Skew:** right-skewed data (income, house price) me mean > median (bade outliers kheenchte hain). Isliye income ke liye **median** report karo. Symmetric data me mean ~ median.',
      '- **Quartiles/IQR:** Q1 (25%), Q2 (median), Q3 (75%); IQR = Q3 - Q1. **Outlier rule:** `x < Q1 - 1.5*IQR` ya `x > Q3 + 1.5*IQR`. **Boxplot** yehi dikhata hai.',
      '- **Z-score:** `z = (x - mean) / sd` (kitne sd door). Upar ke data me x = 9: `z = (9-5)/2 = 2`. Aam taur par |z| > 3 anomaly.',
      '- **Coefficient of variation:** `sd / mean` alag scale ke data ka spread compare karne ke liye.',
    ],
    '3.': [
      '## Probability: rules aur Bayes (verified numbers)',
      '- **Basic:** `P(A) = favorable / total`. Complement `P(not A) = 1 - P(A)`. **Addition:** `P(A or B) = P(A) + P(B) - P(A and B)`. **Multiplication (independent):** `P(A and B) = P(A) * P(B)`. **Conditional:** `P(A|B) = P(A and B) / P(B)`.',
      '- **Independent vs mutually exclusive:** exclusive events saath nahi ho sakte (die par 2 aur 5); independent me ek ka hona doosre ko nahi badalta (do alag die). Exclusive events (probability > 0) independent nahi hote.',
      '- **Combinatorics:** permutations `n!/(n-r)!` (order matter), combinations `n!/(r!(n-r)!)` (order nahi).',
      '## Bayes theorem: medical test wala classic',
      'Bimari 1% logon me hai. Test: sensitivity 99% (bimar ko positive), specificity 95% (healthy ko negative, yaani false positive 5%). Test **positive** aaya, asli me bimar hone ki probability?',
      c(`P(D)=0.01, P(+|D)=0.99, P(+|no D)=0.05

P(+) = 0.99*0.01 + 0.05*0.99 = 0.0099 + 0.0495 = 0.0594
P(D|+) = P(+|D) * P(D) / P(+) = 0.0099 / 0.0594 = 0.1667   (sirf ~16.7%!)`),
      '**Sabak:** jab condition bahut rare ho (base rate kam), to achhe test ke baad bhi zyadatar positives **false positive** hote hain. Fraud detection, spam, cancer screening me yehi hota hai: **precision base rate par depend karti hai**. (Isi liye accuracy akeli bharosemand nahi.)',
      c(`# Simulation se verify
import numpy as np
rng = np.random.default_rng(0)
n = 1_000_000
sick = rng.random(n) < 0.01
pos = np.where(sick, rng.random(n) < 0.99, rng.random(n) < 0.05)
print(sick[pos].mean())      # ~0.167`),
      '- **Expected value:** `E[X] = sum(x * P(x))`. Die ka: `(1+2+...+6)/6 = 3.5`. **Law of large numbers:** sample bada hone par sample mean asli mean ke paas aata hai.',
    ],
    '4.': [
      '## Distributions: kab kaun',
      c(`Bernoulli  : ek trial, success/fail (click karta/nahi)
Binomial   : n trials me kitne success.  P(X=k) = C(n,k) p^k (1-p)^(n-k)
             Example: 5 sikke, exactly 3 heads = C(5,3)*0.5^5 = 10/32 = 0.3125
Poisson    : fixed samay me events ki ginti (rare, independent): calls/hour, bugs/day; mean = variance = lambda
Uniform    : sab outcomes barabar
Normal     : bell curve, mean mu, sd sigma  (height, errors, averages)
Exponential: do events ke beech ka samay (Poisson ka dost)
Log-normal : right-skewed positive (income, latency)`),
      g({ title: 'Normal distribution ka 68-95-99.7 rule', t: 'bar', i: [['mu +- 1 sd', 68, '#38bdf8', '68%'], ['mu +- 2 sd', 95, '#34d399', '95%'], ['mu +- 3 sd', 99.7, '#fbbf24', '99.7%']] }),
      '- **Standard normal** (mu=0, sd=1): `z = (x - mu)/sigma`. Z-table/`scipy.stats.norm.cdf(z)` se probability. `norm.cdf(1.96) = 0.975` (isi se 95% CI ka 1.96 aata hai).',
      c(`from scipy import stats
stats.norm.cdf(1.96)              # 0.975
stats.norm.ppf(0.975)             # 1.96   (inverse)
stats.binom.pmf(3, 5, 0.5)        # 0.3125
stats.poisson.pmf(2, mu=3)        # P(exactly 2 events jab avg 3) = 0.224
1 - stats.norm.cdf(2)             # P(Z > 2) ~ 0.0228`),
      '- **Real data normal nahi hota:** QQ-plot/Shapiro test se check karo; skewed ho to log transform ya non-parametric tests.',
    ],
    '5.': [
      '## Sampling aur Central Limit Theorem (CLT)',
      '**CLT:** population kisi bhi shape ki ho (skewed bhi), agar sample size bada (aam taur par n >= 30) ho, to **sample means ka distribution lagbhag normal** hota hai, mean = mu, aur spread = **standard error** `SE = sigma / sqrt(n)`.',
      c(`import numpy as np
rng = np.random.default_rng(1)
pop = rng.exponential(scale=2, size=100_000)       # bahut skewed
means = [rng.choice(pop, 50).mean() for _ in range(5000)]
print(np.mean(means), np.std(means))               # mean ~2.0,  sd ~ 2/sqrt(50) = 0.283`),
      '- **SE** sample size ke saath sikudta hai par **sqrt** se: precision double karni ho to sample **4x** chahiye. 100 se 400 users: SE aadha.',
      '- **Sampling methods:** simple random, **stratified** (groups me baant ke har se random), cluster, systematic, convenience (biased). Stratified rare groups ko represent karne me madad karta hai.',
      '- **Bootstrap:** data se hi baar-baar replacement ke saath resample karke statistic ka distribution banana, jab formula na ho (median, ratio) ya shak ho.',
      c(`boot = [np.median(rng.choice(x, len(x), replace=True)) for _ in range(5000)]
np.percentile(boot, [2.5, 97.5])     # median ka 95% bootstrap CI`),
    ],
    '6.': [
      '## Confidence interval: sahi matlab',
      'Sample: n = 100, mean = 52, sd = 10. Population mean ka 95% CI?',
      c(`SE = s / sqrt(n) = 10 / 10 = 1
95% CI = mean +- 1.96 * SE = 52 +- 1.96 = (50.04, 53.96)
(n chhota ho to z ki jagah t-distribution: scipy.stats.t.interval)`),
      c(`from scipy import stats
stats.t.interval(0.95, df=99, loc=52, scale=1)     # (50.02, 53.98)  t thoda chauda`),
      '- **Sahi interpretation:** "Agar hum ye experiment bahut baar dohraein, to aise banaye gaye 95% intervals me asli mean aayega." **Galat:** "asli mean 95% probability se isi interval me hai" (asli mean fixed hai, interval randomly badalta hai).',
      '- **Width kisse badalti:** zyada confidence (99%) -> chauda; zyada n -> sankra; zyada variability -> chauda.',
      '- **Proportion ka CI:** `p +- 1.96 * sqrt(p(1-p)/n)`. Example: 200 me se 30 ne click kiya, p = 0.15: SE = sqrt(0.15*0.85/200) = 0.0252, CI = 0.15 +- 0.049 = (10.1%, 19.9%).',
      '- **Margin of error** = 1.96 * SE. Survey me "+-3%" ke liye ~1000 respondents.',
    ],
    '7.': [
      '## Hypothesis testing: poora flow ek example ke saath',
      '**Setup:** purani site ka average session 50 min tha. Nayi design par 100 users ka sample: mean 52, sd 10. Kya sach me badla?',
      c(`H0 (null)       : mu = 50    (koi farak nahi)
H1 (alternative): mu != 50   (two-sided)
alpha = 0.05

z = (52 - 50) / (10 / sqrt(100)) = 2 / 1 = 2.0
p-value = 2 * P(Z > 2) = 2 * 0.0228 = 0.0455   (< 0.05)
=> H0 reject: statistically significant`),
      c(`from scipy import stats
stats.ttest_1samp(sample, 50)                  # sample array se
stats.ttest_ind(a, b, equal_var=False)         # do groups (Welch)
stats.ttest_rel(before, after)                 # paired
stats.chi2_contingency(table)                  # categorical vs categorical
stats.mannwhitneyu(a, b)                       # non-normal me`),
      '- **p-value kya hai:** "Agar H0 sach ho, to itna ya isse zyada extreme data milne ki probability." Ye **H0 sach hone ki probability nahi hai**, aur effect ka size bhi nahi batata.',
      '- **Errors:** Type I (false positive, probability alpha) = jab farak nahi tha par maan liya. Type II (false negative, beta) = asli farak miss. **Power = 1 - beta** (asli farak pakadne ki capacity, aam target 80%).',
      '- **Statistical vs practical significance:** bahut bade sample me 0.01% ka farak bhi "significant" aata hai par business ke liye bekar. Hamesha **effect size + CI** report karo.',
      '- **Multiple testing:** 20 tests karo to ek "significant" yoonhi mil jata hai (alpha = 5%). Bonferroni (alpha/m) ya FDR correction.',
      '- **p-hacking:** data dekh-dekh ke test badalna/rukna. Pehle se hypothesis, metric aur sample size tay karo.',
    ],
    '8.': [
      '## A/B testing: design se decision tak',
      '**Example:** control 2000 users me 200 conversions (10%), variant 2000 me 250 (12.5%). Kya variant behtar hai?',
      c(`p1 = 0.10, p2 = 0.125, n = 2000 har group
pooled p = (200 + 250) / 4000 = 0.1125
SE = sqrt( 0.1125 * 0.8875 * (2/2000) ) = 0.00999
z  = (0.125 - 0.10) / 0.00999 = 2.50     -> p ~ 0.012  (< 0.05): significant
Lift = +2.5 points (relative +25%)`),
      c(`from statsmodels.stats.proportion import proportions_ztest
proportions_ztest([200, 250], [2000, 2000])    # z ~ -2.5, p ~ 0.012`),
      '## Sample size pehle nikalo',
      'Baseline 10%, minimum detectable effect: 10% -> 12% (alpha 0.05, power 80%):',
      c(`n per group = (z_a/2 + z_b)^2 * [p1(1-p1) + p2(1-p2)] / (p2 - p1)^2
            = (1.96 + 0.84)^2 * [0.09 + 0.1056] / 0.0004
            = 7.84 * 0.1956 / 0.0004  ~ 3,834 users per group`),
      '- **Chhota effect = bahut bada sample.** Experiment chalane se pehle duration nikalo; beech me **peeking** (roz dekh ke jaldi rok dena) false positives badhata hai: fixed horizon ya sequential testing.',
      '- **Checklist:** random assignment (user-level), ek primary metric + guardrail metrics (latency, refunds), SRM check (traffic split 50/50 me sach me mila?), novelty effect, weekly seasonality (kam se kam 1-2 hafte), network effects/interference.',
      '- **Decision:** significant + practical lift + guardrails theek -> ship. Significant par chhota -> cost dekho. Insignificant -> "farak nahi mila" (ye "farak nahi hai" nahi hai: power dekho).',
    ],
    '9.': [
      '## Correlation aur regression (worked example)',
      'Data: x = `[1, 2, 3, 4, 5]` (padhai ke ghante), y = `[2, 4, 5, 4, 5]` (marks).',
      c(`mean x = 3, mean y = 4
Sxy = sum((x-3)(y-4)) = 6,  Sxx = 10,  Syy = 6
r = Sxy / sqrt(Sxx * Syy) = 6 / sqrt(60) = 0.775
slope b = Sxy / Sxx = 0.6,   intercept a = 4 - 0.6*3 = 2.2
=> y-hat = 2.2 + 0.6 x      R^2 = r^2 = 0.60   (marks ke 60% variation ko x samjhata hai)`),
      c(`import numpy as np
x = np.array([1, 2, 3, 4, 5]); y = np.array([2, 4, 5, 4, 5])
np.corrcoef(x, y)[0, 1]            # 0.7746
np.polyfit(x, y, 1)                # [0.6 2.2]`),
      '- **Pearson r** (linear, -1..1), **Spearman** (rank, monotonic, outliers se safe). r = 0 matlab linear relation nahi, koi bhi relation nahi (U-shape ka r ~ 0 ho sakta hai): plot zaroor dekho (Anscombe quartet).',
      '- **Correlation != causation:** confounder, reverse causation, coincidence. Causation ke liye randomized experiment ya causal inference.',
      '- **Regression assumptions:** linearity, independent errors, constant variance (homoscedasticity), errors roughly normal, kam multicollinearity. **Residual plot** dekho.',
      '- **R^2 vs adjusted R^2:** features jodne se R^2 hamesha badhta hai; adjusted penalty deta hai. Overfitting ke liye test data par check karo.',
    ],
    '10.': [
      '## Bayesian soch aur interview Q&A',
      '- **Frequentist vs Bayesian:** frequentist: parameter fixed, probability repeated experiments ka frequency (p-value, CI). Bayesian: parameter par belief (prior) + data (likelihood) = updated belief (posterior): `posterior ∝ likelihood * prior`.',
      c(`Coin: prior Beta(1,1) (kuch pata nahi). 10 flips me 7 heads.
Posterior = Beta(1+7, 1+3) = Beta(8, 4)  ->  mean = 8/12 = 0.667
Credible interval seedha kehta hai: "p is range me hone ki 95% probability hai"`),
      '- **Bayesian A/B:** "variant ke behtar hone ki probability = 94%" jaise seedha jawab; chhote data me prior madad karta hai.',
      '## Q&A',
      '- **Mean vs median kab?** Skewed/outliers me median; symmetric me mean.',
      '- **p-value samjhao?** H0 sach ho to itna extreme data milne ki probability; H0 ki probability nahi.',
      '- **Type I vs Type II?** False positive (alpha) vs false negative (beta); power = 1 - beta.',
      '- **CLT kyun zaroori?** Population shape ki parwah kiye bina sample means normal, isliye CI/z-tests chalte hain.',
      '- **Sample size kaise tay?** Baseline, minimum detectable effect, alpha, power se.',
      '- **Correlation vs causation?** Confounders; randomized experiment se causal.',
      '- **Overfitting statistics ki nazar se?** Bahut parameters, kam data: train R^2 ucha, test kharab; regularization/validation.',
      '- **Accuracy 99% par bhi model bekar kab?** Imbalanced data (1% fraud): sab "no fraud" bolne par 99%; precision/recall/PR-AUC dekho.',
    ],
  },
  add: [
    {
      title: '11. Data scientist ke 10 statistics sawal (worked, number ke saath)',
      def: 'Applied statistics interviews ask for small worked calculations: sample versus population variance, z-scores, confidence intervals, A/B test significance, Bayes with base rates, and precision recall from a confusion matrix.',
      lines: [
        '## Q1. Population vs sample sd',
        'Data `[2,4,4,4,5,5,7,9]`: population sd = **2**, sample sd = **2.138** (n-1).',
        '## Q2. Z-score',
        'Exam me mean 60, sd 10. Tumhare 85: `z = (85-60)/10 = 2.5` (top ~0.6%).',
        '## Q3. 95% CI (n=100, mean 52, sd 10)',
        '`(50.04, 53.96)`; SE = 1.',
        '## Q4. A/B test: 10% vs 12.5% (n=2000 each)',
        '`z = 2.50`, p ~ 0.012: significant. Lift +25% relative.',
        '## Q5. Bayes: 1% prevalence, 99% sensitivity, 5% FPR',
        '`P(D|+) = 16.7%`. Doosre test se confirm karne par probability bahut badhti hai (posterior naya prior).',
        '## Q6. Confusion matrix se metrics',
        'TP = 40, FP = 10, FN = 20, TN = 930 (n = 1000):',
        c(`Accuracy  = (40+930)/1000 = 0.97
Precision = 40/(40+10)  = 0.80       # "positive bola to kitna sahi"
Recall    = 40/(40+20)  = 0.667      # "asli positives me se kitne pakde"
F1        = 2*0.8*0.667/(0.8+0.667) = 0.727`),
        'Accuracy 97% achhi dikhti hai par positives (6%) me 33% miss: class imbalance ka asar.',
        '## Q7. Sample size A/B ke liye',
        '10% -> 12% detect karna (alpha 5%, power 80%): ~**3,834** users per group.',
        '## Q8. Binomial',
        '5 fair sikke me exactly 3 heads: `C(5,3)/32 = 10/32 = 0.3125`.',
        '## Q9. Correlation',
        'x = [1..5], y = [2,4,5,4,5]: r = **0.775**, slope 0.6, intercept 2.2, R^2 = 0.60.',
        '## Q10. Kya galat hai? (spot the mistake)',
        '- "p = 0.03 matlab H0 ke sach hone ki 3% probability hai." **Galat:** p-value H0 ki probability nahi.',
        '- "95% CI (50, 54) = asli mean 95% prob se isme hai." **Galat:** procedure ka coverage 95% hai.',
        '- "Do hafte me 15 metrics test kiye, ek significant mila, ship karo." **Galat:** multiple testing; correction chahiye.',
        '- "Experiment ko 3 din baad significant dikha to rok diya." **Galat:** peeking.',
        '> Har calculation haath se ek baar karo, phir Python (`scipy`, `statsmodels`) se match karo.',
      ],
    },
  ],
};
