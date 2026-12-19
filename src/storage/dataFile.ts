import type { AppData } from "../types/AppData.ts";
import { DATA_FILE } from "../utils/constants.ts";
import { parseCities, parseDefaultCityId } from "./citiesStorage.ts";
import { DEFAULT_UNIT, parseUnit } from "./settingsStorage.ts";

export async function readData(path: string = DATA_FILE): Promise<AppData> {
  const file = Bun.file(path);
  if (!(await file.exists())) return emptyData();
  try {
    return parseData((await file.json()) as unknown);
  } catch {
    return emptyData();
  }
}

export async function saveData(data: AppData, path: string = DATA_FILE): Promise<void> {
  try {
    await Bun.write(path, `${JSON.stringify(data, null, 2)}\n`);
  } catch {
    throw new Error("No se pudo guardar data.json.");
  }
}

function emptyData(): AppData {
  return { cities: [], defaultCityId: null, unit: DEFAULT_UNIT };
}

function parseData(raw: unknown): AppData {
  if (typeof raw !== "object" || raw === null) return emptyData();
  const body = raw as Record<string, unknown>;
  const cities = parseCities(body["cities"]);
  return {
    cities,
    defaultCityId: parseDefaultCityId(body["defaultCityId"], cities),
    unit: parseUnit(body["unit"]),
  };
}
