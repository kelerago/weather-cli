import { searchCities, type GeoResult } from "../api/geocoding.ts";
import { registerCity } from "../storage/citiesStorage.ts";
import { saveData } from "../storage/dataFile.ts";
import { ask, selectCity } from "../presentation/input.ts";
import { showInfo } from "../presentation/output.ts";
import { DATA_FILE } from "../utils/constants.ts";
import { describeCity } from "../utils/format.ts";
import type { AppData } from "../types/AppData.ts";
import type { City } from "../types/City.ts";

export async function addCity(
  data: AppData,
  filePath: string = DATA_FILE,
): Promise<void> {
  const input = ask("Ciudad a buscar: ");
  if (input === null) return;
  const query = input.trim();
  if (query === "") throw new Error("No se ingresó ninguna ciudad.");
  const results = await searchCities(query);
  if (results.length === 0) throw new Error(`No se encontró la ciudad «${query}».`);
  const selected =
    results.length === 1 ? results[0] : selectCity(results, `Resultados para «${query}»:`);
  if (!selected) return;
  const city = toCity(selected);
  if (!registerCity(data, city)) throw new Error(`«${city.name}» ya está en la lista.`);
  const asDefault = data.defaultCityId === city.id;
  showInfo(`Ciudad agregada: ${describeCity(city)}${asDefault ? " (ciudad por defecto)" : ""}.`);
  await saveData(data, filePath);
}

function toCity(result: GeoResult): City {
  return {
    id: result.id,
    name: result.name,
    admin1: result.admin1,
    country: result.country,
    latitude: result.latitude,
    longitude: result.longitude,
  };
}
