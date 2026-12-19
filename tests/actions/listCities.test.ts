import { afterEach, describe, expect, test } from "bun:test";
import { listCities } from "../../src/actions/listCities.ts";
import { captureConsole } from "../helpers/console.ts";
import { dataWith, ottawa, valencia } from "../helpers/fixtures.ts";

afterEach(() => {
  captureConsole().restore();
});

describe("listCities", () => {
  test("avisa si no hay ciudades guardadas", async () => {
    const capture = captureConsole();
    await listCities(dataWith([]));
    expect(capture.errors).toContain("No hay ciudades guardadas.");
    expect(capture.lines).toEqual([]);
    capture.restore();
  });

  test("enumera las ciudades marcando la por defecto", async () => {
    const capture = captureConsole();
    await listCities(dataWith([ottawa, valencia], ottawa.id));
    expect(capture.lines).toContain("Ciudades guardadas:");
    expect(capture.lines).toContain("  1. Ottawa, Ontario, Canadá (por defecto)");
    expect(capture.lines).toContain("  2. Valencia, Comunidad Valenciana, España");
    capture.restore();
  });

  test("no marca nada sin ciudad por defecto", async () => {
    const capture = captureConsole();
    await listCities(dataWith([ottawa]));
    expect(capture.lines).toContain("  1. Ottawa, Ontario, Canadá");
    expect(capture.lines.join("\n")).not.toContain("(por defecto)");
    capture.restore();
  });
});
