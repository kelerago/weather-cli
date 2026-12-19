import { showCityList, showError } from "../presentation/output.ts";
import type { AppData } from "../types/AppData.ts";

export async function listCities(data: AppData): Promise<void> {
  if (data.cities.length === 0) {
    showError("No hay ciudades guardadas.");
    return;
  }
  console.log("Ciudades guardadas:");
  showCityList(data.cities, data.defaultCityId);
}
