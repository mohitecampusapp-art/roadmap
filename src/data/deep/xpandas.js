import { c, o, g } from './h.js';

// "pandas" guide ko deep karne wala extra content.
// Sample data: df = orders table
const DF = [
  '> Sample data (`orders`): order_id 1..6, city = Delhi, Mumbai, Delhi, Pune, Mumbai, Delhi, amount = 250, 400, 150, 300, 100, 500, status = paid, paid, refund, paid, paid, paid.',
];
const MAKE = `import pandas as pd
df = pd.DataFrame({
    "order_id": [1, 2, 3, 4, 5, 6],
    "city":     ["Delhi", "Mumbai", "Delhi", "Pune", "Mumbai", "Delhi"],
    "amount":   [250, 400, 150, 300, 100, 500],
    "status":   ["paid", "paid", "refund", "paid", "paid", "paid"],
})`;

export default {
  more: {
    '1.': [
      '## DataFrame andar se kya hai',
      'DataFrame = columns ka dictionary, jahan har column ek **Series** (NumPy array + index) hai. Har column ka apna dtype. Row labels **index** kehlate hain (default 0..n-1, par kuch bhi ho sakta hai: date, id).',
      c(MAKE + `
print(df.shape, df.dtypes.to_dict())
df.info()          # columns, non-null count, memory
df.describe()      # numeric summary (count, mean, std, min, quartiles, max)
df.head(3); df.tail(2); df.sample(2, random_state=0)
df["amount"].mean()      # 283.33...`),
      '- **Series vs DataFrame:** `df["amount"]` Series (1D), `df[["amount"]]` DataFrame (2D). **Index** alignment pandas ki jaan hai: do Series add karo to labels ke hisaab se judte hain, position se nahi.',
      '- **dtypes:** `int64`, `float64`, `object` (strings), `bool`, `datetime64[ns]`, `category`. `object` column aksar string/mixed hota hai; ml ke liye convert karo (`astype`).',
      '- Pandas me do tareeke ke objects: **copy vs view** ka confusion (`SettingWithCopyWarning`), neeche chapter 3 me.',
    ],
    '2.': [
      '## Read/Write ke important options',
      c(`df = pd.read_csv("orders.csv",
    usecols=["order_id", "city", "amount", "date"],     # sirf zaroori columns (memory bachti)
    dtype={"city": "category"},
    parse_dates=["date"],
    na_values=["NA", "-", ""],
    nrows=100_000)                                     # pehle chhota sample

# bahut bada file: chunk me padho
total = 0
for chunk in pd.read_csv("big.csv", chunksize=500_000):
    total += chunk["amount"].sum()

df.to_csv("out.csv", index=False)
df.to_parquet("out.parquet")          # columnar, compressed, dtypes yaad rakhta hai (CSV se tez/chhota)
df.to_json("o.json", orient="records")
pd.read_excel("a.xlsx", sheet_name="Sheet1")`),
      c(`import sqlite3
con = sqlite3.connect("shop.db")
df = pd.read_sql("SELECT city, SUM(amount) AS total FROM orders GROUP BY city", con)
df.to_sql("report", con, if_exists="replace", index=False)`),
      '- Encoding error me `encoding="utf-8"` ya `"latin-1"`. Separator `sep=";"`. Header na ho to `header=None, names=[...]`.',
      '- **CSV vs Parquet:** CSV text (dtype jaata hai, dheema), Parquet binary columnar (typed, compressed, selective column read): analytics ke liye default.',
    ],
    '3.': [
      '## Select/filter ke 3 sabse zaroori rules: loc, iloc, boolean',
      ...DF,
      c(MAKE + `
df.loc[df["amount"] > 200, ["city", "amount"]]       # label/condition se
df.iloc[0:3, 1:3]                                    # position se (end exclusive)
df[(df["city"] == "Delhi") & (df["amount"] >= 250)]  # & | ~ aur har condition bracket me
df[df["city"].isin(["Delhi", "Pune"])]
df.query("amount > 200 and status == 'paid'")        # readable
df.sort_values(["city", "amount"], ascending=[True, False])
df.nlargest(2, "amount")`),
      '- **loc** label-based (end **inclusive**), **iloc** position-based (end exclusive).',
      '- **Chained assignment ka jaal:** `df[df.amount > 200]["flag"] = 1` kaam nahi karta (copy par likha). Sahi: `df.loc[df.amount > 200, "flag"] = 1`. Alag copy chahiye to `.copy()`.',
      c(`df.loc[df["amount"] > 200, "tier"] = "big"
df["tier"] = df["tier"].fillna("small")
df["amount_k"] = df["amount"] / 1000        # naya column vectorized
df = df.rename(columns={"amount": "amt"}).drop(columns=["status"])`),
      '- Rows par loop (`iterrows`) bahut dheema hai. Vectorized operation ya `apply` (aur behtar: NumPy/`np.where`).',
    ],
    '4.': [
      '## Missing data aur cleaning ki poori checklist',
      c(`df.isna().sum()                       # har column me missing count
df.isna().mean().round(3)             # percent
df.dropna(subset=["amount"])          # sirf amount missing wali rows hatao
df["amount"] = df["amount"].fillna(df["amount"].median())      # median (outliers se safe)
df["city"] = df["city"].fillna("Unknown")
df["amount"] = df["amount"].ffill()   # time series: pichli value (bfill: agli)
df["amount"] = df["amount"].interpolate()`),
      '- **Missing ke prakaar:** MCAR (random), MAR (kisi aur column par depend), MNAR (khud value ki wajah se, jaise income chhupana). Strategy isi par: drop, mean/median, model-based, "missing" indicator column.',
      c(`# Duplicates
df.duplicated(subset=["order_id"]).sum()
df = df.drop_duplicates(subset=["order_id"], keep="last")

# Types theek karo
df["amount"] = pd.to_numeric(df["amount"], errors="coerce")   # galat text => NaN
df["date"]   = pd.to_datetime(df["date"], errors="coerce")
df["city"]   = df["city"].str.strip().str.title()             # " delhi " => "Delhi"
df["status"] = df["status"].astype("category")

# Outliers (IQR rule)
q1, q3 = df["amount"].quantile([0.25, 0.75])
iqr = q3 - q1
mask = df["amount"].between(q1 - 1.5 * iqr, q3 + 1.5 * iqr)
clean = df[mask]`),
      '- **Cleaning order:** shape/dtypes dekho -> types theek -> text standardize -> duplicates -> missing -> outliers -> validation (`assert df["amount"].ge(0).all()`).',
      '- Original raw data kabhi overwrite mat karo; cleaning ek reproducible script/function me rakho.',
    ],
    '5.': [
      '## Transform: apply, map, cut aur encoding',
      c(`df["city_code"] = df["city"].map({"Delhi": 1, "Mumbai": 2, "Pune": 3})    # dict map
df["is_big"] = np.where(df["amount"] > 200, 1, 0)                          # vectorized if-else
df["amount_gst"] = df["amount"].apply(lambda x: round(x * 1.18, 2))         # row-wise (slow ho sakta)
df["band"] = pd.cut(df["amount"], bins=[0, 200, 400, 1000], labels=["low", "mid", "high"])
df["quartile"] = pd.qcut(df["amount"], 4, labels=False, duplicates="drop")  # barabar sankhya wale bins`),
      '- **apply vs map vs vectorized:** vectorized (`df.a + df.b`, `np.where`) sabse tez; `map` Series par elementwise; `apply` flexible par sabse dheema. Pehle vectorize socho.',
      c(`# One-hot encoding (ML ke liye)
pd.get_dummies(df, columns=["city"], drop_first=True)
# Ordinal / label: category codes
df["status"].astype("category").cat.codes
# Scaling
df["amt_z"] = (df["amount"] - df["amount"].mean()) / df["amount"].std()
df["amt_mm"] = (df["amount"] - df["amount"].min()) / (df["amount"].max() - df["amount"].min())`),
      '- **Leakage:** mean/std/encoding sirf **train** se seekho, test par wahi lagao (sklearn Pipeline ye sahi karta hai).',
      '- **Wide <-> long:** `df.melt(id_vars="id", value_vars=["q1","q2"], var_name="quarter")` (wide se long).',
    ],
    '6.': [
      '## GroupBy: split-apply-combine',
      ...DF,
      c(MAKE + `
g = df.groupby("city")["amount"]
g.sum()            # Delhi 900, Mumbai 500, Pune 300
g.agg(["count", "sum", "mean", "max"])

df.groupby("city").agg(
    orders=("order_id", "count"),
    revenue=("amount", "sum"),
    avg_amt=("amount", "mean"),
)                  # named aggregation (readable, columns ke naam khud do)

df.groupby(["city", "status"]).size().unstack(fill_value=0)`),
      o('city\nDelhi     900\nMumbai    500\nPune      300\n\n(named agg):\n        orders  revenue  avg_amt\nDelhi        3      900    300.0\nMumbai       2      500    250.0\nPune         1      300    300.0'),
      c(`# transform: group ka result wapas original rows ke shape me (share nikalne ke liye)
df["city_total"] = df.groupby("city")["amount"].transform("sum")
df["share"] = df["amount"] / df["city_total"]

# Har group me top-1
df.sort_values("amount", ascending=False).groupby("city").head(1)

# Group ke andar rank aur running sum
df["rank_in_city"] = df.groupby("city")["amount"].rank(ascending=False, method="dense")
df["cum"] = df.groupby("city")["amount"].cumsum()`),
      '- **agg vs transform vs apply:** `agg` har group ko 1 row me, `transform` same shape (original rows), `apply` kuch bhi (dheema). SQL ke `GROUP BY` vs window function jaisa.',
      '- Group keys me NaN default me drop hota hai: `dropna=False` se rakho. `as_index=False` se group key column rehta hai.',
    ],
    '7.': [
      '## Merge/join, concat aur pivot (SQL joins se mapping)',
      c(`customers = pd.DataFrame({"cid": [1, 2, 3], "name": ["Asha", "Ravi", "Neha"]})
orders = pd.DataFrame({"oid": [10, 11, 12], "cid": [1, 1, 4], "amt": [100, 50, 70]})

pd.merge(customers, orders, on="cid", how="inner")   # cid 1 (2 rows)
pd.merge(customers, orders, on="cid", how="left")    # Ravi, Neha ke orders NaN
pd.merge(customers, orders, on="cid", how="outer", indicator=True)   # _merge: left_only/right_only/both
pd.merge(customers, orders, left_on="cid", right_on="cid", validate="one_to_many")`),
      '- `how=` inner/left/right/outer SQL ke joins jaise. `validate="one_to_many"` galat duplicates (many-to-many explosion) pakadta hai. Join ke baad row count zaroor check karo.',
      '- **Anti-join:** `m = a.merge(b, on="k", how="left", indicator=True); m[m["_merge"] == "left_only"]` (b me na milne wale).',
      c(`pd.concat([df1, df2], ignore_index=True)           # neeche jodo (same columns)
pd.concat([df1, df2], axis=1)                      # side me (index se align)

# Pivot: long -> wide
sales = pd.DataFrame({"month": ["Jan", "Jan", "Feb", "Feb"],
                      "city": ["Delhi", "Pune", "Delhi", "Pune"],
                      "amt": [10, 20, 30, 40]})
sales.pivot_table(index="month", columns="city", values="amt", aggfunc="sum", margins=True)
#         Delhi  Pune  All
# Feb        30    40   70
# Jan        10    20   30
# All        40    60  100
pd.crosstab(df["city"], df["status"])              # counts ka cross table`),
    ],
    '8.': [
      '## Dates, strings aur categories',
      c(`df["date"] = pd.to_datetime(df["date"])
df["year"]  = df["date"].dt.year
df["month"] = df["date"].dt.month
df["dow"]   = df["date"].dt.day_name()
df["is_weekend"] = df["date"].dt.dayofweek >= 5

ts = df.set_index("date").sort_index()
ts["amount"].resample("M").sum()                 # monthly total   ("W" weekly, "D" daily)
ts["amount"].rolling(7).mean()                   # 7-din moving average
ts["amount"].shift(1)                            # pichhli value (lag feature)
ts["amount"].pct_change()                        # % change
ts.loc["2026-01":"2026-03"]                      # date slicing`),
      c(`s = pd.Series([" Asha Verma ", "ravi KUMAR", None])
s.str.strip().str.title()                  # ['Asha Verma', 'Ravi Kumar', NaN]
s.str.contains("ravi", case=False, na=False)
s.str.split(" ", expand=True)
df["email"].str.extract(r"@(\\w+\\.\\w+)")        # regex capture
df["phone"].str.replace(r"\\D", "", regex=True)  # sirf digits`),
      '- **category dtype:** kam unique values wale string columns (city, status) me memory kai guna kam: `df["city"] = df["city"].astype("category")`. groupby bhi tez.',
      '- Time zone: `dt.tz_localize("UTC").dt.tz_convert("Asia/Kolkata")`. Dates ko string rakhne ke bajaye datetime64 me convert karo.',
    ],
    '9.': [
      '## Performance, plotting aur interview',
      c(`df.memory_usage(deep=True).sum() / 1e6          # MB
# Memory kam karo
df["city"] = df["city"].astype("category")
df["amount"] = pd.to_numeric(df["amount"], downcast="integer")
df = pd.read_csv("big.csv", usecols=cols, dtype=dtypes)

# Tez code
df["x"] = df["a"] * df["b"]                     # vectorized (sahi)
# for i, r in df.iterrows(): ...                # dheema (galat)
df.eval("x = a * b")                            # bade data par`),
      '- Bade data: Parquet, chunking, **Polars** (tez, multi-core, lazy), **DuckDB** (SQL on files), Dask/Spark (cluster). 1-10 GB tak Polars/DuckDB aksar pandas se kaafi tez.',
      c(`import matplotlib.pyplot as plt
df.groupby("city")["amount"].sum().plot(kind="bar", title="Revenue by city")
df["amount"].plot(kind="hist", bins=10)
df.plot.scatter(x="amount", y="qty")
plt.tight_layout(); plt.show()`),
      '## Interview Q&A',
      '- **loc vs iloc?** Label (end inclusive) vs position (end exclusive).',
      '- **merge vs join vs concat?** merge key par SQL join; join index par; concat stack karta hai.',
      '- **apply kyun avoid?** Row-wise Python loop jaisa dheema; vectorized/np.where use karo.',
      '- **SettingWithCopyWarning kya hai?** Copy par assign ho raha hai; `.loc` ya `.copy()` use karo.',
      '- **Missing values kaise handle?** Samjho kyun missing, phir drop/impute (median)/indicator.',
      '- **groupby agg vs transform?** Group-level result vs original shape me broadcast.',
      '- **Bade file kaise padhoge?** `usecols`, `dtype`, `chunksize`, Parquet, ya Polars/DuckDB.',
    ],
  },
  add: [
    {
      title: '10. End-to-end EDA: ek poora analysis workflow (step-by-step)',
      def: 'Exploratory data analysis follows a repeatable loop: inspect shape and types, validate and clean, summarize distributions, slice by key dimensions with groupby, join reference data, engineer features, and state findings with caveats.',
      lines: [
        '## Problem',
        'Ek e-commerce `orders.csv` (order_id, customer_id, date, city, category, amount, status) aur `customers.csv` (customer_id, signup_date, segment). Sawaal: revenue kahan se aa raha hai, refunds kahan zyada, aur repeat customers kaun hain?',
        '## 1. Load aur pehli nazar',
        c(`orders = pd.read_csv("orders.csv", parse_dates=["date"])
customers = pd.read_csv("customers.csv", parse_dates=["signup_date"])
orders.info(); orders.describe(include="all").T
orders.isna().mean().sort_values(ascending=False).head()
orders.duplicated("order_id").sum()`),
        '## 2. Clean + validate',
        c(`orders["city"] = orders["city"].str.strip().str.title()
orders["status"] = orders["status"].str.lower().astype("category")
orders = orders.drop_duplicates("order_id")
orders = orders[orders["amount"].between(0, 1_000_000)]           # impossible values hatao
assert orders["order_id"].is_unique
print(len(orders), "rows after cleaning")`),
        '## 3. Business sawal ke jawab',
        c(`paid = orders[orders["status"] == "paid"]

# Monthly revenue trend
monthly = paid.set_index("date")["amount"].resample("M").sum()

# City aur category ka revenue share
by_city = (paid.groupby("city")["amount"].agg(["count", "sum", "mean"])
              .assign(share=lambda d: d["sum"] / d["sum"].sum()).sort_values("sum", ascending=False))

# Refund rate per category
refund_rate = (orders.assign(is_refund=orders["status"].eq("refund"))
                     .groupby("category")["is_refund"].mean().sort_values(ascending=False))

# Repeat customers
cnt = paid.groupby("customer_id").size()
repeat_rate = (cnt > 1).mean()

# Top 10 customers by LTV + segment
ltv = paid.groupby("customer_id")["amount"].sum().rename("ltv").reset_index()
ltv = ltv.merge(customers, on="customer_id", how="left", validate="one_to_one")
top10 = ltv.nlargest(10, "ltv")`),
        '## 4. Cohort ka chhota version',
        c(`first = paid.groupby("customer_id")["date"].min().dt.to_period("M").rename("cohort")
paid = paid.join(first, on="customer_id")
paid["month_idx"] = (paid["date"].dt.to_period("M") - paid["cohort"]).apply(lambda x: x.n)
retention = (paid.groupby(["cohort", "month_idx"])["customer_id"].nunique()
                 .unstack(fill_value=0))
retention = retention.div(retention[0], axis=0)      # cohort size se divide => retention %`),
        '## 5. Findings kaise likhein',
        '- Number + context: "Delhi revenue ka 38% deta hai par refund rate 2x hai (Electronics me 11%)". Caveats: data kitne mahine ka, missing/removed rows (kitne %), definition ("paid" only). Ek chart per message; recommendation clear.',
        '## Common galtiyan',
        '- Join ke baad rows duplicate (many-to-many) na dekhna, refunds ko revenue me ginna, time zone ignore, averages par outliers ka asar, "correlation = causation", cleaning steps document na karna.',
        '> Kisi Kaggle dataset par yehi 5 steps karke ek notebook (markdown explanations ke saath) GitHub par daalo: data portfolio ka best project.',
      ],
    },
  ],
};
