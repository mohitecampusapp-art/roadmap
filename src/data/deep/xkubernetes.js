import { c, o, g } from './h.js';

// "Kubernetes" guide ko deep karne wala extra content
export default {
  more: {
    '1.': [
      '## Kubernetes ka architecture: kaun kya karta hai',
      g({ title: 'Kubernetes cluster', n: [['u', 'kubectl|(tum)', 20, 100, 'client'], ['api', 'API server', 180, 100, 'svc'], ['etcd', 'etcd|(cluster state)', 340, 20, 'db'], ['sch', 'Scheduler', 340, 100, 'svc'], ['cm', 'Controller|manager', 340, 180, 'svc'], ['k', 'kubelet +|container runtime|(worker node)', 540, 100, 'hl', 150, 56]], e: [['u', 'api', 'YAML/REST', {}], ['api', 'etcd', 'read/write', { b: 1 }], ['api', 'sch', 'unscheduled pods', { b: 1 }], ['api', 'cm', 'watch', { b: 1 }], ['api', 'k', 'pod spec', {}]], note: 'Control plane = API server, etcd, scheduler, controllers. Worker node = kubelet, kube-proxy, runtime.' }),
      '- **Declarative + reconciliation loop:** tum "desired state" likhte ho (3 replicas), controllers lagatar actual state dekhte aur usko desired ke barabar karte rehte hain. Pod mar gaya to naya ban jata hai: yehi **self-healing** hai.',
      '- **Control plane:** API server (sab kuch iske through, auth/validation), etcd (saara state, key-value, backup zaroori), scheduler (pod kis node par), controller manager (Deployment/ReplicaSet/Node controllers). **Node:** kubelet (pod chalata), kube-proxy (Service routing), container runtime (containerd).',
      '- **Kab chahiye:** kai services, auto scaling, rolling updates, self-healing. **Kab nahi:** ek chhota app (Docker Compose / PaaS / Cloud Run kaafi). K8s ka operational kharcha bada hai.',
      '- Local practice: **kind**, **minikube**, **k3d**, Docker Desktop. Managed: EKS, GKE, AKS.',
    ],
    '2.': [
      '## kubectl aur YAML ka dhancha',
      c(`kubectl config get-contexts ; kubectl config use-context dev
kubectl get pods -A -o wide
kubectl get deploy,svc,ing -n shop
kubectl describe pod api-7d9f-xk2l          # Events section: galti yahin dikhti hai
kubectl logs api-7d9f-xk2l -f --previous    # --previous: crash hue container ke logs
kubectl exec -it api-7d9f-xk2l -- sh
kubectl apply -f deploy.yaml                # declarative create/update
kubectl delete -f deploy.yaml
kubectl port-forward svc/api 8080:80
kubectl get pod x -o yaml                   # poora object
kubectl explain deployment.spec.strategy    # built-in docs
kubectl api-resources`),
      c(`apiVersion: apps/v1          # kind ke hisab se
kind: Deployment
metadata:
  name: api
  namespace: shop
  labels: { app: api }
spec: ...                    # desired state
# status: ... (cluster khud likhta hai, actual state)`),
      '- **Namespace:** logical partition (dev/staging/team) quota aur RBAC ke saath. **Labels** (key-value) se objects ko group/select karte hain; **selectors** unhe dhundhte hain (Service -> Pods). **Annotations** metadata (tools ke liye).',
      '- `kubectl apply --dry-run=server -f x.yaml` aur `kubectl diff -f x.yaml` se apply se pehle dekho.',
      '- Alias `k=kubectl`, `kubens`/`kubectx`, `k9s` (terminal UI) kaam tez karte hain.',
    ],
    '3.': [
      '## Deployment: rolling update aur rollback',
      c(`apiVersion: apps/v1
kind: Deployment
metadata: { name: api }
spec:
  replicas: 3
  selector: { matchLabels: { app: api } }
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }   # kabhi capacity kam nahi
  template:
    metadata: { labels: { app: api } }
    spec:
      containers:
        - name: api
          image: ghcr.io/raj/api:3f2a1c9
          ports: [{ containerPort: 8000 }]`),
      '- **Hierarchy:** Deployment -> ReplicaSet (replicas count banaye rakhta) -> Pods. Update par naya ReplicaSet banta hai aur purana dheere scale down.',
      c(`kubectl set image deploy/api api=ghcr.io/raj/api:9c1d2e4
kubectl rollout status deploy/api
kubectl rollout history deploy/api
kubectl rollout undo deploy/api                 # pichhle version par wapas
kubectl scale deploy/api --replicas=5
kubectl rollout restart deploy/api`),
      '- Pod **ephemeral** hai: IP badalta hai, mar sakta hai. Isliye seedha Pod mat banao, Deployment se banao; Service se access karo.',
      '- Pod ke andar kai containers (sidecar: log shipper, service mesh proxy) same network/volume share karte hain. **initContainers** main container se pehle chalte hain (migration, wait-for-db).',
    ],
    '4.': [
      '## Services, Ingress aur DNS',
      c(`apiVersion: v1
kind: Service
metadata: { name: api }
spec:
  type: ClusterIP              # sirf cluster ke andar (default)
  selector: { app: api }       # in labels wale pods
  ports: [{ port: 80, targetPort: 8000 }]`),
      '- **Service** pods ke liye stable IP + DNS naam (`api.shop.svc.cluster.local`, same namespace me `api`) deta hai aur healthy pods me load balance karta hai (sirf **Ready** pods).',
      '- **Types:** ClusterIP (internal), NodePort (har node ka port 30000+), **LoadBalancer** (cloud LB, har service par kharcha), ExternalName (CNAME), Headless (`clusterIP: None`, StatefulSet ke liye).',
      c(`apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web
  annotations: { cert-manager.io/cluster-issuer: letsencrypt }
spec:
  ingressClassName: nginx
  tls: [{ hosts: [shop.example.com], secretName: shop-tls }]
  rules:
    - host: shop.example.com
      http:
        paths:
          - { path: /api, pathType: Prefix, backend: { service: { name: api, port: { number: 80 } } } }
          - { path: /,    pathType: Prefix, backend: { service: { name: web, port: { number: 80 } } } }`),
      '- **Ingress** HTTP(S) routing (host/path), TLS, ek LB par kai services. Ke liye Ingress Controller chahiye (nginx, Traefik). Naya standard **Gateway API**.',
      '- **NetworkPolicy:** default me sab pods sab se baat kar sakte hain; policy se restrict karo ("db sirf api se"). CNI plugin (Calico/Cilium) support kare tab chalta hai.',
      '- Debug: `kubectl get endpoints api` khali ho to selector/labels ya readiness galat hai.',
    ],
    '5.': [
      '## Config aur secrets ko sahi se pass karna',
      c(`apiVersion: v1
kind: ConfigMap
metadata: { name: api-config }
data:
  LOG_LEVEL: info
  FEATURE_X: "true"
---
apiVersion: v1
kind: Secret
metadata: { name: api-secret }
type: Opaque
stringData:                     # apply par base64 ban jata hai
  DATABASE_URL: postgres://app:pw@db:5432/app`),
      c(`# Deployment me use
containers:
  - name: api
    envFrom:
      - configMapRef: { name: api-config }
      - secretRef: { name: api-secret }
    volumeMounts: [{ name: cfg, mountPath: /etc/app }]
volumes:
  - name: cfg
    configMap: { name: api-config }`),
      '- **Secret sirf base64 hai, encryption nahi.** Git me plain secret commit mat karo. Use: etcd encryption at rest, RBAC, **External Secrets Operator / Sealed Secrets / Vault / cloud secret manager**.',
      '- Env var se config badle to pod restart chahiye; volume se mount ho to file kuch der me update hoti hai (app ko reload karna aana chahiye).',
      '- **Storage:** `PersistentVolume` (asli disk) + `PersistentVolumeClaim` (pod ki maang) + `StorageClass` (dynamic provisioning). `emptyDir` pod ke saath mar jata hai.',
    ],
    '6.': [
      '## StatefulSet, DaemonSet, Job, CronJob: kab kaun',
      '- **Deployment:** stateless apps, pods interchangeable. **StatefulSet:** stable naam (`db-0, db-1`), stable storage har pod ka alag PVC, ordered start/stop: databases, Kafka, Elasticsearch.',
      '- **DaemonSet:** har node par ek pod (log agent, monitoring agent, CNI). **Job:** ek baar chalke complete (migration, batch), `backoffLimit` retries. **CronJob:** schedule par Job.',
      c(`apiVersion: batch/v1
kind: CronJob
metadata: { name: nightly-report }
spec:
  schedule: "0 2 * * *"
  concurrencyPolicy: Forbid          # overlap nahi
  successfulJobsHistoryLimit: 3
  jobTemplate:
    spec:
      backoffLimit: 2
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - { name: report, image: ghcr.io/raj/report:1.2, args: ["--date", "yesterday"] }`),
      '- Database ko K8s me chalana mushkil (backup, failover, upgrades). Managed DB ya **Operator** (CloudNativePG, Strimzi) use karo.',
    ],
    '7.': [
      '## Resources, probes aur scheduling: production ke liye zaroori',
      c(`containers:
  - name: api
    resources:
      requests: { cpu: "250m", memory: "256Mi" }     # scheduler isi ke hisab se node chunta
      limits:   { cpu: "1",    memory: "512Mi" }     # isse upar: CPU throttle, memory = OOMKilled
    readinessProbe:                                  # traffic lena shuru karein?
      httpGet: { path: /ready, port: 8000 }
      periodSeconds: 5
    livenessProbe:                                   # fail to container restart
      httpGet: { path: /health, port: 8000 }
      initialDelaySeconds: 20
      failureThreshold: 3
    startupProbe:                                    # dheema start hone wali app
      httpGet: { path: /health, port: 8000 }
      failureThreshold: 30
      periodSeconds: 5`),
      '- **requests vs limits:** request = guaranteed minimum (scheduling), limit = hard cap. CPU limit par **throttling**, memory limit par **OOMKilled** (exit 137). QoS: Guaranteed / Burstable / BestEffort (node pressure me BestEffort pehle marte hain).',
      '- **Readiness fail** -> Service se bahar (restart nahi). **Liveness fail** -> restart. Liveness me DB check mat daalo (DB girne par sab pods restart loop). **Startup probe** dheemi apps ko liveness se bachata hai.',
      '- **Scheduling:** `nodeSelector`, **affinity/anti-affinity** (pods alag nodes/zones par fail-safe), **taints/tolerations** (special nodes: GPU), `topologySpreadConstraints`, **PodDisruptionBudget** (maintenance me min pods up).',
      c(`apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: { name: api-pdb }
spec: { minAvailable: 2, selector: { matchLabels: { app: api } } }`),
      '- **Graceful shutdown:** SIGTERM par app naye requests lena band kare, `terminationGracePeriodSeconds` (30s) me chalte kaam khatam kare, aur `preStop` sleep se endpoints update hone ka time mile.',
    ],
    '8.': [
      '## Autoscaling ke 3 star',
      '- **HPA (Horizontal Pod Autoscaler):** load par pods ki sankhya badhata/ghatata hai. **VPA:** pod ke requests/limits suggest/badalta hai. **Cluster Autoscaler / Karpenter:** pods pending ho to naye nodes jodta hai.',
      c(`apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: { name: api }
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: api }
  minReplicas: 3
  maxReplicas: 20
  metrics:
    - type: Resource
      resource: { name: cpu, target: { type: Utilization, averageUtilization: 60 } }
  behavior:
    scaleDown: { stabilizationWindowSeconds: 300 }   # flapping se bachao`),
      '- Formula: `desired = ceil(current * currentMetric / target)`. HPA ke liye `requests` set hona zaroori (utilization usi ka %). **KEDA** queue length/Kafka lag par scale karta hai (event-driven).',
      '- Scale-up me delay: image pull, startup. Isliye `minReplicas` > 1, chhoti images, aur load pattern ke hisab se headroom rakho.',
    ],
    '9.': [
      '## RBAC aur cluster security',
      c(`apiVersion: rbac.authorization.k8s.io/v1
kind: Role                       # namespace-level (ClusterRole = poore cluster)
metadata: { name: pod-reader, namespace: shop }
rules:
  - apiGroups: [""]
    resources: ["pods", "pods/log"]
    verbs: ["get", "list", "watch"]
---
kind: RoleBinding                # role ko user/group/serviceaccount se jodo
apiVersion: rbac.authorization.k8s.io/v1
metadata: { name: read-pods, namespace: shop }
subjects: [{ kind: User, name: asha }]
roleRef: { kind: Role, name: pod-reader, apiGroup: rbac.authorization.k8s.io }`),
      '- **Least privilege:** `cluster-admin` sirf admin ko; apps ke liye alag **ServiceAccount** (`automountServiceAccountToken: false` jab zaroorat na ho). `kubectl auth can-i delete pods --as asha -n shop`.',
      '- **Pod security:** `runAsNonRoot: true`, `readOnlyRootFilesystem: true`, `allowPrivilegeEscalation: false`, `capabilities: drop: ["ALL"]`, seccomp RuntimeDefault. Namespace par **Pod Security Admission** (restricted).',
      '- Secrets encrypt, NetworkPolicy default-deny, image scan + signed images + trusted registry, admission policies (Kyverno/OPA Gatekeeper), API server public na rakho, audit logs on.',
    ],
    '10.': [
      '## Helm, Kustomize aur GitOps',
      '- **Helm:** K8s ka package manager. **Chart** = templates + `values.yaml`. Release install/upgrade/rollback.',
      c(`helm repo add bitnami https://charts.bitnami.com/bitnami
helm install db bitnami/postgresql -n shop -f my-values.yaml
helm upgrade --install api ./chart -n shop --set image.tag=3f2a1c9
helm history api -n shop ; helm rollback api 2 -n shop
helm template ./chart -f values-prod.yaml | kubectl apply --dry-run=server -f -`),
      c(`# chart/templates/deployment.yaml ka ek tukda
image: "{{ .Values.image.repo }}:{{ .Values.image.tag }}"
replicas: {{ .Values.replicas | default 2 }}`),
      '- **Kustomize:** bina templates ke: `base/` + `overlays/dev|prod` (patch se replicas/image/config badlo), `kubectl apply -k overlays/prod`.',
      '- **GitOps (Argo CD / Flux):** Git = single source of truth. Controller cluster ko Git se **sync** rakhta hai; manual `kubectl apply` nahi. Fayde: audit trail, PR se review, rollback = git revert, drift detect.',
      '- Flow: CI image banata + sha push karta -> manifests repo me tag update (PR) -> Argo CD sync -> cluster. Environment promotion = PR.',
    ],
    '11.': [
      '## Pod kharab hai: status se diagnosis',
      c(`kubectl get pods
# Pending           -> schedule nahi hua (resources/taint/PVC): describe pod -> Events
# ImagePullBackOff  -> image naam/tag galat ya registry auth (imagePullSecrets)
# CrashLoopBackOff  -> app start hote hi crash: logs --previous, config/env, probe
# OOMKilled (137)   -> memory limit kam / leak: limit badhao ya fix
# Running 0/1       -> readiness fail: probe path/port, dependency down
# Error / Completed -> Job ka natija`),
      c(`kubectl describe pod <p>                   # Events sabse kaam ki cheez
kubectl logs <p> -c <container> --previous
kubectl get events --sort-by=.lastTimestamp -A | tail -20
kubectl top pods ; kubectl top nodes        # metrics-server chahiye
kubectl debug -it <p> --image=busybox --target=api   # ephemeral debug container
kubectl run tmp --rm -it --image=curlimages/curl -- sh   # cluster ke andar se test`),
      '- **Service se connect nahi:** `kubectl get endpoints svc` (khali = selector/readiness), DNS (`nslookup api` pod se), NetworkPolicy, port vs targetPort.',
      '- **Observability stack:** metrics (Prometheus + Grafana, kube-state-metrics), logs (Loki/ELK, fluent-bit DaemonSet), traces (OpenTelemetry + Jaeger/Tempo), alerts (Alertmanager). **Golden signals:** latency, traffic, errors, saturation.',
    ],
    '12.': [
      '## Interview Q&A aur ek sample deployment',
      '- **Pod vs Deployment?** Pod chhoti unit (ephemeral); Deployment replicas, rolling update, self-healing deta hai.',
      '- **ClusterIP vs NodePort vs LoadBalancer?** Internal vs har node ka port vs cloud LB.',
      '- **Readiness vs liveness?** Traffic lena ya nahi vs restart karna ya nahi.',
      '- **ConfigMap vs Secret?** Dono config, Secret sensitive (base64, encrypt karna alag).',
      '- **Rolling update kaise safe?** `maxUnavailable: 0`, readiness probe, PDB, rollback.',
      '- **Pod pending kyun?** Resources kam, taint, PVC unbound, node selector.',
      '- **StatefulSet kab?** Stable identity/storage chahiye (DB).',
      '- **Request flow:** client -> LB -> Ingress -> Service -> Pod (kube-proxy/iptables ya IPVS).',
      '- **HPA kaise kaam karta?** Metrics-server se metrics, target se compare, replicas ka formula, stabilization.',
      '- **Zero-downtime deploy checklist:** readiness probe, `maxUnavailable: 0`, graceful shutdown + preStop, PDB, kam se kam 2+ replicas, backward compatible DB migration.',
    ],
  },
  add: [
    {
      title: '13. Poora app K8s par: web + api + db ka worked example',
      def: 'Deploying a real app to Kubernetes means packaging config and secrets, running stateless services as Deployments behind Services and an Ingress with probes and resource limits, scaling with an HPA, and persisting data through a managed database or a StatefulSet.',
      lines: [
        '## Architecture',
        g({ title: 'Shop app on Kubernetes', n: [['u', 'User', 20, 80, 'client'], ['i', 'Ingress|TLS', 150, 80, 'lb'], ['w', 'web|Deployment x2', 300, 20, 'svc'], ['a', 'api|Deployment x3|HPA', 300, 140, 'svc'], ['d', 'Postgres|(managed / StatefulSet)', 500, 140, 'db'], ['r', 'Redis', 500, 40, 'cache']], e: [['u', 'i', 'https', {}], ['i', 'w', '/', {}], ['i', 'a', '/api', {}], ['a', 'd', '', {}], ['a', 'r', 'cache', {}]], note: 'Config ConfigMap/Secret se, images registry se, deploy GitOps se.' }),
        '## Files (namespace: shop)',
        c(`k8s/
  namespace.yaml
  api-config.yaml        # ConfigMap + Secret (ya ExternalSecret)
  api-deploy.yaml        # Deployment + probes + resources
  api-svc.yaml
  api-hpa.yaml
  web-deploy.yaml, web-svc.yaml
  ingress.yaml
  pdb.yaml, networkpolicy.yaml`),
        c(`kubectl create ns shop
kubectl apply -n shop -f k8s/
kubectl get all -n shop
kubectl rollout status deploy/api -n shop
curl -H "Host: shop.example.com" http://<ingress-ip>/api/health`),
        '## Release process',
        '- 1) CI: test -> image build -> `ghcr.io/raj/api:<sha>` push -> Trivy scan. 2) Manifest me image tag update (PR). 3) Argo CD sync, rolling update. 4) Dashboard par error rate/latency dekho; kharab ho to `git revert` (ya `kubectl rollout undo`).',
        '## DB migration (zero downtime)',
        '- **Expand -> migrate -> contract:** pehle naya column add (nullable), code dono ko samjhe, data backfill, phir purana hatao. Migration ek **Job** (ya Helm hook) me, app rollout se pehle.',
        '## Failure drills (practice karo)',
        '- Pod delete karo (`kubectl delete pod`) aur dekho naya ban gaya. Node drain (`kubectl drain`) par PDB ka asar. Galat image tag do aur `ImagePullBackOff` dekho, `rollout undo`. Memory limit kam karke `OOMKilled` dekho. Readiness fail karke dekho traffic ruk gaya.',
        '> Local `kind` cluster par ye sab free me kar sakte ho: `kind create cluster`.',
      ],
    },
  ],
};
