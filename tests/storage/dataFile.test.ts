import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import { readData, saveData } from "../../src/storage/dataFile.ts";
import { dataWith, emptyData, ottawa, valencia } from "../helpers/fixtures.ts";
import { withTempDir } from "../helpers/tempDir.ts";

describe("readData", () => {
  test("devuelve datos vacíos si el archivo no existe", async () => {
    await withTempDir("weather-storage", async (dir) => {
      expect(await readData(join(dir, "data.json"))).toEqual(emptyData());
    });
  });

  test("lee el archivo guardado", async () => {
    await withTempDir("weather-storage", async (dir) => {
      const file = join(dir, "data.json");
      await Bun.write(file, await Bun.file(`${import.meta.dir}/../fixtures/data.json`).text());
      const data = await readData(file);
      expect(data.cities).toEqual([ottawa, valencia]);
      expect(data.defaultCityId).toBe(6094817);
      expect(data.unit).toBe("celsius");
    });
  });

  test("devuelve datos vacíos si el JSON está corrupto", async () => {
    await withTempDir("weather-storage", async (dir) => {
      const file = join(dir, "data.json");
      await Bun.write(file, "no-es-json{{{");
      expect(await readData(file)).toEqual(emptyData());
    });
  });

  test("devuelve datos vacíos si la forma es inválida", async () => {
    await withTempDir("weather-storage", async (dir) => {
      const file = join(dir, "data.json");
      await Bun.write(file, JSON.stringify({ cities: "no-es-lista" }));
      expect(await readData(file)).toEqual(emptyData());
    });
  });

  test("descarta la ciudad por defecto si ya no existe", async () => {
    await withTempDir("weather-storage", async (dir) => {
      const file = join(dir, "data.json");
      await Bun.write(
        file,
        JSON.stringify({ cities: [ottawa], defaultCityId: 999, unit: "fahrenheit" }),
      );
      const data = await readData(file);
      expect(data.defaultCityId).toBeNull();
      expect(data.unit).toBe("fahrenheit");
    });
  });
});

describe("saveData", () => {
  test("escribe y vuelve a leer el mismo estado", async () => {
    await withTempDir("weather-storage", async (dir) => {
      const file = join(dir, "data.json");
      const data = dataWith([ottawa, valencia], valencia.id, "fahrenheit");
      await saveData(data, file);
      expect(await readData(file)).toEqual(data);
    });
  });

  test("escribe JSON con sangría de dos espacios y salto final", async () => {
    await withTempDir("weather-storage", async (dir) => {
      const file = join(dir, "data.json");
      await saveData(dataWith([]), file);
      const text = await Bun.file(file).text();
      expect(text.startsWith('{\n  "cities": [')).toBe(true);
      expect(text.endsWith("\n")).toBe(true);
    });
  });

  test("lanza un error en español si no puede escribir", async () => {
    await withTempDir("weather-storage", async (dir) => {
      await expect(saveData(dataWith([]), dir)).rejects.toThrow("No se pudo guardar data.json.");
    });
  });
});
