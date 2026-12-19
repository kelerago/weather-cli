import { afterEach, describe, expect, test } from "bun:test";
import { spyOn } from "bun:test";
import { readOption, showMenu } from "../../src/presentation/menu.ts";
import { captureConsole, stripAnsi } from "../helpers/console.ts";
import { dataWith, ottawa, valencia } from "../helpers/fixtures.ts";
import type { MenuOption } from "../../src/types/MenuOption.ts";

const options: MenuOption[] = [
  { number: 1, label: () => "Clima de ciudad default" },
  { number: 2, label: (data) => `Clima de todas las ciudades (${data.cities.length})` },
  { number: 9, label: () => "Salir" },
];

afterEach(() => {
  captureConsole().restore();
});

describe("showMenu", () => {
  test("dibuja el menú con los textos dinámicos", () => {
    const capture = captureConsole();
    showMenu(options, dataWith([ottawa, valencia]));
    const output = capture.lines.join("\n");
    expect(output).toContain("WEATHER CLI");
    expect(output).toContain("═".repeat(40));
    expect(output).toContain("  1. Clima de ciudad default");
    expect(output).toContain("  2. Clima de todas las ciudades (2)");
    expect(output).toContain("  9. Salir");
    capture.restore();
  });
});

describe("readOption", () => {
  test("devuelve la opción elegida", () => {
    const prompt = spyOn(globalThis, "prompt").mockReturnValue("2");
    const selected = readOption(options);
    if (selected === null || selected === "invalid") throw new Error("se esperaba una opción");
    expect(selected.number).toBe(2);
    const asked = prompt.mock.calls[0]?.[0] ?? "";
    expect(stripAnsi(String(asked))).toBe("  Selecciona una opción: ");
    prompt.mockRestore();
  });

  test("acepta espacios alrededor", () => {
    const prompt = spyOn(globalThis, "prompt").mockReturnValue("  1 ");
    const selected = readOption(options);
    if (selected === null || selected === "invalid") throw new Error("se esperaba una opción");
    expect(selected.number).toBe(1);
    prompt.mockRestore();
  });

  test("avisa y repite con una opción inválida", () => {
    const capture = captureConsole();
    const prompt = spyOn(globalThis, "prompt").mockReturnValue("x");
    expect(readOption(options)).toBe("invalid");
    expect(capture.errors).toContain("Opción inválida.");
    prompt.mockRestore();
    capture.restore();
  });

  test("avisa con una entrada vacía", () => {
    const capture = captureConsole();
    const prompt = spyOn(globalThis, "prompt").mockReturnValue("");
    expect(readOption(options)).toBe("invalid");
    expect(capture.errors).toContain("Opción inválida.");
    prompt.mockRestore();
    capture.restore();
  });

  test("devuelve null al final de la entrada", () => {
    const prompt = spyOn(globalThis, "prompt").mockReturnValue(null);
    expect(readOption(options)).toBeNull();
    prompt.mockRestore();
  });
});
