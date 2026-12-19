import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import { runCli } from "./helpers/cli.ts";
import { createTempDir, removeTempDir, withTempDir } from "./helpers/tempDir.ts";

const fixtureData = `${import.meta.dir}/fixtures/data.json`;

async function withDataDir(fn: (dir: string) => Promise<void>): Promise<void> {
  const dir = createTempDir("weather-cli");
  try {
    await Bun.write(join(dir, "data.json"), await Bun.file(fixtureData).text());
    await fn(dir);
  } finally {
    removeTempDir(dir);
  }
}

describe("la CLI en un proceso real", () => {
  test("muestra el menú completo y sale", async () => {
    await withDataDir(async (dir) => {
      const result = await runCli(dir, "9\n");
      expect(result.exitCode).toBe(0);
      expect(result.stdout).toContain("WEATHER CLI");
      expect(result.stdout).toContain("  1. Clima de ciudad default");
      expect(result.stdout).toContain("  2. Clima de todas las ciudades (2)");
      expect(result.stdout).toContain("  3. Buscar y agregar ciudad");
      expect(result.stdout).toContain("  4. Eliminar ciudad");
      expect(result.stdout).toContain("  5. Establecer ciudad default");
      expect(result.stdout).toContain("  6. Pronóstico de 7 días");
      expect(result.stdout).toContain("  7. Listar ciudades");
      expect(result.stdout).toContain("  8. Ajustes (°C)");
      expect(result.stdout).toContain("  9. Salir");
      expect(result.stdout).toContain("¡Hasta luego!");
    });
  });

  test("sale al final de la entrada", async () => {
    await withDataDir(async (dir) => {
      const result = await runCli(dir, "");
      expect(result.exitCode).toBe(0);
      expect(result.stdout).toContain("¡Hasta luego!");
    });
  });

  test("avisa con una opción inválida y vuelve al menú", async () => {
    await withDataDir(async (dir) => {
      const result = await runCli(dir, "x\n9\n");
      expect(result.exitCode).toBe(0);
      expect(result.stderr).toContain("Opción inválida.");
      expect(result.stdout).toContain("¡Hasta luego!");
      const saved = (await Bun.file(join(dir, "data.json")).json()) as Record<string, unknown>;
      expect(Object.keys(saved).sort()).toEqual(["cities", "defaultCityId", "unit"]);
    });
  });

  test("lista las ciudades marcando la por defecto", async () => {
    await withDataDir(async (dir) => {
      const result = await runCli(dir, "7\n9\n");
      expect(result.stdout).toContain("Ciudades guardadas:");
      expect(result.stdout).toContain("  1. Ottawa, Ontario, Canadá (por defecto)");
      expect(result.stdout).toContain("  2. Valencia, Comunidad Valenciana, España");
    });
  });

  test("establece la ciudad por defecto y la persiste", async () => {
    await withDataDir(async (dir) => {
      const result = await runCli(dir, "5\n2\n9\n");
      expect(result.stdout).toContain("Ciudad por defecto: Valencia");
      const saved = (await Bun.file(join(dir, "data.json")).json()) as { defaultCityId: number | null };
      expect(saved.defaultCityId).toBe(2509954);
    });
  });

  test("cambia la unidad de temperatura y la persiste", async () => {
    await withDataDir(async (dir) => {
      const result = await runCli(dir, "8\nf\n9\n");
      expect(result.stdout).toContain("Unidad de temperatura: °F.");
      const saved = (await Bun.file(join(dir, "data.json")).json()) as { unit: string };
      expect(saved.unit).toBe("fahrenheit");
    });
  });

  test("elimina una ciudad y la persiste", async () => {
    await withDataDir(async (dir) => {
      const result = await runCli(dir, "4\n2\n9\n");
      expect(result.stdout).toContain("Ciudad eliminada: Valencia");
      const saved = (await Bun.file(join(dir, "data.json")).json()) as { cities: { id: number }[] };
      expect(saved.cities).toHaveLength(1);
      expect(saved.cities[0]?.id).toBe(6094817);
    });
  });

  test("no escribe data.json si no se guarda nada", async () => {
    await withTempDir("weather-cli-clean", async (dir) => {
      const result = await runCli(dir, "9\n");
      expect(result.exitCode).toBe(0);
      const exists = await Bun.file(join(dir, "data.json")).exists();
      expect(exists).toBe(false);
    });
  });

  test("sin TTY la salida no tiene colores", async () => {
    await withDataDir(async (dir) => {
      const result = await runCli(dir, "9\n");
      expect(result.stdout).not.toContain("\x1b[");
    });
  });

  test("con FORCE_COLOR=1 la salida tiene colores", async () => {
    await withDataDir(async (dir) => {
      const result = await runCli(dir, "9\n", { FORCE_COLOR: "1" });
      expect(result.stdout).toContain("\x1b[36m");
      expect(result.stdout).toContain("\x1b[39m");
    });
  });
});
