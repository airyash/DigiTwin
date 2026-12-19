# DigiTwin

DigiTwin is a local-first, open-source personal digital twin: a private workspace for memories, goals, preferences, and reflective AI conversations grounded in inspectable evidence.

The project is being built incrementally. This repository contains a functional single-user slice, not the complete product vision.

## What works now

- Guided, skippable onboarding covering goals, values, constraints, and decision preferences.
- Explicit profile creation with confirmed provenance—no personality scoring or hidden inference.
- Server-side local workspace persistence for onboarding, notes, memories, AI preferences, and conversations.
- Memory creation, category filtering, keyword search, and deletion.
- Reflective chat through local Ollama, OpenRouter, or Groq, with an explicit “set up later” option.
- Practical `gpt-oss:20b` local default and `openai/gpt-oss-120b` hosted default, with editable model IDs.
- Lexical personal-memory retrieval with supporting evidence attached to AI responses.
- Encrypted server-side BYOK storage, connection testing, key replacement/deletion, and no silent provider fallback.
- Complete JSON export and permanent workspace/credential erasure.
- Responsive editorial interface and basic installable PWA support.
- PostgreSQL/pgvector target schema and Docker Compose services for the next infrastructure phase.

## Deliberately not implemented yet

- Authentication, multi-user isolation, and PostgreSQL runtime persistence. The current app uses `.data/workspace.json` and is **single-user only**.
- Embeddings and pgvector retrieval. The current retrieval layer is lexical.
- Automatic installation of Ollama itself. The setup helper starts Ollama and pulls the selected model after Ollama is installed.
- PDF/document ingestion, background jobs, automatic memory extraction, Decision Lab, Future Self, Knowledge Graph, Evolution, and Twin Council.
- Streaming model responses and model-based reranking.

Navigation only exposes workflows that exist. There are no simulated AI responses.

## Run locally

Requirements: Node.js 20.9 or newer and npm.

```bash
git clone https://github.com/airyash/DigiTwin.git
cd DigiTwin
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The application stores its workspace in `.data/workspace.json`. Set `DATA_DIR` to use another location. Do not expose this single-user development version directly to the public internet.

## AI setup

Open **Settings → AI connection** to choose local Ollama, OpenRouter, Groq, or set up later. DigiTwin never silently falls back from one provider to another.

### Local AI

Install [Ollama](https://ollama.com/download), then run the guided helper from the project directory:

```bash
npm run setup:ai
```

The helper checks Ollama, starts its server when necessary, and pulls `gpt-oss:20b`. For a high-memory workstation:

```bash
npm run setup:ai -- gpt-oss:120b
```

The 20B model is the practical default. The 120B option needs substantially more memory and is not a normal laptop recommendation. Check current model documentation and hardware requirements before choosing it.

### OpenRouter or Groq

Enter an API key and model ID in Settings. The default hosted model is `openai/gpt-oss-120b`. Testing the connection sends a tiny inference request that may incur provider charges.

Keys go directly to the backend and are encrypted with AES-256-GCM in `.data/credentials.json`. They are never returned to the browser, written into workspace exports, or intentionally logged. Local development generates `.data/.credential-key` with owner-only permissions. For a portable deployment, set `CREDENTIAL_ENCRYPTION_KEY` to 32 random bytes encoded as base64 and protect that secret with your deployment platform.

Without AI, onboarding, notes, search, profile, export, and deletion continue to work.

## Docker Compose

```bash
docker compose up --build
# In another terminal, once the containers are running:
docker compose exec ollama ollama pull gpt-oss:20b
```

Compose starts the app, Ollama, and PostgreSQL with pgvector. The app currently persists to its local workspace volume; PostgreSQL is provisioned for the upcoming migration and is not yet used by runtime queries.

## Tests

```bash
npm run lint
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

The browser tests start an isolated server with temporary data and exercise onboarding, memory creation, search, profile rendering, AI preferences, and offline behavior.

## Architecture

```text
Next.js UI
   ├── Local workspace APIs ── .data/workspace.json (current slice)
   ├── Encrypted credentials ─ .data/credentials.json + private local key
   ├── Retrieval layer ─────── lexical ranking (current slice)
   ├── AI provider adapter ─── Ollama / OpenRouter / Groq
   └── PostgreSQL schema ───── pgvector-ready target infrastructure
```

Important modules:

- `src/lib/onboarding.ts` — questions and category mapping.
- `src/lib/server/store.ts` — atomic local workspace persistence.
- `src/lib/server/credentials.ts` — encrypted BYOK storage and deletion.
- `src/lib/server/ai.ts` — provider defaults, health, connection testing, and chat routing.
- `src/lib/server/ollama.ts` — local model health and chat integration.
- `src/lib/server/retrieval.ts` — deterministic memory retrieval.
- `src/db/schema.ts` — target relational and vector schema.
- `src/components` — application workflows and interface.

## Privacy and trust

DigiTwin distinguishes explicit user-authored memories from future AI-generated hypotheses. Onboarding answers are stored as confirmed user statements, not inferred traits. Chat is instructed to use only retrieved evidence for personal claims and to acknowledge insufficient context.

The current local slice has no authentication and workspace content is not encrypted at rest. Only API credentials receive the encryption treatment described above. This build must not be used as a multi-tenant public service; authentication, user isolation, protected storage, and deployment hardening are required first.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Bug reports, design feedback, tests, and focused pull requests are welcome.

## License

MIT. See [LICENSE](LICENSE).
