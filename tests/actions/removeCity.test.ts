import { describe, expect, test } from "bun:test";
import { spyOn } from "bun:test";
import { join } from "node:path";
import { removeCity } from "../../src/actions/removeCity.ts";
import { readData } from "../../src/storage/dataFile.ts";
import { captureConsole } from "../helpers/console.ts";
import { dataWith, ottawa, valencia } from "../helpers/fixtures.ts";
import { withTempDir } from "../helpers/tempDir.ts";

describe("removeCity", () => {
  test("avisa si no hay ciudades guardadas", async () => {
    await withTempDir("weather-actions", async (dir) => {
      const file = join(dir, "data.json");
      const capture = captureConsole();
      await removeCity(dataWith([]), file);
      expect(capture.errors).toContain("No hay ciudades guardadas.");
      capture.restore();
    });
  });

  test("elimina la ciudad elegida y guarda el cambio", async () => {
    await withTempDir("weather-actions", async (dir) => {
      const file = join(dir, "data.json");
      const initial = dataWith([ottawa, valencia], valencia.id);
      const prompt = spyOn(globalThis, "prompt").mockReturnValueOnce("1").mockReturnValue(null);
      const capture = captureConsole();
      await removeCity(initial, file);
      expect(initial.cities).toEqual([valencia]);
      expect(capture.lines).toContain("Ciudad eliminada: Ottawa, Ontario, Canadá.");
      expect(await readData(file)).toEqual(initial);
      prompt.mockRestore();
      capture.restore();
    });
  });

  test("avisa cuando la eliminada era la ciudad por defecto", async () => {
    await withTempDir("weather-actions", async (dir) => {
      const file = join(dir, "data.json");
      const initial = dataWith([ottawa, valencia], ottawa.id);
      const prompt = spyOn(globalThis, "prompt").mockReturnValueOnce("1").mockReturnValue(null);
      const capture = captureConsole();
      await removeCity(initial, file);
      expect(initial.defaultCityId).toBeNull();
      expect(capture.lines).toContain(
        "Ciudad eliminada: Ottawa, Ontario, Canadá (ya no hay ciudad por defecto).",
      );
      prompt.mockRestore();
      capture.restore();
    });
  });

  test("no cambia nada si se cancela", async () => {
    await withTempDir("weather-actions", async (dir) => {
      const file = join(dir, "data.json");
      const initial = dataWith([ottawa], ottawa.id);
      const prompt = spyOn(globalThis, "prompt").mockReturnValue(null);
      await removeCity(initial, file);
      expect(initial.cities).toEqual([ottawa]);
      expect(initial.defaultCityId).toBe(ottawa.id);
      prompt.mockRestore();
    });
  });
});
