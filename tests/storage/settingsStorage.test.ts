import { describe, expect, test } from "bun:test";
import { DEFAULT_UNIT, parseUnit, setUnit } from "../../src/storage/settingsStorage.ts";
import { dataWith, emptyData, ottawa } from "../helpers/fixtures.ts";

describe("parseUnit", () => {
  test("acepta fahrenheit", () => {
    expect(parseUnit("fahrenheit")).toBe("fahrenheit");
  });

  test("cualquier otro valor es celsius", () => {
    expect(parseUnit("celsius")).toBe("celsius");
    expect(parseUnit("F")).toBe("celsius");
    expect(parseUnit(undefined)).toBe("celsius");
  });

  test("la unidad por defecto es celsius", () => {
    expect(DEFAULT_UNIT).toBe("celsius");
  });
});

describe("setUnit", () => {
  test("cambia la unidad en el estado", () => {
    const data = dataWith([ottawa], ottawa.id, "celsius");
    setUnit(data, "fahrenheit");
    expect(data.unit).toBe("fahrenheit");
    setUnit(data, "celsius");
    expect(data.unit).toBe("celsius");
  });
});
