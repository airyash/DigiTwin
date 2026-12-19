import { spawn, spawnSync } from "node:child_process";

const model = process.argv[2] || process.env.OLLAMA_MODEL || "gpt-oss:20b";
const baseUrl = (process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434").replace(/\/$/, "");
const installed = spawnSync("ollama", ["--version"], { stdio: "inherit", shell: process.platform === "win32" });

if (installed.error?.code === "ENOENT") {
  console.error("\nOllama is not installed. Install it from https://ollama.com/download, then run this helper again.");
  console.error("DigiTwin does not silently download or install system software.");
  process.exit(1);
}
if (installed.status !== 0) process.exit(installed.status || 1);

async function reachable() {
  try {
    return (await fetch(`${baseUrl}/api/tags`, { signal: AbortSignal.timeout(1500) })).ok;
  } catch {
    return false;
  }
}

if (!await reachable()) {
  console.log("Starting Ollama…");
  const server = spawn("ollama", ["serve"], { detached: true, stdio: "ignore", shell: process.platform === "win32" });
  server.unref();
  let ready = false;
  for (let attempt = 0; attempt < 15; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    if (await reachable()) { ready = true; break; }
  }
  if (!ready) {
    console.error("Ollama did not become ready. Run `ollama serve` in another terminal and try again.");
    process.exit(1);
  }
}

console.log(`\nPulling ${model}. This is a large download and may take a while…`);
const pull = spawnSync("ollama", ["pull", model], { stdio: "inherit", shell: process.platform === "win32" });
if (pull.status !== 0) process.exit(pull.status || 1);
console.log(`\nLocal AI is ready. DigiTwin is configured for ${model}.`);
console.log("For high-memory workstations, run: npm run setup:ai -- gpt-oss:120b");
