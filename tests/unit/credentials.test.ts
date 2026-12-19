import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

let directory: string | undefined;

afterEach(async () => {
  vi.resetModules();
  delete process.env.DATA_DIR;
  delete process.env.CREDENTIAL_ENCRYPTION_KEY;
  if (directory) await rm(directory, { recursive: true, force: true });
  directory = undefined;
});

describe("encrypted API credentials", () => {
  it("round-trips a key without writing plaintext and deletes it", async () => {
    directory = await mkdtemp(path.join(tmpdir(), "digitwin-credentials-"));
    process.env.DATA_DIR = directory;
    vi.resetModules();
    const credentials = await import("@/lib/server/credentials");

    await credentials.saveCredential("groq", "gsk_test_secret_that_must_not_be_plaintext");
    const stored = await readFile(path.join(directory, "credentials.json"), "utf8");
    expect(stored).not.toContain("gsk_test_secret_that_must_not_be_plaintext");
    expect(await credentials.getCredential("groq")).toBe("gsk_test_secret_that_must_not_be_plaintext");
    expect(await credentials.hasCredential("groq")).toBe(true);

    await credentials.deleteCredential("groq");
    expect(await credentials.getCredential("groq")).toBeNull();
    expect(await credentials.hasCredential("groq")).toBe(false);
  });
});
