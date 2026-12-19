import { getWeather } from "../api/weather.ts";
import { findDefaultCity } from "../storage/citiesStorage.ts";
import { showCurrentWeather, showError } from "../presentation/output.ts";
import type { AppData, Unit } from "../types/AppData.ts";
import type { City } from "../types/City.ts";

export async function showDefaultCityWeather(data: AppData): Promise<void> {
  const city = findDefaultCity(data);
  if (!city) {
    showError("No hay ciudad por defecto. Agrega una con la opción 3.");
    return;
  }
  await showCityWeather(city, data.unit);
}

export async function showAllCitiesWeather(data: AppData): Promise<void> {
  if (data.cities.length === 0) {
    showError("No hay ciudades guardadas.");
    return;
  }
  for (const city of data.cities) {
    await showCityWeather(city, data.unit);
  }
}

async function showCityWeather(city: City, unit: Unit): Promise<void> {
  try {
    const weather = await getWeather(city, unit);
    showCurrentWeather(city, weather);
  } catch (error) {
    showError(error instanceof Error ? error.message : String(error));
  }
}
