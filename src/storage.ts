export interface City {
  id: number;
  name: string;
  admin1?: string;
  country: string;
  latitude: number;
  longitude: number;
}

export type Unit = "celsius" | "fahrenheit";

export interface AppData {
  cities: City[];
  defaultCityId: number | null;
  unit: Unit;
}

const DATA_FILE = "data.json";

export function emptyData(): AppData {
  return { cities: [], defaultCityId: null, unit: "celsius" };
}

export async function loadData(): Promise<AppData> {
  const file = Bun.file(DATA_FILE);
  if (!(await file.exists())) return emptyData();
  try {
    return parseData((await file.json()) as unknown);
  } catch {
    return emptyData();
  }
}

export async function saveData(data: AppData): Promise<void> {
  await Bun.write(DATA_FILE, `${JSON.stringify(data, null, 2)}\n`);
}

function parseData(raw: unknown): AppData {
  if (typeof raw !== "object" || raw === null) return emptyData();
  const body = raw as Record<string, unknown>;
  const cities = Array.isArray(body["cities"]) ? body["cities"].filter(isCity) : [];
  const defaultCityId =
    typeof body["defaultCityId"] === "number" && cities.some((city) => city.id === body["defaultCityId"])
      ? body["defaultCityId"]
      : null;
  return {
    cities,
    defaultCityId,
    unit: body["unit"] === "fahrenheit" ? "fahrenheit" : "celsius",
  };
}

function isCity(value: unknown): value is City {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item["id"] === "number" &&
    typeof item["name"] === "string" &&
    typeof item["country"] === "string" &&
    typeof item["latitude"] === "number" &&
    typeof item["longitude"] === "number"
  );
}
