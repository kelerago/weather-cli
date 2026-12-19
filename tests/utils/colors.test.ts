import { describe, expect, test } from "bun:test";
import { colorize } from "../../src/utils/colors.ts";
import { stripAnsi } from "../helpers/console.ts";

describe("colorize", () => {
  test("no altera el texto visible", () => {
    for (const color of ["cyan", "yellow", "green", "red"] as const) {
      expect(stripAnsi(colorize(color, "hola"))).toBe("hola");
    }
  });

  test("contiene el texto original", () => {
    expect(colorize("cyan", "menú")).toContain("menú");
  });
});
