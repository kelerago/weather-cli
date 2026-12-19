import type { AppData } from "../../src/types/AppData.ts";
import type { City } from "../../src/types/City.ts";

const FIXTURES_DIR = `${import.meta.dir}/../fixtures`;

export function fixturePath(name: string): string {
  return `${FIXTURES_DIR}/${name}`;
}

export async function loadFixture(name: string): Promise<unknown> {
  return (await Bun.file(fixturePath(name)).json()) as unknown;
}

export const ottawa: City = {
  id: 6094817,
  name: "Ottawa",
  admin1: "Ontario",
  country: "Canadá",
  latitude: 45.41117,
  longitude: -75.69812,
};

export const valencia: City = {
  id: 2509954,
  name: "Valencia",
  admin1: "Comunidad Valenciana",
  country: "España",
  latitude: 39.47391,
  longitude: -0.37966,
};

export function emptyData(): AppData {
  return { cities: [], defaultCityId: null, unit: "celsius" };
}

export function dataWith(
  cities: City[],
  defaultCityId: number | null = null,
  unit: AppData["unit"] = "celsius",
): AppData {
  return { cities: [...cities], defaultCityId, unit };
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}
