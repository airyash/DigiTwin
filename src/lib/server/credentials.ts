import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { chmod, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { AIProvider } from "@/lib/types";

const dataDirectory = process.env.DATA_DIR || path.join(process.cwd(), ".data");
const credentialsPath = path.join(dataDirectory, "credentials.json");
const keyPath = path.join(dataDirectory, ".credential-key");
let mutationQueue: Promise<unknown> = Promise.resolve();

type CloudProvider = Extract<AIProvider, "openrouter" | "groq">;
type StoredCredentials = Partial<Record<CloudProvider, string>>;

async function encryptionKey() {
  const configured = process.env.CREDENTIAL_ENCRYPTION_KEY;
  if (configured) {
    const key = Buffer.from(configured, "base64");
    if (key.length !== 32) throw new Error("CREDENTIAL_ENCRYPTION_KEY must be 32 bytes encoded as base64.");
    return key;
  }
  await mkdir(dataDirectory, { recursive: true });
  try {
    const key = await readFile(keyPath);
    if (key.length !== 32) throw new Error("The local credential key is invalid.");
    return key;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    const key = randomBytes(32);
    await writeFile(keyPath, key, { mode: 0o600, flag: "wx" });
    return key;
  }
}

async function readCredentials(): Promise<StoredCredentials> {
  try {
    return JSON.parse(await readFile(credentialsPath, "utf8")) as StoredCredentials;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw error;
  }
}

export async function hasCredential(provider: CloudProvider) {
  return Boolean((await readCredentials())[provider]);
}

export async function saveCredential(provider: CloudProvider, secret: string) {
  const operation = mutationQueue.then(async () => {
    const key = await encryptionKey();
    const iv = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", key, iv);
    const encrypted = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
    const credentials = await readCredentials();
    credentials[provider] = [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString("base64url")).join(".");
    await mkdir(dataDirectory, { recursive: true });
    const temporaryPath = `${credentialsPath}.tmp`;
    await writeFile(temporaryPath, JSON.stringify(credentials), { mode: 0o600 });
    await rename(temporaryPath, credentialsPath);
    await chmod(credentialsPath, 0o600);
  });
  mutationQueue = operation.catch(() => undefined);
  return operation;
}

export async function getCredential(provider: CloudProvider) {
  const stored = (await readCredentials())[provider];
  if (!stored) return null;
  const [iv, tag, payload] = stored.split(".").map((part) => Buffer.from(part, "base64url"));
  const decipher = createDecipheriv("aes-256-gcm", await encryptionKey(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(payload), decipher.final()]).toString("utf8");
}

export async function deleteCredential(provider: CloudProvider) {
  const operation = mutationQueue.then(async () => {
    const credentials = await readCredentials();
    delete credentials[provider];
    await mkdir(dataDirectory, { recursive: true });
    const temporaryPath = `${credentialsPath}.tmp`;
    await writeFile(temporaryPath, JSON.stringify(credentials), { mode: 0o600 });
    await rename(temporaryPath, credentialsPath);
  });
  mutationQueue = operation.catch(() => undefined);
  return operation;
}

export async function deleteAllCredentials() {
  const operation = mutationQueue.then(async () => {
    await mkdir(dataDirectory, { recursive: true });
    const temporaryPath = `${credentialsPath}.tmp`;
    await writeFile(temporaryPath, "{}", { mode: 0o600 });
    await rename(temporaryPath, credentialsPath);
  });
  mutationQueue = operation.catch(() => undefined);
  return operation;
}
