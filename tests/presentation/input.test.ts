import { afterEach, describe, expect, test } from "bun:test";
import { spyOn } from "bun:test";
import { ask, selectCity } from "../../src/presentation/input.ts";
import { captureConsole, stripAnsi } from "../helpers/console.ts";
import { ottawa, valencia } from "../helpers/fixtures.ts";

afterEach(() => {
  captureConsole().restore();
});

describe("ask", () => {
  test("devuelve la respuesta del usuario", () => {
    const prompt = spyOn(globalThis, "prompt").mockReturnValue("hola");
    expect(ask("Nombre: ")).toBe("hola");
    expect(stripAnsi(String(prompt.mock.calls[0]?.[0] ?? ""))).toBe("Nombre: ");
    prompt.mockRestore();
  });

  test("propaga el final de la entrada", () => {
    const prompt = spyOn(globalThis, "prompt").mockReturnValue(null);
    expect(ask("Nombre: ")).toBeNull();
    prompt.mockRestore();
  });
});

describe("selectCity", () => {
  const cities = [ottawa, valencia];

  test("enumera las ciudades y devuelve la elegida", () => {
    const capture = captureConsole();
    const prompt = spyOn(globalThis, "prompt").mockReturnValue("1");
    const selected = selectCity(cities, "Eliminar ciudad:");
    expect(selected).toEqual(ottawa);
    const output = capture.lines.join("\n");
    expect(output).toContain("Eliminar ciudad:");
    expect(output).toContain("  1. Ottawa, Ontario, Canadá");
    expect(output).toContain("  2. Valencia, Comunidad Valenciana, España");
    prompt.mockRestore();
    capture.restore();
  });

  test("devuelve null con un número fuera de rango", () => {
    const capture = captureConsole();
    const prompt = spyOn(globalThis, "prompt").mockReturnValue("5");
    expect(selectCity(cities, "Título:")).toBeNull();
    expect(capture.errors).toContain("Opción inválida.");
    prompt.mockRestore();
    capture.restore();
  });

  test("devuelve null con una entrada no numérica", () => {
    const prompt = spyOn(globalThis, "prompt").mockReturnValue("abc");
    expect(selectCity(cities, "Título:")).toBeNull();
    prompt.mockRestore();
  });

  test("devuelve null al final de la entrada", () => {
    const prompt = spyOn(globalThis, "prompt").mockReturnValue(null);
    expect(selectCity(cities, "Título:")).toBeNull();
    prompt.mockRestore();
  });
});
