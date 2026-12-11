import "server-only";

import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const DEV_GRID_CACHE_DURATION_MS = 30 * 60 * 1000;
const DEV_GRID_CACHE_DIRECTORY = join(
  process.cwd(),
  ".next",
  "cache",
  "rain-dev",
);

interface DevGridCacheEntry<T> {
  createdAt: number;
  value: T;
}

function getCacheFilePath(key: string): string {
  const keyHash = createHash("sha256").update(key).digest("hex");
  return join(DEV_GRID_CACHE_DIRECTORY, `${keyHash}.json`);
}

async function readFreshEntry<T>(filePath: string): Promise<T | undefined> {
  try {
    const entry = JSON.parse(
      await readFile(filePath, "utf8"),
    ) as DevGridCacheEntry<T>;
    const isFresh =
      typeof entry.createdAt === "number" &&
      Date.now() - entry.createdAt < DEV_GRID_CACHE_DURATION_MS;
    return isFresh ? entry.value : undefined;
  } catch {
    return undefined;
  }
}

async function writeEntry<T>(filePath: string, value: T): Promise<void> {
  try {
    await mkdir(DEV_GRID_CACHE_DIRECTORY, { recursive: true });
    await writeFile(
      filePath,
      JSON.stringify({ createdAt: Date.now(), value }),
      "utf8",
    );
  } catch {
    // La caché de desarrollo no debe convertir una carga válida en un error.
  }
}

export async function withDevGridCache<T>(
  key: string,
  load: () => Promise<T>,
): Promise<T> {
  if (process.env.NODE_ENV !== "development") return load();

  const filePath = getCacheFilePath(key);
  const cachedValue = await readFreshEntry<T>(filePath);
  if (cachedValue !== undefined) return cachedValue;

  const value = await load();
  await writeEntry(filePath, value);
  return value;
}
