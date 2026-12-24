import { c, o } from './h.js';

// "FastAPI" guide ko deep karne wala extra content
export default {
  more: {
    '1.': [
      '## FastAPI kaise kaam karta hai',
      'FastAPI = **Starlette** (ASGI web framework) + **Pydantic** (validation) + Python **type hints**. Aap function likhte ho, type hints se FastAPI input validate karta hai, docs (OpenAPI) khud banata hai (`/docs` Swagger, `/redoc`).',
      c(`# main.py
from fastapi import FastAPI

app = FastAPI(title="Shop API", version="1.0.0")

@app.get("/health")
def health():
    return {"ok": True}

# chalao:  uvicorn main:app --reload      (dev)
# prod:    uvicorn main:app --host 0.0.0.0 --port 8000 --workers 4`),
      '- **ASGI vs WSGI:** ASGI async aur WebSocket support karta hai (FastAPI, Starlette); WSGI sync (Flask/Django classic). `uvicorn` ASGI server hai.',
      '- **def vs async def:** `def` endpoint thread pool me chalta hai (blocking code safe), `async def` event loop par (andar `await` wale async libraries use karo). `async def` ke andar `time.sleep`/blocking DB call mat karo, poora server ruk jata hai.',
      '- Project layout: `app/main.py`, `app/routers/`, `app/models.py` (DB), `app/schemas.py` (Pydantic), `app/deps.py`, `app/core/config.py`, `tests/`.',
    ],
    '2.': [
      '## Path, Query, Body, Header ka validation',
      c(`from fastapi import FastAPI, Query, Path, Header
from typing import Annotated

app = FastAPI()

@app.get("/items/{item_id}")
def read_item(
    item_id: Annotated[int, Path(ge=1)],                       # path param
    q: Annotated[str | None, Query(max_length=50)] = None,     # query ?q=...
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    x_request_id: Annotated[str | None, Header()] = None,      # X-Request-Id header
):
    return {"id": item_id, "q": q, "limit": limit}`),
      '- `GET /items/abc` -> **422** automatic (int nahi), `GET /items/5?limit=500` -> 422 (le=100). Aapko validation code nahi likhna.',
      '- Jis parameter ka default nahi wo required hai. `str | None = None` optional.',
      '- **Body:** Pydantic model type karo to FastAPI JSON body padhta hai. Multiple body, `Body(embed=True)`, `File`/`UploadFile`, `Form` bhi milte hain.',
      c(`from fastapi import UploadFile, File

@app.post("/upload")
async def upload(file: UploadFile = File(...)):
    data = await file.read()
    return {"name": file.filename, "size": len(data), "type": file.content_type}`),
      '- List query: `tags: Annotated[list[str], Query()] = []` -> `?tags=a&tags=b`.',
      '- Path me file jaisa path chahiye to `{path:path}` converter.',
    ],
    '3.': [
      '## Pydantic: validation, nested models, Create/Read split',
      c(`from pydantic import BaseModel, Field, EmailStr, field_validator, ConfigDict
from datetime import datetime

class UserCreate(BaseModel):
    email: EmailStr
    name: str = Field(min_length=2, max_length=50)
    age: int = Field(ge=18, le=120)
    password: str = Field(min_length=8)

    @field_validator("name")
    @classmethod
    def strip_name(cls, v: str) -> str:
        return v.strip().title()

class UserRead(BaseModel):                    # response me password nahi
    model_config = ConfigDict(from_attributes=True)   # ORM object se banane do
    id: int
    email: EmailStr
    name: str
    created_at: datetime`),
      '- **Alag schemas rakho:** `Create` (input), `Update` (sab optional), `Read` (output). Isse mass assignment aur secret leak dono rukte hain.',
      '- `response_model=UserRead` response ko filter + validate karta hai (extra fields hat jate hain).',
      c(`@app.post("/users", response_model=UserRead, status_code=201)
def create_user(u: UserCreate):
    ...        # u.password hash karke DB me; return ORM object, response_model filter karega`),
      '- **Nested:** `class Order(BaseModel): items: list[Item]; address: Address`. **Partial update:** `u.model_dump(exclude_unset=True)` se sirf bheje hue fields lo.',
      '- Pydantic v2 me `model_dump()`, `model_validate()`, `model_dump_json()` (v1 ke `.dict()`, `.parse_obj()` purane). `Literal["new","paid"]` aur `Enum` se allowed values.',
      '- Validation fail par FastAPI 422 deta hai: `{"detail":[{"loc":["body","age"],"msg":"...","type":"..."}]}`.',
    ],
    '4.': [
      '## Errors ka consistent handling',
      c(`from fastapi import HTTPException, Request
from fastapi.responses import JSONResponse

@app.get("/users/{uid}")
def get_user(uid: int):
    u = db.get(uid)
    if not u:
        raise HTTPException(status_code=404, detail="User nahi mila")
    return u

class AppError(Exception):
    def __init__(self, code: str, msg: str, status: int = 400):
        self.code, self.msg, self.status = code, msg, status

@app.exception_handler(AppError)
async def app_error_handler(request: Request, exc: AppError):
    return JSONResponse(status_code=exc.status,
        content={"type": exc.code, "title": exc.msg, "status": exc.status})`),
      '- `raise HTTPException(status_code=409, detail=..., headers={...})`. Business errors ke liye custom exception + ek handler: poore API me ek hi error format.',
      '- Unexpected exception par 500 aur log: `@app.exception_handler(Exception)` me traceback log karo par client ko generic message do.',
      '- Response control: `status_code=201`, `Response`, `RedirectResponse`, `StreamingResponse` (badi file), `FileResponse`, `responses={404: {"model": ErrorOut}}` se docs me error shapes.',
    ],
    '5.': [
      '## Dependency Injection (Depends) aur Routers',
      'Dependency = ek function jo FastAPI request se pehle chalata hai aur uski return value endpoint ko deta hai: DB session, current user, pagination params, permission check. Reuse + test me override aasaan.',
      c(`from fastapi import Depends, APIRouter

def pagination(skip: int = 0, limit: int = 20):
    return {"skip": skip, "limit": min(limit, 100)}

def get_db():
    db = SessionLocal()
    try:
        yield db            # endpoint ko mila
    finally:
        db.close()          # response ke baad cleanup

router = APIRouter(prefix="/users", tags=["users"], dependencies=[Depends(get_current_user)])

@router.get("/")
def list_users(p: dict = Depends(pagination), db = Depends(get_db)):
    return db.query(User).offset(p["skip"]).limit(p["limit"]).all()

app.include_router(router)`),
      '- Dependencies **chain** ho sakti hain (`get_current_user` -> `get_db` + token). Ek request me same dependency cache hoti hai.',
      '- **Testing me override:** `app.dependency_overrides[get_db] = get_test_db` se test DB lag jata hai, auth bypass bhi aasaan.',
      '- Routers se app modules me bantta hai (`routers/users.py`, `routers/orders.py`), har ek ka prefix, tags, aur common dependencies (auth).',
    ],
    '6.': [
      '## SQLAlchemy ke saath CRUD (sync, 2.0 style)',
      c(`from sqlalchemy import create_engine, select, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker, Session

engine = create_engine("postgresql+psycopg://user:pw@localhost/shop", pool_size=10, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False)

class Base(DeclarativeBase): pass

class User(Base):
    __tablename__ = "users"
    id: Mapped[int] = mapped_column(primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    name: Mapped[str]
    password_hash: Mapped[str]`),
      c(`@router.post("/", response_model=UserRead, status_code=201)
def create(u: UserCreate, db: Session = Depends(get_db)):
    if db.scalar(select(User).where(User.email == u.email)):
        raise HTTPException(409, "Email pehle se hai")
    row = User(email=u.email, name=u.name, password_hash=hash_pw(u.password))
    db.add(row); db.commit(); db.refresh(row)
    return row

@router.get("/{uid}", response_model=UserRead)
def read(uid: int, db: Session = Depends(get_db)):
    row = db.get(User, uid)
    if not row: raise HTTPException(404, "nahi mila")
    return row

@router.delete("/{uid}", status_code=204)
def delete(uid: int, db: Session = Depends(get_db)):
    row = db.get(User, uid)
    if not row: raise HTTPException(404, "nahi mila")
    db.delete(row); db.commit()`),
      '- **Migrations: Alembic.** `alembic revision --autogenerate -m "add users"` then `alembic upgrade head`. `Base.metadata.create_all()` sirf demo ke liye.',
      '- **N+1 se bacho:** relationship me `selectinload(User.orders)` / `joinedload`. Pagination ke saath `limit/offset` ya keyset.',
      '- **Async:** `create_async_engine` + `AsyncSession` + `asyncpg`, aur queries me `await db.execute(...)`. Sync aur async mix mat karo.',
      '- Transaction: `with db.begin():` ya commit/rollback ek hi jagah (dependency me), exception par rollback.',
    ],
    '7.': [
      '## JWT auth ka poora flow',
      c(`from datetime import datetime, timedelta, timezone
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import jwt, JWTError
from passlib.context import CryptContext

SECRET, ALGO = settings.secret_key, "HS256"          # env se, code me nahi
pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2 = OAuth2PasswordBearer(tokenUrl="/auth/login")

def make_token(sub: str, minutes: int = 15) -> str:
    exp = datetime.now(timezone.utc) + timedelta(minutes=minutes)
    return jwt.encode({"sub": sub, "exp": exp}, SECRET, algorithm=ALGO)

@app.post("/auth/login")
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == form.username))
    if not user or not pwd.verify(form.password, user.password_hash):
        raise HTTPException(401, "email ya password galat", headers={"WWW-Authenticate": "Bearer"})
    return {"access_token": make_token(str(user.id)), "token_type": "bearer"}

def get_current_user(token: str = Depends(oauth2), db: Session = Depends(get_db)) -> User:
    try:
        uid = int(jwt.decode(token, SECRET, algorithms=[ALGO])["sub"])
    except (JWTError, KeyError, ValueError):
        raise HTTPException(401, "token galat ya expire")
    user = db.get(User, uid)
    if not user: raise HTTPException(401, "user nahi mila")
    return user

def require_admin(user: User = Depends(get_current_user)):
    if user.role != "admin": raise HTTPException(403, "admin chahiye")
    return user`),
      '- Swagger `/docs` me "Authorize" button milta hai kyunki `OAuth2PasswordBearer` use hua.',
      '- **Ownership check:** `if order.user_id != user.id: raise HTTPException(404)` (BOLA se bacho).',
      '- Refresh token alag (long expiry, DB me store/revoke), access token chhota. Passwords bcrypt/argon2, login par rate limit, HTTPS.',
    ],
    '8.': [
      '## Async, middleware, CORS, background tasks',
      c(`import httpx, asyncio
from fastapi import BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(CORSMiddleware, allow_origins=["https://app.example.com"],
                   allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

@app.middleware("http")
async def timing(request, call_next):
    import time; t = time.perf_counter()
    response = await call_next(request)
    response.headers["X-Process-Time-ms"] = str(round((time.perf_counter() - t) * 1000, 1))
    return response

@app.get("/aggregate")
async def aggregate():
    async with httpx.AsyncClient(timeout=5) as client:
        a, b = await asyncio.gather(client.get("https://a.example/x"), client.get("https://b.example/y"))
    return {"a": a.json(), "b": b.json()}      # dono parallel: total time ~ max, sum nahi

def send_email(to: str): ...

@app.post("/signup")
def signup(email: str, bg: BackgroundTasks):
    bg.add_task(send_email, email)             # response ke baad chalega
    return {"ok": True}`),
      '- **BackgroundTasks** halke kaam ke liye. Bhaari, retry-wale, ya server restart par bachne wale jobs ke liye **Celery/RQ/Arq + Redis** (queue worker).',
      '- **Lifespan:** startup/shutdown par DB pool, ML model load: `@asynccontextmanager async def lifespan(app): ...; yield; ...` aur `FastAPI(lifespan=lifespan)`.',
      '- **WebSocket:** `@app.websocket("/ws")`, `await ws.accept()`, `await ws.receive_text()/send_text()`.',
      '- CORS me `allow_origins=["*"]` ke saath `allow_credentials=True` mat karo. Rate limit ke liye `slowapi` ya gateway.',
    ],
    '9.': [
      '## Testing aur settings',
      c(`# tests/test_users.py
from fastapi.testclient import TestClient
from app.main import app
from app.deps import get_db

def override_db():
    db = TestingSession()
    try: yield db
    finally: db.close()
app.dependency_overrides[get_db] = override_db

client = TestClient(app)

def test_create_and_get():
    r = client.post("/users/", json={"email": "a@x.com", "name": "asha", "age": 25, "password": "secret123"})
    assert r.status_code == 201
    uid = r.json()["id"]
    assert client.get(f"/users/{uid}").json()["name"] == "Asha"

def test_validation():
    r = client.post("/users/", json={"email": "bad", "name": "a", "age": 10, "password": "x"})
    assert r.status_code == 422`),
      '- Fixtures (pytest) se test DB banao aur har test ke baad rollback/clean. Auth wale endpoint ke liye token fixture ya `get_current_user` override.',
      c(`# app/core/config.py  (Pydantic Settings: env vars se type-safe config)
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env")
    database_url: str
    secret_key: str
    debug: bool = False

settings = Settings()`),
      '- `.env` ko git me mat daalo; `.env.example` rakho. Alag settings dev/test/prod ke liye.',
    ],
    '10.': [
      '## Production deploy aur ML model serving',
      c(`# Dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app ./app
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]`),
      '- Prod stack: container -> reverse proxy (Nginx/Traefik, TLS) -> uvicorn/gunicorn workers. Health endpoint (`/health`) aur readiness (DB reachable). Logs stdout par, JSON format.',
      '- Workers = CPU cores ke aas-paas; Kubernetes me aksar 1 worker per pod aur pods scale karo.',
      c(`# ML model serving: model ek baar load, har request par predict
from contextlib import asynccontextmanager
import joblib
from pydantic import BaseModel

models = {}
@asynccontextmanager
async def lifespan(app):
    models["clf"] = joblib.load("model.pkl")      # startup par ek baar
    yield
    models.clear()
app = FastAPI(lifespan=lifespan)

class Features(BaseModel):
    age: float
    income: float

@app.post("/predict")
def predict(f: Features):
    X = [[f.age, f.income]]
    p = models["clf"].predict_proba(X)[0][1]
    return {"probability": float(p), "label": int(p > 0.5)}`),
      '- CPU-heavy inference sync `def` me rakho (threadpool) ya alag worker/queue me; bade models ke liye batching, GPU server (Triton/vLLM). Model version response me bhejo.',
    ],
    '11.': [
      '## FastAPI interview Q&A',
      '- **FastAPI Flask se alag kyu?** Type-hint based validation, auto docs, async support, Pydantic, dependency injection; performance Starlette/uvicorn ki wajah se achhi.',
      '- **async def kab, def kab?** Async libraries (httpx, asyncpg) ho to `async def`; blocking libraries ho to `def` (threadpool).',
      '- **Depends kya karta hai?** Reusable dependency inject karta hai (DB, auth, pagination), request-scoped cache, test me override.',
      '- **response_model ka kaam?** Output filter + validate + docs; sensitive fields hata deta hai.',
      '- **Validation errors ka status?** 422 Unprocessable Entity, detail me field-wise errors.',
      '- **Background tasks vs Celery?** Tasks same process me, halke; Celery alag workers, retries, persistence.',
      '- **Auth kaise karoge?** OAuth2 password flow + JWT, Depends se current_user, role/ownership checks.',
      '- **Concurrency model?** Ek event loop per worker process; I/O wait par doosre requests chalte hain; CPU-bound kaam block karta hai.',
      '- **Scale?** Stateless app, kai workers/pods, DB pool size, cache, queue.',
    ],
  },
  add: [
    {
      title: '12. Mini project: Notes API (poora code, structure ke saath)',
      def: 'A small production-shaped FastAPI service separates schemas, models, dependencies and routers, uses Pydantic for validation, SQLAlchemy for persistence, JWT for auth and ownership checks so each user only reads their own data.',
      lines: [
        '## Structure',
        c(`notes_api/
  app/
    main.py        # app + routers + lifespan
    core/config.py # settings
    db.py          # engine, SessionLocal, get_db
    models.py      # SQLAlchemy tables
    schemas.py     # Pydantic Create/Read
    auth.py        # hash, JWT, get_current_user
    routers/notes.py
  tests/test_notes.py
  Dockerfile, requirements.txt, .env.example`),
        '## models.py aur schemas.py',
        c(`# models.py
from sqlalchemy import ForeignKey, String, Text, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db import Base

class Note(Base):
    __tablename__ = "notes"
    id: Mapped[int] = mapped_column(primary_key=True)
    owner_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    title: Mapped[str] = mapped_column(String(120))
    body: Mapped[str] = mapped_column(Text, default="")
    created_at: Mapped[DateTime] = mapped_column(DateTime(timezone=True), server_default=func.now())

# schemas.py
from pydantic import BaseModel, Field, ConfigDict
class NoteCreate(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    body: str = ""
class NoteUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=120)
    body: str | None = None
class NoteRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    body: str`),
        '## routers/notes.py (ownership check ke saath)',
        c(`from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session
from app.db import get_db
from app.auth import get_current_user
from app.models import Note, User
from app.schemas import NoteCreate, NoteUpdate, NoteRead

router = APIRouter(prefix="/notes", tags=["notes"])

def own_note(note_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)) -> Note:
    note = db.get(Note, note_id)
    if not note or note.owner_id != user.id:
        raise HTTPException(404, "note nahi mila")      # 403 nahi: existence leak na ho
    return note

@router.post("", response_model=NoteRead, status_code=201)
def create(data: NoteCreate, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    note = Note(owner_id=user.id, **data.model_dump())
    db.add(note); db.commit(); db.refresh(note)
    return note

@router.get("", response_model=list[NoteRead])
def list_notes(q: str | None = None, limit: int = Query(20, le=100), offset: int = 0,
               db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    stmt = select(Note).where(Note.owner_id == user.id).order_by(Note.id.desc()).limit(limit).offset(offset)
    if q:
        stmt = stmt.where(Note.title.ilike(f"%{q}%"))
    return db.scalars(stmt).all()

@router.get("/{note_id}", response_model=NoteRead)
def read(note: Note = Depends(own_note)):
    return note

@router.patch("/{note_id}", response_model=NoteRead)
def update(data: NoteUpdate, note: Note = Depends(own_note), db: Session = Depends(get_db)):
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(note, k, v)
    db.commit(); db.refresh(note)
    return note

@router.delete("/{note_id}", status_code=204)
def delete(note: Note = Depends(own_note), db: Session = Depends(get_db)):
    db.delete(note); db.commit()`),
        '## Test kya kya karna hai',
        '- Register -> login -> token. Note create (201), list me dikhe, dusre user ka token se wahi id par **404**. Bina token **401**. Title khali par **422**. PATCH sirf bheje field badle.',
        '## Agle kadam',
        '- Alembic migration, refresh token, rate limit, Dockerfile + CI (pytest chalao), Postgres, cursor pagination, structured logging. Deploy: Render/Railway/Fly ya Kubernetes.',
        '> Is project ko khud likho (copy nahi), phir README me endpoints aur curl examples likho. Interview me yehi dikhta hai.',
      ],
    },
  ],
};
