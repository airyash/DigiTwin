# Contributing to DigiTwin

Thanks for helping build a trustworthy personal digital twin.

## Principles

1. Never present AI-generated assumptions as confirmed personal facts.
2. Keep personal responses inspectable and connected to source evidence.
3. Preserve a fully local, no-paid-service development path.
4. Do not add fake AI responses or nonfunctional navigation.
5. Treat user content as untrusted input, including content uploaded for retrieval.
6. Make deletion and export more capable with every storage feature added.

## Development

Install dependencies with `npm install`, copy `.env.example` to `.env.local`, and run `npm run dev`. Ollama is optional unless you are working on chat.

Before opening a pull request, run:

```bash
npm run lint
npm test
npm run build
```

Run `npm run test:e2e` for changes affecting user workflows. Add focused tests for retrieval, provenance, validation, and deletion behavior.

## Scope

Keep pull requests focused. Describe what works, what remains pending, and any new environment variables or external services. New mandatory paid dependencies are unlikely to be accepted; optional provider adapters are welcome when the local path remains intact.
