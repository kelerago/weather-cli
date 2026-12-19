import { describe, expect, test } from "bun:test";
import { spyOn } from "bun:test";
import { join } from "node:path";
import { changeUnit } from "../../src/actions/changeUnit.ts";
import { readData } from "../../src/storage/dataFile.ts";
import { captureConsole } from "../helpers/console.ts";
import { dataWith, ottawa } from "../helpers/fixtures.ts";
import { withTempDir } from "../helpers/tempDir.ts";

describe("changeUnit", () => {
  test("cambia a fahrenheit y guarda", async () => {
    await withTempDir("weather-actions", async (dir) => {
      const file = join(dir, "data.json");
      const initial = dataWith([ottawa], ottawa.id, "celsius");
      const prompt = spyOn(globalThis, "prompt").mockReturnValueOnce("F").mockReturnValue(null);
      const capture = captureConsole();
      await changeUnit(initial, file);
      expect(initial.unit).toBe("fahrenheit");
      expect(capture.lines).toContain("Unidad de temperatura: °F.");
      expect(await readData(file)).toEqual(initial);
      prompt.mockRestore();
      capture.restore();
    });
  });

  test("cambia a celsius aceptando el símbolo", async () => {
    await withTempDir("weather-actions", async (dir) => {
      const file = join(dir, "data.json");
      const initial = dataWith([], null, "fahrenheit");
      const prompt = spyOn(globalThis, "prompt").mockReturnValueOnce("°C").mockReturnValue(null);
      await changeUnit(initial, file);
      expect(initial.unit).toBe("celsius");
      prompt.mockRestore();
    });
  });

  test("lanza un error con una unidad inválida", async () => {
    await withTempDir("weather-actions", async (dir) => {
      const file = join(dir, "data.json");
      const initial = dataWith([], null, "celsius");
      const prompt = spyOn(globalThis, "prompt").mockReturnValueOnce("x").mockReturnValue(null);
      await expect(changeUnit(initial, file)).rejects.toThrow("Opción inválida.");
      expect(initial.unit).toBe("celsius");
      prompt.mockRestore();
    });
  });

  test("no cambia nada al final de la entrada", async () => {
    await withTempDir("weather-actions", async (dir) => {
      const file = join(dir, "data.json");
      const initial = dataWith([], null, "celsius");
      const prompt = spyOn(globalThis, "prompt").mockReturnValue(null);
      await changeUnit(initial, file);
      expect(initial.unit).toBe("celsius");
      expect(prompt).toHaveBeenCalledTimes(1);
      prompt.mockRestore();
    });
  });
});
