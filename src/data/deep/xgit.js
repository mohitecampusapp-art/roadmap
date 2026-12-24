import { c, o, g } from './h.js';

// "Git" guide ko deep karne wala extra content
export default {
  more: {
    '1.': [
      '## Git andar se kaise sochta hai',
      'Git files ke **snapshots** store karta hai (diff nahi). Har commit ek snapshot + parent ka pointer + author + message hai, aur commit ki pehchaan uska **SHA-1/SHA-256 hash** hai. Isi wajah se history tamper-proof hai: ek bhi byte badla to hash badal jata hai.',
      '- **4 objects (`.git/objects`):** blob (file content), tree (folder), commit, tag. Content-addressed storage: same content ek hi baar store.',
      '- **Branch = ek commit ka pointer** (41 byte ki file `.git/refs/heads/main`). Isliye branch banana/badalna sasta hai. **HEAD** = abhi kahan khade ho.',
      '- **3 areas:** Working directory (jo files dikhti hain) -> Staging/index (agle commit me kya jayega) -> Repository (committed history).',
      g({ title: 'Git ke teen areas', n: [['w', 'Working|directory', 20, 70, 'client'], ['s', 'Staging|area (index)', 220, 70, 'svc'], ['r', 'Local|repository', 420, 70, 'db'], ['o', 'Remote|(GitHub)', 620, 70, 'ext']], e: [['w', 's', 'git add', {}], ['s', 'r', 'git commit', {}], ['r', 'o', 'git push', {}], ['o', 'r', 'git fetch', { d: 1, c: 1 }], ['r', 'w', 'git restore / checkout', { d: 1, c: 1 }]], note: 'pull = fetch + merge (ya rebase).' }),
      c(`git init demo && cd demo
echo "hello" > a.txt
git add a.txt
git commit -m "first"
git cat-file -p HEAD          # commit object dekho: tree, author, message
git log --oneline --graph --all`),
      '- Pehli baar: `git config --global user.name "Raj"` aur `user.email`; `git config --global init.defaultBranch main`; `pull.rebase true` (optional).',
    ],
    '3.': [
      '## Achhe commits likhna aur history padhna',
      '- **Atomic commit:** ek commit = ek logical change. Bade mixed commit review aur revert dono mushkil.',
      '- **Message format:** pehli line 50 char tak, imperative ("Add login rate limit", "Fix null crash"), phir khali line, phir kyun (sirf kya nahi). **Conventional Commits:** `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:` (automated changelog/versioning ke liye).',
      '- **Partial staging:** `git add -p` file ke hisse chun-chun ke stage karta hai (y/n/s split).',
      c(`git diff                 # working vs staged
git diff --staged        # staged vs last commit
git diff main..feature   # do branches ka farak
git log --oneline -10
git log -p -- path/file  # ek file ki poori history with changes
git log --author="Raj" --since="2 weeks ago" --grep="login"
git log -S"function_name"    # jab ye string add/remove hui (pickaxe)
git show HEAD~2          # 2 commit pehle ka change
git commit --amend       # last commit ka message/content badlo (push se pehle hi)`),
      '- `HEAD~1` = parent, `HEAD~3` = 3 peeche, `HEAD^2` = merge commit ka doosra parent, `main@{yesterday}`.',
    ],
    '5.': [
      '## Branching strategies',
      '- **Trunk-based:** sab chhoti-chhoti branches `main` me jaldi (din me) merge, feature flags se adhura kaam chhupta hai. CI/CD ke liye best.',
      '- **GitHub Flow:** `main` hamesha deployable; feature branch -> PR -> review -> merge -> deploy. Simple, most teams.',
      '- **Git Flow:** `main`, `develop`, `feature/*`, `release/*`, `hotfix/*`. Versioned releases (mobile/desktop) ke liye, web ke liye bhaari.',
      c(`git switch -c feature/login        # banao + jao
git switch main                    # wapas
git branch -d feature/login        # merge ho chuki ho to hatao (-D force)
git branch -vv                     # tracking info
git push -u origin feature/login   # pehli push + upstream set`),
      '- Branch naming: `feature/..`, `fix/..`, `chore/..`, ticket id ke saath (`feature/PAY-123-upi`). Branch chhoti aur short-lived rakho: lambi branch = merge conflict ka pahad.',
      '- **Protected branch:** `main` par seedha push band, PR + review + CI pass zaroori (GitHub settings).',
    ],
    '6.': [
      '## Merge vs Rebase: gehri baat aur conflict resolve',
      g({ title: 'Merge vs rebase ke baad history', n: [['a', 'A', 20, 30, 'client', 60, 36], ['b', 'B', 120, 30, 'client', 60, 36], ['c', 'C (main)', 230, 30, 'svc', 90, 36], ['m', 'M merge', 380, 30, 'hl', 100, 36], ['d', "D' E'|(rebased)", 380, 120, 'w', 120, 40]], e: [['a', 'b', '', {}], ['b', 'c', '', {}], ['c', 'm', 'merge: do parents', {}], ['c', 'd', 'rebase: C ke upar replay', { d: 1 }]], note: 'Merge history jaisi hai waisi rakhta hai; rebase seedhi line banata hai par commits naye hash ke ho jate hain.' }),
      '- **Fast-forward merge:** agar main aage nahi badha to bas pointer aage. `--no-ff` se merge commit zabardasti banta hai (feature ka group dikhe). **Squash merge:** poori branch ek commit me (clean main).',
      '- **Rebase ka golden rule:** jo commits **shared/pushed** hain unhe rebase mat karo (history badalti hai, dusron ka kaam toot-ta hai). Apni local/feature branch ko `main` ke upar rebase karna theek.',
      c(`git switch feature
git rebase main               # feature ke commits main ke upar replay
# conflict aaya to files theek karo, phir:
git add file && git rebase --continue      # ya --abort (wapas)
git push --force-with-lease               # rebase ke baad push (sirf apni branch par, force se safer)`),
      '## Conflict resolve kaise karein',
      c(`<<<<<<< HEAD
tumhara (current branch) version
=======
doosri branch ka version
>>>>>>> feature`),
      '- Markers hatao, final code rakho, `git add`, `git commit` (merge) ya `rebase --continue`. Tools: VS Code merge editor, `git mergetool`. Bade conflict se pehle `git merge --abort` se wapas ja sakte ho.',
      '- **Cherry-pick:** ek commit doosri branch par laao: `git cherry-pick <sha>` (hotfix backport). **Interactive rebase:** `git rebase -i HEAD~4` me `pick/squash/reword/fixup/drop` se commits saaf karo (push se pehle).',
    ],
    '7.': [
      '## Remote ke saath safe kaam',
      c(`git remote -v
git fetch origin            # naya data lao, apni branch mat chhedo
git log HEAD..origin/main   # kya naya aaya hai dekho
git pull --rebase           # fetch + rebase (seedhi history)
git push -u origin main
git push --force-with-lease # force chahiye ho to ye (koi aur ne push kiya to ruk jayega)`),
      '- `git pull` = fetch + merge. Bina soche pull se kabhi unwanted merge commit ban jata hai; `pull.rebase true` set karo.',
      '- **Fork workflow (open source):** repo fork -> clone -> `upstream` remote add -> branch -> push fork par -> PR. `git remote add upstream <url>; git fetch upstream; git rebase upstream/main`.',
      '- **SSH vs HTTPS:** SSH key (`ssh-keygen -t ed25519`) public key GitHub me; HTTPS me Personal Access Token / credential manager. Password se push ab nahi chalta.',
      '- Rejected push ("non-fast-forward"): remote me naye commits hain. `git pull --rebase` karke phir push. Kabhi `--force` se doosron ka kaam mat udao.',
    ],
    '8.': [
      '## Galti hone par: kaun sa undo kab',
      c(`# 1. File ki local changes hatao (wapas last commit jaisa)
git restore file.txt
# 2. Stage se wapas nikalo (changes bachi rahengi)
git restore --staged file.txt
# 3. Last commit ka message/content theek karo (abhi push nahi hua)
git commit --amend
# 4. Commit hatao par changes rakho (staged)
git reset --soft HEAD~1
# 5. Commit hatao, changes unstaged rakho (default --mixed)
git reset HEAD~1
# 6. Commit + changes sab udao (KHATARNAK)
git reset --hard HEAD~1
# 7. Pushed commit ko safely undo: naya "ulta" commit
git revert <sha>`),
      '- **Rule:** shared history me `revert` (naya commit), sirf apni local history me `reset`/`amend`.',
      '- **reflog = jeevan bachane wala:** HEAD ki har harkat ka log (~90 din). `reset --hard` ya galat rebase ke baad bhi commit wapas mil sakta hai.',
      c(`git reflog                      # purane HEAD positions
git reset --hard HEAD@{2}        # 2 kadam pehle wali halat
git branch rescue <sha>          # kho gaye commit par branch banao`),
      '- **Galti se secret commit hua (password/key):** pehle key **rotate** karo (kyunki history me ghus gaya). Phir `git filter-repo` / BFG se history se hatao aur force push; sab ko dobara clone karne ko kaho.',
      '- Galat branch par commit kiya: `git switch -c sahi-branch` (commit wahi chala jayega), phir purani branch ko `git reset --hard origin/main`.',
    ],
    '9.': [
      '## Stash, bisect, blame, tags ke practical use',
      c(`git stash push -m "wip login"      # adhura kaam side me rakh do
git switch hotfix                    # kuch urgent karo
git switch -                         # wapas
git stash list
git stash pop                        # wapas laao (apply + delete); apply = delete nahi
git stash push -u                    # untracked files bhi`),
      '- **git bisect:** bug kis commit se aaya? Binary search se dhundta hai (1000 commit me ~10 steps).',
      c(`git bisect start
git bisect bad                  # abhi wala kharab
git bisect good v1.2.0          # ye theek tha
# git checkout karega beech wala commit; test karo, phir batao:
git bisect good    # ya   git bisect bad
# ... akhir me "first bad commit" bata dega
git bisect reset
# automatic: git bisect run npm test`),
      '- **blame:** `git blame -L 10,20 file.js` har line kisne kab badli; `git log -L 10,20:file.js` us hisse ki history. Blame dosh dene ke liye nahi, context samajhne ke liye.',
      '- **Tags:** release marker. **Annotated** (`git tag -a v1.2.0 -m "msg"`, message+author) release ke liye; lightweight sirf naam. `git push origin v1.2.0` ya `--tags`. **Semantic Versioning:** MAJOR.MINOR.PATCH (breaking.feature.fix).',
      '- **git worktree:** ek repo ki kai branches alag folders me ek saath (`git worktree add ../hotfix hotfix`), stash ki zaroorat nahi.',
    ],
    '10.': [
      '## Team me Git: PR, review, aur conventions',
      '- Chhote PR (200-400 lines), clear description (kya, kyun, kaise test kiya), screenshots UI ke liye, linked issue (`Closes #42`). Draft PR se early feedback.',
      '- **Review karte waqt:** correctness, tests, naming, security (secrets/input), performance, aur sawaal puchho (kyun?). Nitpick ko "nit:" likho. Approve karne se pehle khud chalake dekho.',
      '- **CODEOWNERS:** file/folder ke owner automatic reviewer. **Branch protection:** required reviews, status checks, linear history, no force push.',
      '- **Merge strategy:** squash (clean history, PR = 1 commit), rebase-merge (linear, har commit), merge commit (poori history). Team ek chune aur wahi chale.',
      '- **Monorepo vs polyrepo**, aur bade files ke liye Git LFS. `.gitattributes` me line endings (`* text=auto`) taaki Windows/Linux me CRLF jhagde na hon.',
    ],
    '11.': [
      '## GitHub Actions ka ek tez nazar aur repo hygiene',
      c(`# .github/workflows/ci.yml
name: ci
on: { pull_request: {}, push: { branches: [main] } }
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci && npm test`),
      '- Repo files: `README.md` (kya/kaise chalaye), `LICENSE`, `CONTRIBUTING.md`, `.github/ISSUE_TEMPLATE`, `PULL_REQUEST_TEMPLATE.md`, `SECURITY.md`.',
      '- **Dependabot** dependency updates ke PR khud banata hai; **secret scanning** leaked keys pakadta hai; **Releases** me tag + changelog + artifacts.',
      '- Issues me labels (bug, good-first-issue), milestones, Projects board; PR/issue ko `Fixes #12` se link karo.',
    ],
    '12.': [
      '## Hooks, submodules, aur advanced tools',
      '- **Hooks** (`.git/hooks/` ya Husky/pre-commit framework): `pre-commit` (lint, format, secrets scan), `commit-msg` (Conventional Commit check), `pre-push` (tests). Server side checks bhi CI me rakho, kyunki local hooks skip ho sakte hain (`--no-verify`).',
      c(`# .git/hooks/pre-commit  (chmod +x)
#!/bin/sh
npx lint-staged || { echo "lint fail"; exit 1; }`),
      '- **Submodule:** doosre repo ko apne repo ke andar fixed commit par rakhna (`git submodule add <url> libs/x`; clone par `--recurse-submodules`). Mushkil lagta hai; package manager ya monorepo aksar behtar.',
      '- **Sparse checkout / partial clone** (`--filter=blob:none`) bade repo ke liye. **Shallow clone** (`--depth 1`) CI me tez.',
      '- **git config alias:** `git config --global alias.lg "log --oneline --graph --decorate --all"`. **Signed commits** (GPG/SSH) "Verified" badge ke liye.',
    ],
    '14.': [
      '## Scenario sawal aur jawab',
      '- **"Maine galat branch par commit kar diya."** `git switch -c correct` (commit saath), phir purani branch `reset --hard origin/<branch>`.',
      '- **"Push ke baad pata chala commit galat tha."** `git revert <sha>` (shared history safe).',
      '- **"Merge conflict aa gaya, ghabra gaya."** `git status` dekho, markers theek karo, `add`, `commit`; bahut ulajh jaye to `merge --abort`.',
      '- **"Delete ki hui branch wapas chahiye."** `git reflog` me last commit sha dhundo, `git branch name <sha>`.',
      '- **"Kisi file ki purani version chahiye."** `git restore --source=<sha> file`.',
      '- **"Fetch vs pull?"** fetch sirf data lata hai; pull = fetch + merge/rebase.',
      '- **"Merge vs rebase?"** merge history rakhta hai (merge commit), rebase seedhi line banata hai par commits badal deta hai (shared par nahi).',
      '- **"reset vs revert?"** reset history badalta hai (local), revert naya ulta commit (shared).',
      '- **"HEAD kya hai? detached HEAD?"** HEAD current commit ka pointer; detached = branch par nahi, seedha commit par (naya kaam karna ho to `git switch -c`).',
      '- **"git ek 2GB binary file push ho gayi."** LFS ya filter-repo se hatao; `.gitignore` update.',
    ],
  },
  add: [
    {
      title: '15. Git ke 12 real-world workflows (step-by-step)',
      def: 'Real-world Git work is a small set of repeatable workflows: feature branch to pull request, syncing with main, fixing mistakes with restore, reset, revert and reflog, hotfix backports with cherry-pick, and cleaning history before review.',
      lines: [
        '## 1. Naya feature (roz ka flow)',
        c(`git switch main && git pull --rebase
git switch -c feature/search
# ... kaam, chhote commits ...
git add -p && git commit -m "feat: add search box"
git push -u origin feature/search
# GitHub par PR kholo -> review -> squash merge
git switch main && git pull --rebase && git branch -d feature/search`),
        '## 2. Feature branch ko main se sync rakho',
        c(`git fetch origin
git rebase origin/main            # ya: git merge origin/main
git push --force-with-lease`),
        '## 3. PR se pehle commits saaf karo',
        c(`git rebase -i origin/main
# pick a1 add search
# fixup b2 typo fix           <- pichhle me gul-mil jayega
# reword c3 wip               <- message theek karo`),
        '## 4. Review feedback ke baad chhota fix',
        c(`git commit --fixup <sha>        # kis commit ko theek kar rahe ho
git rebase -i --autosquash origin/main`),
        '## 5. Hotfix production par',
        c(`git switch -c hotfix/payment-null main
# fix + test
git push -u origin hotfix/payment-null   # PR -> merge -> deploy
git tag -a v1.4.1 -m "hotfix: payment null" && git push origin v1.4.1
# agar release branch alag hai:
git switch release/1.4 && git cherry-pick <sha>`),
        '## 6. Galti se main par commit ho gaya (push nahi hua)',
        c(`git branch feature/oops          # commit ko nayi branch par rakh lo
git reset --hard origin/main      # main saaf
git switch feature/oops`),
        '## 7. Pushed commit me bug (safe undo)',
        c(`git revert <sha>
git push
# merge commit revert: git revert -m 1 <merge_sha>`),
        '## 8. Do din purana kaam wapas chahiye (kho gaya)',
        c(`git reflog
git switch -c recovered <sha>`),
        '## 9. Bug kis commit se aaya',
        c(`git bisect start HEAD v2.0.0
git bisect run npm test`),
        '## 10. Ek hi change do branches par',
        c(`git log --oneline -3
git switch other-branch
git cherry-pick a1b2c3d`),
        '## 11. Bada galat commit hatana, par changes rakhna',
        c(`git reset --soft HEAD~3        # 3 commits ko ek me jodne ke liye
git commit -m "feat: complete search"`),
        '## 12. Repo me secret chala gaya',
        '- 1) Key/password turant **rotate** karo. 2) `git filter-repo --path .env --invert-paths` (ya BFG). 3) Force push, team ko batao. 4) `.gitignore` + pre-commit secret scan (gitleaks).',
        '> In flows ko ek khali test repo me practice karo: `git init` karke jaanbujhkar galtiyan banao aur reflog/revert se theek karo.',
      ],
    },
  ],
};
