import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  mkdir: vi.fn(),
  readFile: vi.fn(),
  writeFile: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("node:fs/promises", () => ({ ...mocks, default: mocks }));

import { withDevGridCache } from "@/modules/rain/services/dev-grid-cache";

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("NODE_ENV", "development");
  mocks.readFile.mockRejectedValue(new Error("ENOENT"));
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("withDevGridCache", () => {
  it("reutiliza una entrada de desarrollo que aún es válida", async () => {
    const cachedValue = { points: [1, 2, 3] };
    mocks.readFile.mockResolvedValue(
      JSON.stringify({ createdAt: Date.now(), value: cachedValue }),
    );
    const load = vi.fn().mockResolvedValue({ points: [4] });

    await expect(withDevGridCache("rain:bounds", load)).resolves.toEqual(
      cachedValue,
    );
    expect(load).not.toHaveBeenCalled();
    expect(mocks.writeFile).not.toHaveBeenCalled();
  });

  it("renueva y guarda una entrada vencida", async () => {
    mocks.readFile.mockResolvedValue(
      JSON.stringify({
        createdAt: Date.now() - 30 * 60 * 1000,
        value: "anterior",
      }),
    );
    const load = vi.fn().mockResolvedValue("actual");

    await expect(withDevGridCache("cloud:bounds", load)).resolves.toBe(
      "actual",
    );
    expect(mocks.mkdir).toHaveBeenCalledWith(
      expect.stringContaining(".next/cache/rain-dev"),
      { recursive: true },
    );
    expect(mocks.writeFile).toHaveBeenCalledOnce();
    expect(mocks.writeFile.mock.calls[0]?.[1]).toContain('"value":"actual"');
  });

  it("no guarda errores del cargador", async () => {
    const error = new Error("Open-Meteo no disponible");
    const load = vi.fn().mockRejectedValue(error);

    await expect(withDevGridCache("rain:bounds", load)).rejects.toBe(error);
    expect(mocks.writeFile).not.toHaveBeenCalled();
  });

  it("en producción llama directamente al cargador", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const load = vi.fn().mockResolvedValue("directo");

    await expect(withDevGridCache("rain:bounds", load)).resolves.toBe(
      "directo",
    );
    expect(mocks.readFile).not.toHaveBeenCalled();
    expect(mocks.writeFile).not.toHaveBeenCalled();
  });
});
