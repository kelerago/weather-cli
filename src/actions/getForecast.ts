import { getDailyForecast } from "../api/weather.ts";
import { selectCity } from "../presentation/input.ts";
import { showDailyForecast, showError } from "../presentation/output.ts";
import type { AppData } from "../types/AppData.ts";

export async function showSevenDayForecast(data: AppData): Promise<void> {
  if (data.cities.length === 0) {
    showError("No hay ciudades guardadas.");
    return;
  }
  const selected =
    data.cities.length === 1 ? data.cities[0] : selectCity(data.cities, "Pronóstico de 7 días:");
  if (!selected) return;
  const forecast = await getDailyForecast(selected, data.unit);
  showDailyForecast(selected, forecast);
}
