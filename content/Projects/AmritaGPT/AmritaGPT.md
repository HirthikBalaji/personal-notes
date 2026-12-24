# AmritaGPT — Local On-Premise System Architecture, Features & Security Report (System Administrator Edition)

**Prepared For:** System Administrators, On-Premise Infrastructure Engineers & Institutional IT Security Teams  

**Platform:** AmritaGPT (Institutional Enterprise AI Workspace)  

**Target Deployment Profile:** Single-Node / LAN On-Premise Hosting on **NVIDIA DGX Spark** with **Local vLLM Inference**, **10–30 Concurrent Users**, and **Microsoft Entra ID SSO Only** (No External AI / SaaS LLM Servers)  

**Status:** Verified against current codebase & automated security test suite  

---
## Table of Contents

1. [Executive Overview & Local-Only Deployment Scope](#1-executive-overview--local-only-deployment-scope)

2. [System Architecture & On-Premise Runtime Topology](#2-system-architecture--on-premise-runtime-topology)

3. [NVIDIA DGX Spark + vLLM Integration & Capacity Sizing (10–30 Concurrent Users)](#3-nvidia-dgx-spark--vllm-integration--capacity-sizing-1030-concurrent-users)

4. [Local Data Layer, Vector Store & Storage Architecture](#4-local-data-layer-vector-store--storage-architecture)

5. [Complete On-Premise Feature Catalog](#5-complete-on-premise-feature-catalog)

6. [Security Architecture, Microsoft-Only SSO & Network Isolation](#6-security-architecture-microsoft-only-sso--network-isolation)

7. [Institutional Governance, Telemetry & Operational Caveats](#7-institutional-governance-telemetry--operational-caveats)

8. [On-Premise Production `.env` Profile, Firewall Policy & Pre-Go-Live Runbook](#8-on-premise-production-env-profile-firewall-policy--pre-go-live-runbook)

---
## 1. Executive Overview & Local-Only Deployment Scope

AmritaGPT is an institutional generative AI platform designed for full data sovereignty. In this on-premise architecture, **all AI inference, document ingestion, embeddings, vector search, user databases, file storage, and real-time collaboration run exclusively on local hardware (NVIDIA DGX Spark)** inside the campus network. No prompts, academic records, uploaded documents, or embeddings ever leave the local host for any external AI inference API.
### Deployment Boundaries

- **Inference Engine (100% Local):** Served exclusively by a local **vLLM** engine running on the **NVIDIA DGX Spark** GPU over loopback / internal Docker bridge (`http://127.0.0.1:8000/v1` or `http://vllm:8000/v1`) via AmritaGPT's OpenAI-compatible gateway (`routers/openai.py`). No external LLM APIs are configured or permitted.

- **Identity & Optional M365 Productivity (Microsoft Only):** Outbound internet egress is restricted strictly to **Microsoft Identity (`login.microsoftonline.com`)** for **Microsoft Entra ID SSO** (OIDC / OAuth2 / Device Code flow) and, if institutional mail/calendar tools are enabled, **Microsoft Graph (`graph.microsoft.com`)**.

- **Concurrency Target:** Sized specifically for **10–30 concurrent active users** with responsive token streaming, local hybrid RAG retrieval, real-time Socket.IO chat/notes, and sandboxed browser-side Python execution (Pyodide).

---
## 2. System Architecture & On-Premise Runtime Topology

### 2.1 Local NVIDIA DGX Spark Topology

  

```mermaid

flowchart TB

    subgraph CampusClients["Campus LAN / VPN Clients (10-30 Concurrent Users)"]

        Browser["Web UI (SvelteKit / Svelte 5 / TailwindCSS v4 + Pyodide WASM)"]

        NativeApp["Native Client (Loopback PKCE S256 + Rotating Refresh)"]

        WASME2EE["Browser OpenMLS WASM Module (Rust MLS E2EE)"]

    end

  

    subgraph DGXNode["On-Premise Host: NVIDIA DGX Spark"]

        ReverseProxy["Local TLS Reverse Proxy (Nginx / Caddy — Campus HTTPS & WSS)"]

  

        subgraph AppServer["AmritaGPT Backend (Uvicorn ASGI + FastAPI, 2-4 Workers)"]

            Middleware["ASGI Middleware Pipeline\nCORS -> AppHTTPMiddleware -> Compress -> AuditLogging -> Session"]

            APIRouters["REST Routers (/api/v1/*, /openai -> Local vLLM, /oauth/microsoft/*)"]

            SocketIO["Socket.IO (/ws) + Yjs CRDT Notes + Encrypted Relay"]

            LocalAI["Local RAG Pipeline (pypdf, RapidOCR, faster-whisper, SentenceTransformers)"]

            Innovations["Innovation Engines (ST-GVI, FedShield-DP, AcaOpt-Solver)"]

            AgentsTools["14 Institutional Agents + Built-in/Local MCP Tools"]

        end

  

        subgraph vLLMTier["Local GPU Inference Runtime"]

            vLLM["vLLM OpenAI-Compatible Server\n(http://127.0.0.1:8000/v1 — Continuous Batching + PagedAttention)"]

        end

  

        subgraph LocalData["Local Persistence Tier (NVMe SSD)"]

            RelDB[("Local PostgreSQL or SQLite WAL")]

            Redis[("Local Redis (Sessions, Socket PubSub, JTI Revocation, Locks)")]

            VectorDB[("Local Vector Store (PGVector or Chroma)")]

            DiskStore[("Local File Storage (UPLOAD_DIR / DATA_DIR)")]

            AdminJSON[("Institutional Store JSON (DATA_DIR/institutional_admin_store.json)")]

        end

    end

  

    subgraph EgressAllowlist["Strict Outbound Egress Allowlist ONLY (Port 443)"]

        MSLogin["Microsoft Entra ID (login.microsoftonline.com) — SSO & JWKS"]

        MSGraph["Optional: Microsoft Graph (graph.microsoft.com) — Delegated M365"]

    end

  

    Browser & NativeApp --> ReverseProxy

    Browser --- WASME2EE

    ReverseProxy --> Middleware

    Middleware --> APIRouters & SocketIO

    APIRouters --> vLLM

    APIRouters --> LocalAI & Innovations & AgentsTools

    APIRouters --> RelDB & Redis & VectorDB & DiskStore & AdminJSON

    SocketIO --> Redis & RelDB

    APIRouters -. "SSO Only (+ Optional M365)" .-> MSLogin & MSGraph

```

  

### 2.2 Core Software Stack (`package.json`, `pyproject.toml`)

  

| Layer                       | Technology / Library                                                                                                                                                      | Role on NVIDIA DGX Spark Host                                                              |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| **Frontend UI**             | Svelte `^5.53.10`, SvelteKit `^2.5.27`, TailwindCSS v4, Vite                                                                                                              | Local SPA/SSR workspace, institutional portal, Pyodide WASM code runner                    |
| **Client Crypto (E2EE)**    | Rust (`openmls`, `wasm-bindgen`, `crypto/encryption/src/lib.rs`)                                                                                                          | End-to-end encrypted channels (`MLS_128_DHKEMX25519_AES128GCM_SHA256_Ed25519`)             |
| **API Server**              | FastAPI `0.136.3`, Uvicorn `0.54.0`, Starlette, Pydantic `2.13.4`                                                                                                         | High-concurrency async ASGI server handling HTTP + SSE token streaming                     |
| **Local LLM Interface**     | `routers/openai.py` (`OPENAI_API_BASE_URL` -> local `vLLM`)                                                                                                               | Zero-copy streaming pass-through from local vLLM `/v1/chat/completions` & `/v1/models`     |
| **Authentication & Crypto** | `PyJWT[crypto]==2.13.0`, `authlib==1.7.2`, `joserfc==1.7.4`, `cryptography==48.0.1`, `pyotp==2.9.0`, `argon2-cffi==25.1.0`, `bcrypt==5.0.0`, `starsessions[redis]==2.2.1` | Microsoft OIDC/RS256 JWKS verification, Fernet token encryption, session binding, TOTP MFA |
| **Real-Time & CRDT**        | `python-socketio`, `pycrdt`, `redis==8.0.1`                                                                                                                               | `/ws` WebSocket chat streaming (`16 MiB` buffer), Yjs collaborative notes, worker locks    |
| **Local RAG & Media**       | `pypdf`, `python-docx`, `pandas`, `openpyxl`, `beautifulsoup4`, `rapidocr`, `faster-whisper`, `sentence-transformers`, `tiktoken`                                         | Offline local document parsing, OCR, speech-to-text, chunking & local vector embeddings    |
  

### 2.3 ASGI Request Processing Pipeline (`main.py`)

  

```mermaid

flowchart LR

    Req["Campus HTTPS Request"] --> CORS["BrowserCORSMiddleware\n(Exact campus origin whitelist)"]

    CORS --> AppHTTP["AppHTTPMiddleware (Pure ASGI)\n1. Extract bearer/cookie JWT\n2. Inject HTTP Security Headers\n3. Measure X-Process-Time\n4. /watch & ?shared= redirects\n5. Scoped sync DB session cleanup"]

    AppHTTP --> Compress["CompressMiddleware\n(Streaming-safe HTTP compression)"]

    Compress --> Audit["AuditLoggingMiddleware\n(If AUDIT_LOG_LEVEL != NONE;\nredacts secrets/tokens/passwords;\nskips auth & oauth raw bodies)"]

    Audit --> Session["StarSessions / SessionMiddleware\n(Local Redis store or signed HTTP session cookie)"]

    Session --> Router["FastAPI Router Endpoint\n(Auth + RBAC + Local vLLM Proxy)"]

```

  

- **Streaming-Safe Pure ASGI (`utils/asgi_middleware.py`):** Avoids Starlette `BaseHTTPMiddleware` payload buffering so vLLM token deltas (`text/event-stream`) stream instantaneously to 10–30 concurrent browser tabs without memory spikes.

  

### 2.4 Local Backend Router Map (`main.py`)

  

| Route Prefix                                                                                                                       | Module                                                                    | On-Premise Function                                                                                                               |
| ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `/openai/*`                                                                                                                        | `routers/openai.py`                                                       | Proxies `/v1/chat/completions`, `/v1/completions`, and `/v1/models` strictly to local **vLLM** (`OPENAI_API_BASE_URL`)            |
| `/ollama/*`                                                                                                                        | `routers/ollama.py`                                                       | Disabled (`ENABLE_OLLAMA_API=False`) when serving exclusively from vLLM, or bound locally if secondary lightweight models are run |
| `/api/v1/auths/*`, `/api/v1/auths/mfa/*`, `/api/v1/auths/sessions/*`                                                               | `routers/auths.py`, `routers/mfa.py`, `routers/sessions.py`               | Microsoft SSO token exchange / device code flow, break-glass admin MFA, native PKCE sessions                                      |
| `/oauth/{provider}/*`                                                                                                              | `main.py`, `utils/oauth.py`                                               | Microsoft Entra ID authorization code callback, JWKS validation, back-channel logout                                              |
| `/api/v1/chats/*`, `/api/v1/folders/*`, `/api/v1/channels/*`, `/api/v1/notes/*`, `/api/v1/search/*`                                | `routers/*`                                                               | Local persistent chat history, folders, E2EE channels, collaborative Yjs notes, search                                            |
| `/api/v1/retrieval/*`, `/api/v1/knowledge/*`, `/api/v1/files/*` `routers/retrieval.py`, `routers/knowledge.py`, `routers/files.py` | Offline local ingestion, chunking, hybrid BM25 + vector RAG, file uploads |                                                                                                                                   |
| `/api/v1/models/*`, `/api/v1/prompts/*`, `/api/v1/tools/*`, `/api/v1/functions/*`                                                  | `routers/*`                                                               | Custom presets, 14 Institutional Agents, local MCP/OpenAPI tool servers                                                           |
| `/api/v1/calendars/*`, `/api/v1/automations/*`                                                                                     | `routers/calendar.py`, `routers/automations.py`                           | Local team calendars, RRULE scheduled tasks via local vLLM                                                                        |
| `/api/v1/analytics/*`, `/api/v1/evaluations/*`                                                                                     | `routers/analytics.py`, `routers/evaluations.py`                          | Local token/user analytics and human feedback tracking                                                                            |
| `/api/v1/admin/institutional/*`                                                                                                    | `routers/institutional_admin.py`                                          | 15 institutional governance modules & ZIP backup/restore                                                                          |
| `/api/v1/quality-monitoring/*`, `/api/v1/fine-tuning/*`                                                                            | `routers/quality_monitoring.py`, `routers/fine_tuning.py`                 | CQM quality audit + local `openai_jsonl` SFT dataset export (for LoRA/full fine-tuning back into vLLM)                            |
| `/api/v1/innovations/*`                                                                                                            | `routers/innovations.py`                                                  | ST-GVI temporal RAG, FedShield-DP privacy engine, AcaOpt-Solver                                                                   |
  

---

## 3. NVIDIA DGX Spark + vLLM Integration & Capacity Sizing (10–30 Concurrent Users)

### 3.1 How AmritaGPT Connects to Local vLLM

AmritaGPT integrates cleanly with **vLLM** without any cloud proxy:

1. **Explicit Local Endpoint Override (`config.py`):** In the codebase, `OPENAI_API_BASE_URL` defaults to `https://api.openai.com/v1` only if left blank (`config.py:286-287`). Setting `OPENAI_API_BASE_URL=http://127.0.0.1:8000/v1` (or `http://vllm:8000/v1` inside Docker Compose) routes all inference, model discovery (`/v1/models`), and streaming completions exclusively to the local vLLM process.

2. **Preventing Fallback External Calls (`config.py`, `env.py`):**

   - Set `ENABLE_OLLAMA_API=False` (unless also hosting a local Ollama daemon for auxiliary embeddings) and `ENABLE_OPENAI_API=True`.

   - Set `OPENAI_API_KEY=local-vllm-token` matching vLLM's `--api-key` flag so local inter-service requests remain authenticated even on loopback/Docker bridge.

   - Set `AUDIO_REALTIME_OPENAI_API_BASE_URL=http://127.0.0.1:8000/v1` (`config.py:1628`) and `OFFLINE_MODE=True` (`env.py:1210`) so startup skips version checks, RAG embedding auto-updates, reranker downloads, and Whisper hub downloads.

   - Set `OPENAI_RATE_LIMIT_RETRIES=2` and leave `ENABLE_OPENAI_API_PASSTHROUGH=False` so users cannot supply personal external keys or trigger external URLs.

### 3.2 Concurrency & Resource Sizing (10–30 Concurrent Users)


At **10–30 concurrent users**, peak instantaneous load typically involves **5–15 simultaneous SSE streaming generations**, **1–3 background RAG document ingestions/queries**, and **30 WebSocket connections** on `/ws`. Because AmritaGPT's backend is I/O-bound (async `FastAPI` + `aiohttp`/`httpx` streaming) while **vLLM + local embeddings** are compute/memory-bound on the DGX Spark GPU & Unified Memory, sizing balances CPU workers against GPU VRAM/unified memory headroom:


| Component                                             | Recommended Configuration (10–30 Concurrent Users)                                                                        | Rationale & Codebase Parameters                                                                                                                                                                                                                                                                                                                                                                                  |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Uvicorn Backend**                                   | **`UVICORN_WORKERS=2`** (with local Redis) or **`1`** (minimal single-process)                                            | With `2` async workers and `REDIS_URL=redis://127.0.0.1:6379/0`, one worker handles streaming/API bursts while the other absorbs synchronous CPU/OCR/file parsing without WebSocket starvation. Note: `FedShield-DP` maintains an in-process budget ledger per worker (`UVICORN_WORKERS=1` keeps exact process-local $\epsilon$ ledger consistency; see Section 7).                                              |
| **PostgreSQL Pool**                                   | `DATABASE_POOL_SIZE=15`, `DATABASE_POOL_MAX_OVERFLOW=15`, `DATABASE_POOL_TIMEOUT=30`                                      | Up to 30 simultaneous DB checkouts per worker easily cover 30 concurrent chat + RAG + session lookups without connection contention (`internal/db.py`).                                                                                                                                                                                                                                                          |
| **Socket.IO / WebSockets**                            | `WEBSOCKET_MANAGER=redis`, `WEBSOCKET_REDIS_ROOM_CHANNELS=True`, `SOCKETIO_MAX_HTTP_BUFFER_SIZE=16 MiB`                   | Required when `UVICORN_WORKERS > 1` so SSE/chat broadcasts and Yjs note updates synchronize across workers (`socket/main.py`).                                                                                                                                                                                                                                                                                   |
| **vLLM Engine Flags** *(Operational Deployment Spec)* | `--host 127.0.0.1 --port 8000 --api-key <SECRET> --max-num-seqs 32 --gpu-memory-utilization 0.80 --enable-prefix-caching` | `--max-num-seqs 32` allows all 30 concurrent users to stream simultaneously via continuous batching without queueing; `--gpu-memory-utilization 0.80` preserves unified memory/VRAM headroom on the DGX Spark for OS, local `SentenceTransformer` embeddings, `RapidOCR`, and `faster-whisper`; `--enable-prefix-caching` accelerates repeated system prompts (14 Institutional Agents) and shared RAG contexts. |
| **Local Embeddings & Reranker**                       | Pre-cached `SentenceTransformer` models inside `DATA_DIR/cache` with `OFFLINE_MODE=True`                                  | Running embeddings locally in CPU or small reserved GPU allocation avoids external API calls and keeps RAG query latency sub-second for 10–30 users.                                                                                                                                                                                                                                                             |
| **HTTP Streaming Timeouts**                           | Keep default `AIOHTTP_CLIENT_TIMEOUT` generous for long context/reasoning bursts                                          | Prevents premature disconnect during heavy multi-document RAG prompts routed to vLLM.                                                                                                                                                                                                                                                                                                                            |

---
## 4. Local Data Layer, Vector Store & Storage Architecture


For 10–30 concurrent users on a single NVIDIA DGX Spark host, zero external cloud storage or external managed databases are needed:
  
1. **Relational Database (`internal/db.py`):**

   - **Recommended:** Local **PostgreSQL 16 + `pgvector`** container/service on `127.0.0.1:5432` (`DATABASE_URL=postgresql+psycopg://amrita:<pass>@127.0.0.1:5432/amritagpt`). Supports high-concurrency async writes across multiple Uvicorn workers and doubles as the unified vector database (`VECTOR_DB=pgvector`).

   - **Lightweight Alternative (`UVICORN_WORKERS=1` only):** Local SQLite in WAL mode (`DATABASE_ENABLE_SQLITE_WAL=True`, `DATA_DIR/webui.db`), optionally compiled with SQLCipher.

2. **Vector Store (`retrieval/vector/factory.py`):**

   - **Recommended Local Engines:** `VECTOR_DB=pgvector` (consolidated inside PostgreSQL) or `VECTOR_DB=chroma` (persisted locally to `DATA_DIR/vector_db`) or local `qdrant` container. No external vector SaaS is used.

3. **Object & File Storage (`storage/provider.py`):**

   - `STORAGE_PROVIDER=local` persisting uploaded documents, generated datasets, and workspace blobs directly inside `UPLOAD_DIR` / `DATA_DIR` on the DGX Spark NVMe volume.

4. **Local Cache & Coordination (`env.py`):**

   - Local **Redis** (`127.0.0.1:6379`) storing StarSessions OAuth state (`StarSessionsMiddleware`), JWT `jti` / `revoked_at` blacklists, OAuth token refresh locks (`oauth.py`), and Socket.IO room pub-sub (`socket/main.py`).

---

## 5. Complete On-Premise Feature Catalog
### 5.1 Local AI Inference & Air-Gapped RAG

- **Single-Hop Local vLLM Gateway (`routers/openai.py`):** Serves open-weight institutional/domain models hosted in local vLLM over `/openai/*`, supporting model whitelisting, custom system prompts, model presets, and streaming token usage accounting (`log_model_usage`).
- **Offline Multi-Format Document Ingestion (`routers/retrieval.py`):** Extracts text locally from PDFs (`pypdf`), Word (`.docx`), Excel/CSV (`pandas`, `openpyxl`), HTML (`BeautifulSoup`), scanned images (`RapidOCR`), and campus lecture audio/video (`faster-whisper`).
- **Local Hybrid Retrieval & Scoping:** Supports `MarkdownHeaderTextSplitter`, `RecursiveCharacterTextSplitter`, and `TokenTextSplitter`, combining dense local `SentenceTransformer` embeddings with BM25 hybrid search (`query_collection_with_hybrid_search`) and optional local cross-encoder reranking. Per-user/group ACLs (`filter_accessible_collections`) restrict sensitive collections before search.
- **External SaaS Disabled:** Disable external web search (`ENABLE_WEB_SEARCH=False`), external image/video SaaS endpoints, and automatic model hub updates (`OFFLINE_MODE=True`) so no document chunk or query leaves the DGX Spark.

  

### 5.2 Institutional Agent Ecosystem 

AmritaGPT automatically registers active agents from `institutional_admin_store.get_agents()` into the local model selector (`utils/models.py`), all backed by your local vLLM base model

  

### 5.3 Collaborative Workspace, Tools & Campus Productivity

- **Local Tooling & Code Execution (`tools/builtin.py`, `routers/configs.py`):**

  - Client-side **Pyodide (WebAssembly)** executes Python snippets directly inside the user's browser sandbox without allocating server CPU/GPU or risking host shell breakout.

  - Local **MCP / OpenAPI tool servers** (bound to loopback/campus LAN services) and internal Knowledge/Notes/Memory tools run strictly on-premise.

- **Internal Calendars, Channels & Notes (`routers/calendar.py`, `routers/automations.py`):**

  - Shared local team calendars with RFC 5545 recurrences, RSVPs, `AccessGrants` ACLs, and scheduled **RRULE AI Automations** (`__scheduled_tasks__`) powered by local vLLM.

  - Real-time Socket.IO channels with optional browser **OpenMLS WebAssembly E2EE** and collaborative `pycrdt` Yjs notes.

- **Optional Microsoft 365 Productivity Integration (`utils/exchange_calendar.py`, `utils/exchange_directory.py`, `utils/email_composer.py`):**

  - If institutional sysadmins retain Exchange scopes in the Microsoft SSO registration, users gain Graph-backed inbox search, attachment download, calendar sync, campus directory lookup, and human-confirmed academic email drafting. If strict **SSO-only** (`openid profile email` scopes) is desired, simply omit `Mail.*`/`Calendars.*`/`User.ReadBasic.All` scopes and set `USER_PERMISSIONS_FEATURES_EXCHANGE=False` (`config.py`, `utils/tools.py`).

  

### 5.4 Institutional Governance, CQM & Local Fine-Tuning Loop

- **15 Institutional Admin Modules (`routers/institutional_admin.py`):** Institution, Department, User Provisioning, Roles, Groups, Models, Agents, Knowledge Bases, Integrations, Usage Analytics, Cost Analytics, Audit Logs, Security Monitoring, System Config, and SHA-256 Backup/Restore.

- **Continuous Quality Monitoring (CQM — `routers/quality_monitoring.py`):** Evaluates local vLLM responses against Policy Compliance, Document Groundedness, Citation Fidelity, and Request Resolution.

- **Closed-Loop Local Fine-Tuning (`routers/fine_tuning.py`):** Exports positively rated campus interactions (`min_rating`) as PII-scrubbed `openai_jsonl` ZIP bundles directly on the DGX Spark so admins can LoRA-fine-tune open-weight models locally and hot-load the adapted weights straight into **vLLM**.

  

### 5.5 Three Proprietary Innovation Engines (`routers/innovations.py`, `tools/builtin.py`)

  

| Innovation Engine                                                   | Module                                         | On-Premise Capabilities & Security                                                                                                                                                                                                                         |
| ------------------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **ST-GVI** *(Spatio-Temporal Graph Versioning & Indexing)*          | `innovations/temporal_graph_rag.py`            | Bitemporal knowledge graph (`/rag/insert`, `/rag/update`, `/rag/query`) resolving superseded campus circulars via valid-time & transaction-time intervals with <i>O</i>(&Delta;) updates and SHA-256 Merkle root proofs.                                   |
| **FedShield-DP** *(Federated Differential Privacy Split-Inference)* | `innovations/federated_privacy_engine.py`      | Adds HMAC-SHA256 entity blinding (`hmac.compare_digest` verification), CSPRNG Laplace noise (`secrets.SystemRandom()`), quantile bracketing, `secrets.token_bytes(32)` session keys, and per-user $\epsilon$ budget tracking (`max_session_epsilon=10.0`). |
| **AcaOpt-Solver** *(Deterministic Calendar & On-Duty Solver)*       | `innovations/deterministic_calendar_solver.py` | Conflict-free room/faculty/batch scheduler (`/solver/optimize`) with `OnDutyImmunity` bitmask evaluation and signed deterministic Certificates of Conflict-Freeness.                                                                                       |

  

---
## 6. Security Architecture, Microsoft-Only SSO & Network Isolation
### 6.1 Microsoft Entra ID SSO-Only Authentication Architecture

In this deployment, **Microsoft Entra ID is the single external identity authority** (`utils/oauth.py`, `routers/auths.py`):

- **Single SSO Provider Configuration:** Configure `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET`, `MICROSOFT_CLIENT_TENANT_ID`, `ENABLE_OAUTH_SIGNUP=True`, and `OAUTH_ALLOWED_DOMAINS=amrita.edu,students.amrita.edu`. Leave all other OAuth provider variables (`GOOGLE_*`, `GITHUB_*`, `FEISHU_*`, generic `OAUTH_*`) unset.

- **Locking Down Local Password Signups:** Set `ENABLE_SIGNUP=False` (`config.py:1662`) so external/campus users cannot self-register password accounts and must authenticate via Microsoft Entra ID. Keep `ENABLE_LOGIN_FORM=False` (or `True` strictly if maintaining a single break-glass local admin account protected by TOTP MFA in case internet access to `login.microsoftonline.com` drops).

- **Cryptographic Validation & Replay Controls:**

  - Browser Authorization Code flow validates Microsoft OIDC JWKS signatures, enforces `OAUTH_ALLOWED_DOMAINS`, synchronizes roles/groups, and supports OIDC Back-Channel Logout (`/oauth/backchannel-logout`).

  - Microsoft Device Code / Code Exchange endpoints validate live **Microsoft JWKS RS256 signatures, `aud`, and `iss`** (`_verify_microsoft_id_token`), rate-limit auth (`15/180s`) and polling (`60/180s`), and issue **single-use Fernet `login_ticket` tokens** (`_consume_device_login_ticket`).

- **TOTP MFA for Local Admin (`utils/mfa.py`, `routers/mfa.py`):** Break-glass local admin accounts use TOTP secrets encrypted via **HKDF-SHA256 + Fernet**, atomic `last_step` + Compare-And-Swap (`revision`) replay protection, 10 SHA-256 recovery codes, and `Origin`-checked `mfa_challenge` cookies.

- **Session Binding & Native Clients (`utils/auth.py`, `routers/sessions.py`):** Every JWT (`HS256`, signed with `WEBUI_SECRET_KEY`) is validated by `is_valid_token()` against expiration, `session_stamp`, active `AuthSessions`, `mfa_verified`, and Redis `jti`/`revoked_at`. Native clients use `127.0.0.1` loopback redirects + **PKCE `S256`** + rotating refresh tokens.

  

### 6.2 Encryption at Rest & Profile Hygiene

  

| Protected Asset                           | Cryptographic Control                                                                                                                      | Module                                           |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| **Microsoft OAuth / Refresh / ID Tokens** | Fernet AES-128-CBC + HMAC-SHA256 encrypted inside `OAuthSessions` (`provider='microsoft'`); never exposed in `/users/user/settings`        | `models/oauth_sessions.py`, `routers/users.py`   |
| **University Portal Cookies**             | Fernet-encrypted in `OAuthSessions` (`provider='university_portal'`), auto-migrated and stripped via `_strip_sensitive_user_settings()`    | `routers/auths.py`, `routers/users.py`           |
| **Admin Valve / Integration Secrets**     | Fernet encryption when `ENABLE_VALVE_ENCRYPTION=True`                                                                                      | `utils/valves.py`, `env.py`                      |
| **TOTP MFA Secrets & Recovery Codes**     | HKDF-SHA256 + Fernet secrets; SHA-256 single-use recovery codes                                                                            | `utils/mfa.py`                                   |
| **Channel E2EE Payloads**                 | Rust/WASM **OpenMLS** (`MLS_128_DHKEMX25519_AES128GCM_SHA256_Ed25519`); backend acts strictly as ciphertext relay (`socket/encryption.py`) | `crypto/encryption/src/lib.rs`, `socket/main.py` |
| **FedShield-DP Blinding**                 | `secrets.SystemRandom()`, `secrets.token_bytes(32)`, HMAC-SHA256 verified via `hmac.compare_digest`                                        | `innovations/federated_privacy_engine.py`        |

  
### 6.3 Authorization, RBAC & Application Defense

- **RBAC & Feature Toggles (`utils/access_control/`, `config.py`):** `admin`, `user`, and `pending` roles paired with `AccessGrants` across Models, Knowledge Bases, Files, Tools, Prompts, Notes, Calendars, and Folders. For pure **SSO-only** deployments without Exchange mail/calendar tools, set `USER_PERMISSIONS_FEATURES_EXCHANGE=False` and `USER_PERMISSIONS_FEATURES_WEB_SEARCH=False`.

- **Automatic Security Headers (`utils/security_headers.py`):** Every HTTP response emits `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Download-Options: noopen`, and `X-Permitted-Cross-Domain-Policies: none` (plus optional HSTS/CSP).

- **SSRF & Graph Injection Hardening:** Blocks loopback, RFC 1918, and metadata IPs during outbound avatar/URL fetches (`validate_image_url()`, `retrieval/web/utils.py`), and sanitizes Graph segments/OData literals (`_safe_graph_segment()`, `_sanitize_odata_literal()`, `_sanitize_graph_search_query()`).

- **Audit Redaction (`utils/audit.py`):** `AuditLoggingMiddleware` captures structured HTTP & token-usage logs locally via Loguru while masking secrets (`redact_secrets()`) and excluding `/api/v1/auths` and `/oauth/` raw request bodies.

- **Security Suite Verification:** Automated suite `test/test_security_fixes.py` + `test/test_innovations.py` passes (**9/9 checks** covering token stripping, RBAC `features.exchange`, Microsoft RS256 JWKS + ticket replay defense, Graph sanitization, HTTP security headers, and FedShield-DP HMAC/CSPRNG checks).

  

---
## 7. Institutional Governance, Telemetry & Operational Caveats

  

System Administrators operating AmritaGPT locally should note three verified runtime behaviors:

1. **Local Admin Store vs. Live Audit Telemetry (`models/institutional_admin.py` vs. `utils/audit.py`):**

   - `/api/v1/admin/institutional/*` stores governance metadata and `/security` records in `DATA_DIR/institutional_admin_store.json` (which contains seeded initial security records rather than live host SIEM events). Always enable `AUDIT_LOG_LEVEL=METADATA` (or `REQUEST`) and ship structured stdout logs to your local campus syslog/SIEM.

2. **In-Memory `FedShield-DP` Ledger Across Workers (`innovations/federated_privacy_engine.py`):**

   - `_GLOBAL_FED_PRIVACY.user_ledgers` is stored in Python process memory. If strict per-user cumulative privacy budget ($\epsilon$) accounting across all requests is required for 10–30 users, either run `UVICORN_WORKERS=1` (feasible for 10–30 concurrent async connections) or route `/api/v1/innovations/privacy/*` consistently.

3. **Hardening Out-of-Box Defaults (`env.py`, `config.py`):**

   - Because AmritaGPT ships with developer-friendly defaults (`OPENAI_API_BASE_URL` blank -> `https://api.openai.com/v1`, `OFFLINE_MODE=False`, `CORS_ALLOW_ORIGIN='*'`, `WEBUI_AUTH_COOKIE_SECURE='False'`, `AUDIT_LOG_LEVEL='NONE'`, `ENABLE_VALVE_ENCRYPTION='False'`), administrators **must** apply the Section 8 profile before campus launch.

---
## 8. On-Premise Production `.env` Profile, Firewall Policy & Pre-Go-Live Runbook

  

### 8.1 DGX Spark Local-Only `.env` Configuration (vLLM + Microsoft SSO Only)

  

| Category                  | Environment Variable                                                                                     | Recommended Value (DGX Spark, 10–30 Users)                                | Purpose                                                                                |
| ------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| **Offline & Telemetry**   | `OFFLINE_MODE`                                                                                           | `True`                                                                    | Disables version update checks and remote HuggingFace RAG/Whisper model auto-downloads |
| **Version Check**         | `ENABLE_VERSION_UPDATE_CHECK`                                                                            | `False`                                                                   | Prevents outbound update checks                                                        |
| **Local vLLM Gateway**    | `ENABLE_OPENAI_API`, `OPENAI_API_BASE_URL`, `OPENAI_API_KEY`                                             | `True`, `http://127.0.0.1:8000/v1`, `<local-vllm-secret>`                 | Routes inference strictly to local vLLM; overrides external API default                |
| **Audio Override**        | `AUDIO_REALTIME_OPENAI_API_BASE_URL`                                                                     | `http://127.0.0.1:8000/v1`                                                | Prevents fallback to external audio endpoints                                          |
| **Ollama Toggle**         | `ENABLE_OLLAMA_API`                                                                                      | `False`                                                                   | Disables unused Ollama probing when serving exclusively via vLLM                       |
| **Disable Web Search**    | `ENABLE_WEB_SEARCH`                                                                                      | `False`                                                                   | Ensures RAG stays 100% on-premise with zero external search queries                    |
| **Microsoft SSO Only**    | `WEBUI_AUTH`, `ENABLE_SIGNUP`, `ENABLE_OAUTH_SIGNUP`                                                     | `True`, `False`, `True`                                                   | Disables public signup; provisions verified users exclusively via Microsoft SSO        |
| **Break-Glass Login**     | `ENABLE_LOGIN_FORM`                                                                                      | `False` *(or `True` for MFA-protected emergency admin only)*              | Restricts standard logins strictly to Microsoft Entra ID button                        |
| **Entra ID Credentials**  | `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET`, `MICROSOFT_CLIENT_TENANT_ID`, `OAUTH_ALLOWED_DOMAINS`  | `<app-id>`, `<secret>`, `<tenant-id>`, `amrita.edu,students.amrita.edu`   | Restricts SSO to institutional Microsoft tenant & verified domains                     |
| **Exchange Feature Gate** | `USER_PERMISSIONS_FEATURES_EXCHANGE`                                                                     | `False` *(SSO-only)* or `True` *(if Graph M365 enabled)*                  | Toggles Exchange Mail/Calendar/Directory tools per deployment policy                   |
| **Secrets & Cookies**     | `WEBUI_SECRET_KEY`, `WEBUI_AUTH_COOKIE_SECURE`, `WEBUI_SESSION_COOKIE_SECURE`, `ENABLE_VALVE_ENCRYPTION` | `<64-char hex>`, `True`, `True`, `True`                                   | Protects JWTs, HTTPS-only cookies, `OAuthSessions`, MFA secrets, and valves            |
| **CORS**                  | `CORS_ALLOW_ORIGIN`                                                                                      | `https://amritagpt.campus.edu`                                            | Exact HTTPS campus URL only                                                            |
| **Local DB & Pool**       | `DATABASE_URL`, `DATABASE_POOL_SIZE`, `DATABASE_POOL_MAX_OVERFLOW`                                       | `postgresql+psycopg://amrita:<pass>@127.0.0.1:5432/amritagpt`, `15`, `15` | Local NVMe PostgreSQL tuned for 10–30 concurrent users                                 |
| **Local Vector & Disk**   | `VECTOR_DB`, `STORAGE_PROVIDER`                                                                          | `pgvector` *(or `chroma`)*, `local`                                       | 100% local vector storage and file storage in `DATA_DIR` / `UPLOAD_DIR`                |
| **Concurrency & Redis**   | `UVICORN_WORKERS`, `REDIS_URL`, `WEBSOCKET_MANAGER`                                                      | `2` *(or `1`)*, `redis://127.0.0.1:6379/0`, `redis`                       | Coordinated multi-worker sockets, locks & JTI revocation (`127.0.0.1`)                 |
| **Audit & Sandboxing**    | `AUDIT_LOG_LEVEL`, `CODE_EXECUTION_ENGINE`, `CODE_INTERPRETER_ENGINE`                                    | `METADATA`, `pyodide`, `pyodide`                                          | Local request metadata auditing + zero-server-risk browser Python sandbox              |

  

### 8.2 Host Egress & Network Firewall Matrix (DGX Spark)

  

| Direction               | Port / Protocol                                | Source / Destination                                                                                                                                                       | Action & Justification                                                                                                                  |
| ----------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **Inbound**             | `443/tcp` (HTTPS / WSS)                        | Campus LAN / Campus VPN &rarr; DGX Reverse Proxy                                                                                                                           | **ALLOW** — User access to SvelteKit UI, REST APIs, and Socket.IO `/ws`                                                                 |
| **Loopback / Internal** | `8080/tcp`, `8000/tcp`, `5432/tcp`, `6379/tcp` | `127.0.0.1` / Docker Internal Bridge Only                                                                                                                                  | **ALLOW INTERNAL / DENY LAN** — Uvicorn (`8080`), **vLLM (`8000`)**, PostgreSQL (`5432`), Redis (`6379`) must never bind to public NICs |
| **Outbound Egress**     | `443/tcp`                                      | DGX Host &rarr; `login.microsoftonline.com` *(and Microsoft Graph `graph.microsoft.com` if M365 tools enabled; plus Microsoft Entra JWKS CDN `login.microsoftonline.com`)* | **ALLOWLIST ONLY** — Required solely for Microsoft Entra ID OAuth2 / OIDC SSO token exchange and JWKS signature verification            |
| **Outbound Egress**     | `*` (All Other Public IPs)                     | DGX Host &rarr; Public Internet (`0.0.0.0/0`)                                                                                                                              | **DENY / DROP** — Guarantees zero accidental model downloads, telemetry beacons, or external AI API calls                               |
