import { describe, expect, test } from "bun:test";
import {
  deleteCity,
  findDefaultCity,
  parseCities,
  parseDefaultCityId,
  registerCity,
  setDefaultCityId,
} from "../../src/storage/citiesStorage.ts";
import { emptyData, dataWith, ottawa, valencia } from "../helpers/fixtures.ts";

describe("parseCities", () => {
  test("conserva las ciudades válidas", () => {
    expect(parseCities([ottawa, valencia])).toEqual([ottawa, valencia]);
  });

  test("descarta las entradas inválidas", () => {
    expect(parseCities([ottawa, { name: "Sin id" }, null, 42])).toEqual([ottawa]);
  });

  test("devuelve una lista vacía si no es un array", () => {
    expect(parseCities("no")).toEqual([]);
    expect(parseCities(undefined)).toEqual([]);
  });
});

describe("parseDefaultCityId", () => {
  const cities = [ottawa, valencia];

  test("conserva el id si la ciudad existe", () => {
    expect(parseDefaultCityId(2509954, cities)).toBe(2509954);
  });

  test("descarta un id de ciudad inexistente", () => {
    expect(parseDefaultCityId(999, cities)).toBeNull();
  });

  test("descarta valores que no son números", () => {
    expect(parseDefaultCityId("1", cities)).toBeNull();
    expect(parseDefaultCityId(undefined, cities)).toBeNull();
  });
});

describe("findDefaultCity", () => {
  test("encuentra la ciudad por defecto", () => {
    const data = dataWith([ottawa, valencia], valencia.id);
    expect(findDefaultCity(data)).toEqual(valencia);
  });

  test("devuelve undefined si no hay por defecto", () => {
    expect(findDefaultCity(dataWith([ottawa]))).toBeUndefined();
  });
});

describe("registerCity", () => {
  test("agrega la ciudad", () => {
    const data = emptyData();
    expect(registerCity(data, ottawa)).toBe(true);
    expect(data.cities).toEqual([ottawa]);
  });

  test("la primera ciudad pasa a ser la por defecto", () => {
    const data = emptyData();
    registerCity(data, ottawa);
    expect(data.defaultCityId).toBe(ottawa.id);
  });

  test("conserva la ciudad por defecto existente", () => {
    const data = dataWith([ottawa], ottawa.id);
    registerCity(data, valencia);
    expect(data.defaultCityId).toBe(ottawa.id);
    expect(data.cities).toHaveLength(2);
  });

  test("rechaza duplicados", () => {
    const data = dataWith([ottawa], ottawa.id);
    expect(registerCity(data, ottawa)).toBe(false);
    expect(data.cities).toHaveLength(1);
  });
});

describe("deleteCity", () => {
  test("elimina la ciudad", () => {
    const data = dataWith([ottawa, valencia], valencia.id);
    deleteCity(data, ottawa.id);
    expect(data.cities).toEqual([valencia]);
  });

  test("deja sin ciudad por defecto si era la eliminada", () => {
    const data = dataWith([ottawa, valencia], ottawa.id);
    deleteCity(data, ottawa.id);
    expect(data.defaultCityId).toBeNull();
  });

  test("conserva la ciudad por defecto si no era la eliminada", () => {
    const data = dataWith([ottawa, valencia], ottawa.id);
    deleteCity(data, valencia.id);
    expect(data.defaultCityId).toBe(ottawa.id);
  });
});

describe("setDefaultCityId", () => {
  test("cambia la ciudad por defecto", () => {
    const data = dataWith([ottawa, valencia], ottawa.id);
    setDefaultCityId(data, valencia.id);
    expect(data.defaultCityId).toBe(valencia.id);
  });
});
