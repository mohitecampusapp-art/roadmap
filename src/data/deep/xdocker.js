import { c, o, g } from './h.js';

// "Docker" guide ko deep karne wala extra content
export default {
  more: {
    '1.': [
      '## Container vs VM aur Docker ke parts',
      '- **VM** poora guest OS (kernel samet) chalata hai hypervisor par: GBs, minutes me boot. **Container** host ke kernel ko share karta hai aur sirf process ko **isolate** karta hai: MBs, seconds me start. Isolation Linux ke 2 features se: **namespaces** (process ko apna PID/network/mount/user view) aur **cgroups** (CPU/memory limit).',
      g({ title: 'Docker architecture', n: [['cli', 'docker CLI', 20, 70, 'client'], ['d', 'Docker daemon|(dockerd)', 200, 70, 'svc'], ['r', 'Registry|Docker Hub / ECR', 400, 20, 'ext'], ['i', 'Images|(layers)', 400, 120, 'db'], ['c', 'Containers|(running)', 580, 70, 'hl']], e: [['cli', 'd', 'REST API', {}], ['d', 'r', 'pull / push', { b: 1 }], ['d', 'i', 'build / store', {}], ['i', 'c', 'run', {}]], note: 'Image = read-only template, Container = uska chalta hua instance (upar ek writable layer).' }),
      '- **Image** = layers ka read-only stack (har Dockerfile instruction ek layer). **Container** = image + writable layer + process. Container delete = writable layer ka data gaya (isliye volumes).',
      '- **Kyun use karein:** "mere machine par chalta hai" ki jagah same environment dev se prod tak; tez deploy; ek host par kai apps; CI me clean builds.',
      c(`docker version
docker run hello-world
docker run -d --name web -p 8080:80 nginx     # -p host:container
curl localhost:8080`),
    ],
    '2.': [
      '## Daily commands aur samajhne wali baatein',
      c(`docker ps -a                       # saare containers (stopped bhi)
docker images ; docker pull python:3.12-slim
docker run -it --rm ubuntu bash    # interactive, band hone par delete
docker run -d -p 3000:3000 -e NODE_ENV=production --name api myapp:1.0
docker logs -f --tail 100 api
docker exec -it api sh             # chalte container ke andar
docker stop api ; docker start api ; docker restart api
docker rm -f api ; docker rmi myapp:1.0
docker inspect api | less          # poori detail (IP, mounts, env)
docker stats                       # live CPU/mem
docker cp api:/app/log.txt .       # file nikalo
docker system df ; docker system prune -af   # kachra saaf (savdhan)`),
      '- `-p 8080:80` = host ka 8080 container ke 80 se. `-e` env var. `-v` volume. `--rm` auto delete. `--restart unless-stopped` crash/reboot par wapas uthe. Limits: `--memory 512m --cpus 1`.',
      '- Container me **ek main process (PID 1)** hota hai; wo khatam to container khatam. Isliye foreground me chalao (nginx `daemon off`), background me nahi.',
      '- **stop vs kill:** stop SIGTERM bhejta hai (10s baad SIGKILL), isliye app me SIGTERM handle karo graceful shutdown ke liye.',
      '- **Tag:** `python:3.12-slim` pin karo, `latest` par production me bharosa mat karo (reproducible nahi).',
    ],
    '3.': [
      '## Dockerfile: layer cache aur sahi order',
      '- Docker har instruction ko cache karta hai. Ek layer badli to uske **neeche ki sab layers dobara** banti hain. Isliye jo kam badalta hai (dependencies) pehle, jo roz badalta hai (source code) baad me.',
      c(`# Galat: har code change par pip install dobara
FROM python:3.12-slim
WORKDIR /app
COPY . .
RUN pip install -r requirements.txt

# Sahi: requirements badle tabhi install dobara
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
USER 1000                               # non-root
EXPOSE 8000
HEALTHCHECK CMD curl -f http://localhost:8000/health || exit 1
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]`),
      '- **COPY vs ADD:** COPY simple (prefer). ADD tar extract/URL bhi karta hai (surprising). **RUN** build time par chalta hai, **CMD** default run command, **ENTRYPOINT** fixed executable (CMD uske args bante hain). **Exec form** `["a","b"]` use karo (signals sahi milte hain), shell form `CMD a b` nahi.',
      '- **ARG** build time, **ENV** runtime. Secrets ARG/ENV me mat daalo (image history me dikhte hain); BuildKit `--mount=type=secret`.',
      c(`# .dockerignore (build context chhota, secrets bahar)
.git
node_modules
.env
__pycache__
*.log
Dockerfile`),
      c(`docker build -t myapp:1.0 .
docker build --no-cache -t myapp:1.0 .       # cache ignore
docker history myapp:1.0                      # layers aur size
docker run --rm myapp:1.0 python -V`),
    ],
    '4.': [
      '## Multi-stage builds ka asli fayda',
      'Build tools (compiler, dev dependencies) final image me nahi chahiye. Pehle stage me build, last stage me sirf result copy karo: image 1GB se 100MB, aur attack surface kam.',
      c(`# Node app
FROM node:20 AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80`),
      c(`# Go: ek static binary, scratch/distroless par
FROM golang:1.22 AS build
WORKDIR /src
COPY . .
RUN CGO_ENABLED=0 go build -o /out/app ./cmd/app

FROM gcr.io/distroless/static
COPY --from=build /out/app /app
USER 65532
ENTRYPOINT ["/app"]`),
      '- **Base image ke options:** `slim` (Debian chhota), `alpine` (~5MB, musl libc: kuch Python wheels/glibc apps me dikkat), **distroless** (shell bhi nahi, sabse safe), `scratch` (khali).',
      '- Chhoti image = tez pull/deploy aur kam CVEs. Layers kam, `apt-get install --no-install-recommends` aur usi RUN me cache saaf: `RUN apt-get update && apt-get install -y x && rm -rf /var/lib/apt/lists/*`.',
      '- Size check: `docker images`, deep analysis ke liye `dive`.',
    ],
    '5.': [
      '## Volumes, bind mounts aur data safety',
      '- **Named volume:** Docker manage karta hai (`/var/lib/docker/volumes`), DB data ke liye best, container delete par bhi bacha. **Bind mount:** host ka folder seedha (dev me code live reload). **tmpfs:** RAM me (secrets/temp).',
      c(`docker volume create pgdata
docker run -d --name db -e POSTGRES_PASSWORD=pw \\
  -v pgdata:/var/lib/postgresql/data postgres:16
docker run -v "$(pwd)":/app -w /app node:20 npm test    # bind mount (dev)
docker volume ls ; docker volume inspect pgdata

# Backup volume
docker run --rm -v pgdata:/data -v "$(pwd)":/backup alpine tar czf /backup/pg.tgz -C /data .`),
      '- Container ki writable layer **temporary** hai aur dheemi bhi. Jo data bachana hai (DB, uploads) usse volume me rakho; logs stdout par (file me nahi).',
      '- Bind mount me permission/ownership ka jhamela (host user vs container user). `:ro` suffix se read-only mount.',
      '- Production me DB container ke bajaye managed DB (RDS/Cloud SQL) aksar behtar; container me DB dev/test ke liye.',
    ],
    '6.': [
      '## Docker networking',
      '- **bridge (default):** container private network me, host se `-p` publish karke. **User-defined bridge** me containers ek-doosre ko **naam se** dhundh lete hain (built-in DNS). **host:** host ka network seedha (isolation nahi). **none:** koi network nahi.',
      c(`docker network create appnet
docker run -d --name db --network appnet postgres:16
docker run -d --name api --network appnet -e DB_HOST=db myapi     # "db" naam se resolve
docker network ls ; docker network inspect appnet`),
      '- Container ke andar `localhost` = wo khud, **dusra container nahi**. Common galti: API ke andar `DB_HOST=localhost` likhna. Service ka naam use karo.',
      '- Port: `EXPOSE` sirf documentation hai; asli publish `-p` se. `-p 127.0.0.1:5432:5432` DB ko sirf local par kholta hai (poori duniya par nahi).',
      '- Debug: `docker exec api ping db`, `docker exec api getent hosts db`, `docker port api`.',
    ],
    '7.': [
      '## Docker Compose: ek poora stack',
      c(`# compose.yaml
services:
  api:
    build: .
    ports: ["8000:8000"]
    environment:
      DATABASE_URL: postgres://app:\${DB_PASSWORD}@db:5432/app
    depends_on:
      db: { condition: service_healthy }       # db ready hone tak ruko
    restart: unless-stopped
    volumes: ["./src:/app/src"]                # dev live reload
  db:
    image: postgres:16
    environment: { POSTGRES_USER: app, POSTGRES_PASSWORD: \${DB_PASSWORD}, POSTGRES_DB: app }
    volumes: ["pgdata:/var/lib/postgresql/data"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
      retries: 10
  redis:
    image: redis:7-alpine
volumes:
  pgdata:`),
      c(`docker compose up -d --build
docker compose ps ; docker compose logs -f api
docker compose exec db psql -U app
docker compose down            # containers hatao (volumes bachte)
docker compose down -v         # volumes bhi (data udega!)`),
      '- `depends_on` sirf start order deta hai, "ready" nahi; isliye `healthcheck` + `condition: service_healthy` (ya app me retry).',
      '- **Profiles** (`profiles: [debug]`), **override files** (`compose.override.yaml` dev ke liye), `.env` file se variables. Compose single host ke liye hai; multi-node ke liye Kubernetes.',
    ],
    '8.': [
      '## Registry, tagging aur CI',
      c(`docker login ghcr.io
docker tag myapp:1.0 ghcr.io/raj/myapp:1.0.3
docker push ghcr.io/raj/myapp:1.0.3
docker pull ghcr.io/raj/myapp:1.0.3`),
      '- Registries: Docker Hub, GHCR (GitHub), ECR (AWS), GCR/Artifact Registry, ACR, self-hosted Harbor.',
      '- **Tagging strategy:** immutable tag (git sha: `myapp:3f2a1c9`) deploy ke liye, plus moving tags (`1.4`, `latest`) convenience ke liye. Deploy hamesha sha ya version se; **digest** (`@sha256:...`) sabse pakka.',
      c(`# GitHub Actions: build + push
- uses: docker/setup-buildx-action@v3
- uses: docker/login-action@v3
  with: { registry: ghcr.io, username: \${{ github.actor }}, password: \${{ secrets.GITHUB_TOKEN }} }
- uses: docker/build-push-action@v5
  with:
    push: true
    tags: ghcr.io/\${{ github.repository }}:\${{ github.sha }}
    cache-from: type=gha
    cache-to: type=gha,mode=max`),
      '- Multi-arch (amd64 + arm64): `docker buildx build --platform linux/amd64,linux/arm64 ...` (M1/M2 Mac aur cloud ARM ke liye).',
    ],
    '9.': [
      '## Container security checklist',
      '- **Non-root user:** `USER 1000`. Root container escape ka risk badhata hai. **Read-only filesystem:** `--read-only --tmpfs /tmp`. **Capabilities drop:** `--cap-drop ALL`. `--privileged` kabhi nahi, `docker.sock` mount nahi (container ko host ka control mil jata hai).',
      '- **Minimal image** (distroless/slim), pinned versions, regular rebuild. **Scan:** `trivy image myapp:1.0` / `docker scout`. CI me high/critical CVE par fail.',
      '- **Secrets:** image/ENV/Compose file me nahi. Runtime par secret manager, Docker/K8s secrets, ya BuildKit secret mounts. `docker history` me ARG/ENV dikh jata hai.',
      c(`docker run -d --read-only --tmpfs /tmp --cap-drop ALL \\
  --security-opt no-new-privileges --memory 256m --pids-limit 100 \\
  -u 1000:1000 myapp:1.0`),
      '- Image **signing** (cosign), trusted registries, SBOM generate karo. Resource limits (memory/cpu/pids) se noisy neighbour ya fork-bomb rukta hai.',
    ],
    '10.': [
      '## Debugging aur interview Q&A',
      '- **Container turant exit ho raha:** `docker logs`, `docker ps -a` (exit code: 0 normal, 1 app error, 137 = SIGKILL/OOM, 139 segfault, 143 SIGTERM). PID 1 foreground me nahi to exit ho jata hai.',
      '- **Port nahi khul raha:** app `0.0.0.0` par bind kar rahi? (`127.0.0.1` par ho to bahar nahi), `-p` sahi? firewall?',
      '- **Build dheema:** `.dockerignore`, layer order, BuildKit cache. **Image bhaari:** multi-stage, slim base.',
      '- **Q: Image vs container?** Template vs chalta instance. **Q: Container vs VM?** Shared kernel/process isolation vs poora OS.',
      '- **Q: CMD vs ENTRYPOINT?** CMD default (override ho sakta), ENTRYPOINT fixed executable, CMD uske default args.',
      '- **Q: Data kaise persist?** Volumes/bind mounts. **Q: Containers aapas me kaise baat karte?** Same user-defined network, service name DNS.',
      '- **Q: Layers kya hain, cache kaise kaam karta?** Har instruction ek layer; badli to neeche ki rebuild, isliye order sahi.',
      '- **Q: Docker vs Kubernetes?** Docker container chalata hai; K8s kai machines par containers ko schedule, scale, heal karta hai.',
      '- **Q: Container ko memory limit lage aur cross kare?** OOM kill, exit 137.',
    ],
  },
  add: [
    {
      title: '11. Real project: FastAPI + Postgres + Redis ko containerize karna',
      def: 'Containerizing an application means writing a small cached multi-stage Dockerfile, running as non-root with a healthcheck, wiring services with Compose using service names and volumes, and verifying logs, health and persistence.',
      lines: [
        '## Step 1: Dockerfile (cache-friendly, non-root)',
        c(`FROM python:3.12-slim AS base
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
RUN useradd -u 1000 -m app

FROM base AS deps
COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt

FROM base AS runtime
COPY --from=deps /install /usr/local
COPY app ./app
USER app
EXPOSE 8000
HEALTHCHECK --interval=15s CMD python -c "import urllib.request as u; u.urlopen('http://localhost:8000/health')" || exit 1
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]`),
        '## Step 2: compose.yaml (api + db + redis)',
        'Upar chapter 7 wala stack use karo. `DATABASE_URL` me host `db`, Redis URL `redis://redis:6379/0`. Secrets `.env` me (gitignore).',
        '## Step 3: Chalao aur verify karo',
        c(`docker compose up -d --build
docker compose ps                      # api: healthy?
curl localhost:8000/health
docker compose logs -f api
docker compose exec db psql -U app -c "select 1"
# persistence test:
docker compose down && docker compose up -d       # data bacha? (volume ki wajah se haan)`),
        '## Step 4: Production ki taraf',
        '- Image tag = git sha, registry me push, CI se build + Trivy scan. Migrations alag one-off job (`docker compose run --rm api alembic upgrade head`). Logs stdout/JSON. Resource limits, restart policy, health endpoint. Phir Kubernetes/ECS/Cloud Run par deploy.',
        '## Common galtiyan ki list',
        '- `localhost` se doosre container ko bulana, root user, `latest` tag, secrets image me, `.dockerignore` na hona, dev dependencies prod image me, DB data bina volume ke, `depends_on` ko "ready" samajhna.',
        '> Apne kisi bhi project ko 30 minute me containerize karke dekho: yehi interview ka best answer hai.',
      ],
    },
  ],
};
