import { deleteCity } from "../storage/citiesStorage.ts";
import { saveData } from "../storage/dataFile.ts";
import { selectCity } from "../presentation/input.ts";
import { showError, showInfo } from "../presentation/output.ts";
import { DATA_FILE } from "../utils/constants.ts";
import { describeCity } from "../utils/format.ts";
import type { AppData } from "../types/AppData.ts";

export async function removeCity(
  data: AppData,
  filePath: string = DATA_FILE,
): Promise<void> {
  if (data.cities.length === 0) {
    showError("No hay ciudades guardadas.");
    return;
  }
  const selected = selectCity(data.cities, "Eliminar ciudad:");
  if (!selected) return;
  const wasDefault = data.defaultCityId === selected.id;
  deleteCity(data, selected.id);
  showInfo(
    `Ciudad eliminada: ${describeCity(selected)}${wasDefault ? " (ya no hay ciudad por defecto)" : ""}.`,
  );
  await saveData(data, filePath);
}
