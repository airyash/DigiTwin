# DigiTwin

DigiTwin is a local-first, open-source personal digital twin: a private workspace for memories, goals, preferences, and reflective AI conversations grounded in inspectable evidence.

The project is being built incrementally. This repository currently contains the **first functional local slice**, not the complete product vision.

## What works now

- Guided, skippable onboarding covering goals, values, constraints, and decision preferences.
- Explicit profile creation with confirmed provenance—no personality scoring or hidden inference.
- Server-side local workspace persistence for onboarding, notes, memories, and conversations.
- Memory creation, category filtering, keyword search, and deletion.
- Reflective chat through a user-provided Ollama runtime.
- Lexical personal-memory retrieval with supporting evidence attached to AI responses.
- Honest offline behavior when Ollama or the configured model is unavailable.
- Complete JSON export and permanent local workspace erasure.
- Responsive application UI and basic installable PWA support.
- PostgreSQL/pgvector target schema and Docker Compose services for the next infrastructure phase.

## Deliberately not implemented yet

- Authentication, multi-user isolation, and PostgreSQL runtime persistence. The current app uses `.data/workspace.json` and is **single-user only**.
- Embeddings and pgvector retrieval. The current retrieval layer is lexical.
- PDF/document ingestion, background jobs, personality inference, Decision Lab, Future Self, Knowledge Graph, Evolution, and Twin Council.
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

## Enable local AI

Install [Ollama](https://ollama.com), then run:

```bash
ollama serve
ollama pull qwen3:4b
```

The default model is `qwen3:4b`. Change it with `OLLAMA_MODEL` in `.env.local`. If Ollama is not running, onboarding, notes, search, profile, export, and deletion still work; chat reports that local AI is unavailable.

You can use another Ollama-compatible model, but check its license and hardware requirements before distributing or relying on it.

## Docker Compose

```bash
docker compose up --build
# In another terminal, once the containers are running:
docker compose exec ollama ollama pull qwen3:4b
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

The browser tests start an isolated server with temporary data and exercise onboarding, memory creation, search, profile rendering, offline AI, and mobile navigation.

## Architecture

```text
Next.js UI
   ├── Local workspace APIs ── .data/workspace.json (current slice)
   ├── Retrieval layer ─────── lexical ranking (current slice)
   ├── Ollama provider ─────── optional local inference
   └── PostgreSQL schema ───── pgvector-ready target infrastructure
```

Important modules:

- `src/lib/onboarding.ts` — questions and category mapping.
- `src/lib/server/store.ts` — atomic local workspace persistence.
- `src/lib/server/retrieval.ts` — deterministic memory retrieval.
- `src/lib/server/ollama.ts` — local model health and chat integration.
- `src/db/schema.ts` — target relational and vector schema.
- `src/components` — application workflows and interface.
- `src/app/api` — workspace, onboarding, memory, chat, health, and export APIs.

## Privacy and trust

DigiTwin distinguishes explicit user-authored memories from future AI-generated hypotheses. Onboarding answers are stored as confirmed user statements, not inferred traits. Chat is instructed to use only retrieved evidence for personal claims and to acknowledge insufficient context.

The current local slice has no authentication or encryption layer and must not be used as a multi-tenant service. Those controls are required before public deployment.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Bug reports, design feedback, tests, and focused pull requests are welcome.

## License

MIT. See [LICENSE](LICENSE).
