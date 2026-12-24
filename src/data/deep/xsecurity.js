import { c, o } from './h.js';

// "Security" guide ko deep karne wala extra content
export default {
  more: {
    '1.': [
      '## Threat modeling: STRIDE ke saath',
      'Security ka pehla kadam: kya bachana hai (assets), kaun hamla kar sakta hai (attackers), kahan se (attack surface). Har feature par STRIDE puchho:',
      '- **S**poofing (kisi aur ka naam) -> authentication. **T**ampering (data badalna) -> signatures/integrity. **R**epudiation ("maine nahi kiya") -> audit logs. **I**nformation disclosure -> encryption/access control. **D**enial of service -> rate limit/quotas. **E**levation of privilege -> authorization checks.',
      '- **CIA triad:** Confidentiality, Integrity, Availability. **Defense in depth:** ek hi layer par bharosa nahi (WAF + validation + least privilege + monitoring). **Least privilege:** jitni zaroorat utni hi permission. **Fail secure:** error aaye to deny.',
      '- Example (login endpoint): attacker brute force (D/E) -> rate limit + lockout + MFA; credential stuffing -> breached password check; enumeration ("email nahi mila") -> generic error.',
      '- Shift-left: design ke waqt threat model, code review me security checklist, CI me SAST/dependency scan, prod me monitoring.',
    ],
    '2.': [
      '## OWASP Top 10 ko code ke saath samjho',
      '- **A01 Broken Access Control (sabse bada):** doosre user ka data id badal ke dekh lena (IDOR).',
      c(`# Galat
order = db.get(Order, order_id)
# Sahi
order = db.scalar(select(Order).where(Order.id == order_id, Order.user_id == current_user.id))`),
      '- **A02 Cryptographic failures:** HTTP, weak hash (MD5), hardcoded keys. **A03 Injection:** SQL/command/XSS. **A04 Insecure design:** threat model nahi. **A05 Misconfiguration:** default passwords, debug on, open S3 bucket.',
      '- **A06 Vulnerable components:** purani library (Log4Shell). **A07 Auth failures:** weak password policy, no MFA, session fixation. **A08 Integrity failures:** unsigned updates, insecure deserialization, CI/CD compromise. **A09 Logging failures:** attack ka pata hi na chale. **A10 SSRF.**',
      '- Har issue ke liye pattern yaad rakho: **galti kya, exploit kaise, fix kya**. Interview me yehi 3 bolne hain.',
    ],
    '3.': [
      '## Password storage aur MFA ka sahi tareeka',
      '- Passwords ko **slow, salted hash** se rakho: **argon2id** (best), **bcrypt**, scrypt. SHA-256/MD5 tez hote hain, GPU se crack ho jate hain. **Salt** har user ka alag taaki rainbow tables na chalein; **pepper** (secret, app me) extra.',
      c(`import bcrypt
h = bcrypt.hashpw(b"secret123", bcrypt.gensalt(rounds=12))
bcrypt.checkpw(b"secret123", h)      # True
# DB me sirf h; password kabhi log/store nahi`),
      '- **Policy:** lambi passphrase (12+), breached-password list se check (HaveIBeenPwned k-anonymity), forced rotation nahi (jab tak compromise na ho). Reset link: random token, hash karke store, 15-30 min expiry, ek baar use.',
      '- **MFA:** TOTP (authenticator app), WebAuthn/**passkeys** (phishing-resistant, best), SMS sabse kamzor (SIM swap).',
      '- **Login hardening:** rate limit per IP + account, generic error, constant-time compare, lockout/captcha, notify on new device. **Credential stuffing** (leaked passwords doosre sites par) se MFA bachata hai.',
      '- Timing attack se bachne ke liye secrets compare me `hmac.compare_digest`.',
    ],
    '4.': [
      '## Cookies, sessions aur JWT ke security flags',
      c(`Set-Cookie: sid=9f2c...; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600`),
      '- **HttpOnly:** JavaScript cookie padh nahi sakta (XSS se chori kam). **Secure:** sirf HTTPS par. **SameSite=Lax/Strict:** doosre site se aayi request me cookie nahi jati (CSRF kam). `__Host-` prefix aur chhoti expiry.',
      '- **Session fixation:** login ke baad naya session id banao. Logout par server-side session delete.',
      '- **JWT ki galtiyan:** secret kamzor (HS256 brute force), `alg` header par bharosa (hamesha allowed algorithms fix karo), expiry nahi, localStorage me token (XSS se chori). Access token chhota (5-15 min), refresh token httpOnly cookie + rotation (use hone par naya, purana invalid; reuse detect to sab revoke).',
      c(`# Verify me algorithm pin karo
jwt.decode(token, key, algorithms=["RS256"], audience="my-api", issuer="auth.example.com")`),
      '- **Session vs JWT:** session me turant revoke aasaan; JWT me stateless par revoke mushkil. Browser app ke liye aksar httpOnly session cookie sabse safe default hai.',
    ],
    '5.': [
      '## Authorization patterns',
      '- **RBAC:** role (admin/editor/viewer) -> permissions. Simple, par "apna hi post edit karo" jaise rules ke liye kam padta hai. **ABAC:** attributes (user dept, resource owner, time). **ReBAC:** relationship graph (Google Docs jaisa "is folder ka editor").',
      '- **Hamesha server par**, har request par, default **deny**. Frontend me button chhupana security nahi.',
      c(`def can_edit(user, post):
    return user.role == "admin" or post.author_id == user.id

@router.put("/posts/{pid}")
def edit(pid: int, data: PostIn, user = Depends(current_user), db = Depends(get_db)):
    post = db.get(Post, pid) or abort(404)
    if not can_edit(user, post): raise HTTPException(403)
    ...`),
      '- **Vertical** escalation (user -> admin) aur **horizontal** (user A -> user B ka data) dono test karo. Admin endpoints alag prefix + extra checks + audit log.',
      '- Multi-tenant app me har query me `tenant_id` filter (ya DB row-level security) zaroori.',
    ],
    '6.': [
      '## SQLi, XSS, CSRF, SSRF: exploit aur fix',
      '- **SQL injection:** parameterized queries/ORM. Dynamic ORDER BY ke liye allow-list.',
      '- **XSS (script inject):** Stored, Reflected, DOM. Fix: output encoding (React/Vue auto-escape), `innerHTML`/`dangerouslySetInnerHTML` avoid, **CSP** header, HttpOnly cookies, user HTML ko DOMPurify se sanitize.',
      c(`// Galat: user ka comment seedha HTML me
div.innerHTML = comment;
// Sahi
div.textContent = comment;`),
      '- **CSRF:** logged-in user ke browser se attacker ki site tumhare server par request bhijwaye (cookie apne aap jati hai). Fix: `SameSite` cookies, CSRF token (state-changing requests par), custom header (JSON API), origin/referer check, GET se kabhi state mat badlo.',
      '- **SSRF:** server user ke diye URL ko fetch kare aur attacker `http://169.254.169.254/` (cloud metadata) ya internal services par bhej de. Fix: allow-list domains, private IP ranges block, redirects follow na karo, metadata service v2 (IMDSv2).',
      '- **Command injection:** `os.system("ping " + host)` galat; `subprocess.run(["ping", host])` (shell=False) aur validate. **Path traversal:** `../../etc/passwd`; filenames sanitize, base dir ke andar resolve check.',
      '- **File upload:** type/size limit, naya random naam, web root ke bahar store, antivirus, executable na banao.',
    ],
    '7.': [
      '## Cryptography ke basics jo har developer ko chahiye',
      '- **Hashing** (SHA-256): one-way, integrity ke liye. **Encryption:** symmetric (AES-GCM, ek key, tez, data) vs asymmetric (RSA/ECC, public/private key, key exchange aur signatures). **HMAC:** key ke saath integrity+authenticity (webhook verify). **Signature:** private key se sign, public se verify.',
      '- **Apna crypto mat banao.** Library use karo (libsodium, `cryptography`). Random ke liye `secrets`/`crypto.randomBytes`, `random`/`Math.random` nahi.',
      c(`import hmac, hashlib
sig = hmac.new(secret, payload, hashlib.sha256).hexdigest()
ok = hmac.compare_digest(sig, received_sig)      # constant-time compare`),
      '- **TLS handshake (short):** client hello -> server certificate (CA se signed) -> key exchange (ECDHE, forward secrecy) -> symmetric session key. Certificate chain, expiry, hostname check. TLS 1.2+ (1.3 behtar), HSTS.',
      '- **At rest vs in transit:** disk/DB/backup encryption (KMS keys) aur network par TLS. **Envelope encryption:** data key se data, master key (KMS) se data key. Keys rotate karo, code me mat rakho.',
      '- Base64 encryption nahi hai, sirf encoding. "Encrypted" aur "hashed" aur "encoded" ka farak interview me aata hai.',
    ],
    '8.': [
      '## Secrets aur supply chain',
      '- **Secrets** (API keys, DB passwords) code/git me kabhi nahi. `.env` (gitignore), secret manager (AWS Secrets Manager, Vault, GitHub Actions secrets). Leak ho gaya to turant **rotate** (git history se hatane se kaam nahi chalta). Pre-commit hook: `gitleaks`/`trufflehog`.',
      '- **Dependencies:** lockfile commit, `npm audit` / `pip-audit` / Dependabot / Renovate, chhote trusted packages, **typosquatting** (`reqeusts`) se savdhan, install scripts dhyan se.',
      '- **SBOM** (software bill of materials), image scan (Trivy), signed artifacts (Sigstore/cosign), CI me least-privilege tokens, pinned GitHub Action versions (commit SHA).',
      '- Supply chain attack ke naam: SolarWinds, event-stream, Log4Shell (vulnerable transitive dependency), xz backdoor.',
    ],
    '9.': [
      '## Security headers aur cloud/container basics',
      c(`Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=()
Cache-Control: no-store            # sensitive pages`),
      '- **CSP** XSS ka asar kam karta hai (inline script block). **frame-ancestors** clickjacking rokta hai. **CORS** ko security control mat samjho: ye browser ko batata hai kaun padh sakta hai, server ko attacker se nahi bachata.',
      '- **Containers:** non-root user, minimal base image (distroless/alpine), read-only filesystem, secrets image me nahi, `--privileged` nahi, image scan.',
      '- **Cloud:** IAM least privilege, public buckets band, security groups (sirf zaroori ports), MFA on root, CloudTrail/audit logs, private subnets, encryption on. Sabse common breach: misconfigured storage aur leaked keys.',
      '- **Kubernetes:** RBAC, NetworkPolicies, Pod Security, secrets encrypted, images sirf trusted registry se.',
    ],
    '10.': [
      '## Logging, detection aur incident response',
      '- **Kya log karo:** login success/fail, permission denied, password/MFA changes, admin actions, input validation failures. **Kya nahi:** passwords, tokens, card numbers (mask/redact). Logs tamper-proof aur central (SIEM) me, `request_id` ke saath.',
      '- **Alerts:** failed logins ka spike, naye country se login, bahut saare 403/404, admin role change, unusual data export.',
      '- **Incident response steps:** 1) **Detect**, 2) **Contain** (account/key disable, server isolate), 3) **Eradicate** (root cause, patch), 4) **Recover** (restore, monitor), 5) **Lessons learned** (blameless postmortem). Pehle se runbook aur on-call.',
      '- **Privacy:** minimum data collect karo, retention limit, user ka data delete/export (GDPR/DPDP Act), PII encrypt aur access log. Breach par notify karne ki legal samay-seema hoti hai.',
    ],
    '11.': [
      '## Security interview Q&A',
      '- **Authentication vs Authorization?** Tum kaun ho vs tum kya kar sakte ho.',
      '- **XSS vs CSRF?** XSS: attacker ka script tumhari site me chalta hai. CSRF: tumhara browser attacker ke kehne par tumhari site ko request bhejta hai. Fix: escaping/CSP vs SameSite/CSRF token.',
      '- **Hashing vs encryption?** Hash one-way (password), encryption reversible key ke saath (data).',
      '- **Password kaise store karoge?** argon2id/bcrypt + per-user salt, kabhi plain/fast hash nahi.',
      '- **HTTPS kaise kaam karta hai?** Certificate se server verify, key exchange, phir symmetric encryption.',
      '- **SQL injection kaise rokoge?** Parameterized queries, least-privilege DB user, validation.',
      '- **JWT kab na use karein?** Jab turant revoke chahiye ya browser me token store karna ho; session cookie behtar.',
      '- **CORS kya hai?** Browser ki policy jo cross-origin reads control karti hai; preflight OPTIONS; server headers se allow.',
      '- **Defense in depth?** Kai layers taaki ek fail ho to doosri bachaye.',
      '- **Zero trust?** Network ke andar hone se bharosa nahi, har request authenticate+authorize.',
    ],
  },
  add: [
    {
      title: '12. Secure code review checklist (Python/JS backend)',
      def: 'A secure code review checks every trust boundary: authentication and authorization on each endpoint, validated and encoded input and output, parameterized queries, safe secrets and dependency handling, and logging without sensitive data.',
      lines: [
        '## Har endpoint par ye 10 sawal puchho',
        '- 1) **Auth:** kya bina login ke chal jata hai? 2) **Authorization:** kya ye user is resource ka malik/allowed hai (BOLA)? 3) **Input:** type, length, range, allow-list validate hua? 4) **Output:** extra fields (password hash, internal ids) to nahi ja rahe? 5) **DB:** query parameterized hai? 6) **Files/URLs:** path traversal ya SSRF? 7) **Rate limit:** brute force/scraping? 8) **Errors:** stack trace leak? 9) **Logs:** secrets log to nahi ho rahe? 10) **Dependencies:** known CVE?',
        '## Pehchaan karo (galat vs sahi)',
        c(`# 1. SQL injection
cur.execute(f"SELECT * FROM users WHERE name = '{name}'")          # galat
cur.execute("SELECT * FROM users WHERE name = %s", (name,))        # sahi

# 2. Command injection
os.system("convert " + filename)                                   # galat
subprocess.run(["convert", filename, "out.png"], check=True)       # sahi (shell=False)

# 3. Insecure deserialization
data = pickle.loads(request.body)                                  # galat: code execution
data = json.loads(request.body)                                    # sahi

# 4. Weak randomness (reset token)
token = str(random.randint(100000, 999999))                        # galat: predictable
token = secrets.token_urlsafe(32)                                  # sahi

# 5. Path traversal
open("/uploads/" + name)                                           # galat: ../../etc/passwd
p = (BASE / name).resolve()
if BASE not in p.parents: abort(400)                               # sahi

# 6. Debug mode / verbose errors in prod
app.run(debug=True)                                                # galat`),
        c(`// 7. XSS (React): user HTML ko seedha daalna
<div dangerouslySetInnerHTML={{ __html: comment }} />              // galat
<div>{comment}</div>                                               // sahi (auto-escape)

// 8. Token localStorage me
localStorage.setItem("jwt", token)                                 // XSS me chori
// httpOnly + Secure + SameSite cookie behtar

// 9. eval / new Function par user input
eval(req.query.expr)                                               // galat

// 10. Open redirect
res.redirect(req.query.next)                                       // galat: allow-list ya relative path hi`),
        '## Tools',
        '- **SAST:** Semgrep, Bandit (Python), ESLint security plugins, CodeQL. **Dependency:** pip-audit, npm audit, Dependabot. **Secrets:** gitleaks. **DAST:** OWASP ZAP. **Container:** Trivy. Inhe CI me chalao taaki PR par hi pakda jaye.',
        '> Practice: OWASP Juice Shop, DVWA, PortSwigger Web Security Academy (free labs) par legal practice karo. Kisi live site par bina permission test mat karo.',
      ],
    },
  ],
};
