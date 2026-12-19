import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { emptyWorkspace, type Workspace } from "@/lib/types";

const dataDirectory = process.env.DATA_DIR || path.join(process.cwd(), ".data");
const workspacePath = path.join(dataDirectory, "workspace.json");
let mutationQueue: Promise<unknown> = Promise.resolve();

export async function getWorkspace(): Promise<Workspace> {
  try {
    const raw = await readFile(workspacePath, "utf8");
    const stored = JSON.parse(raw) as Partial<Workspace>;
    return {
      ...emptyWorkspace,
      ...stored,
      ai: { ...emptyWorkspace.ai, ...stored.ai },
    } as Workspace;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return emptyWorkspace;
    throw error;
  }
}

async function persist(workspace: Workspace) {
  await mkdir(dataDirectory, { recursive: true });
  const temporaryPath = `${workspacePath}.tmp`;
  await writeFile(temporaryPath, JSON.stringify(workspace, null, 2), "utf8");
  await rename(temporaryPath, workspacePath);
}

export async function updateWorkspace(
  mutate: (workspace: Workspace) => Workspace | Promise<Workspace>,
): Promise<Workspace> {
  const operation = mutationQueue.then(async () => {
    const current = await getWorkspace();
    const next = await mutate(structuredClone(current));
    next.updatedAt = new Date().toISOString();
    await persist(next);
    return next;
  });
  mutationQueue = operation.catch(() => undefined);
  return operation;
}

export async function resetWorkspace() {
  return updateWorkspace(() => ({ ...emptyWorkspace, updatedAt: new Date().toISOString() }));
}
