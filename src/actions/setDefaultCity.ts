import { setDefaultCityId } from "../storage/citiesStorage.ts";
import { saveData } from "../storage/dataFile.ts";
import { selectCity } from "../presentation/input.ts";
import { showError, showInfo } from "../presentation/output.ts";
import { DATA_FILE } from "../utils/constants.ts";
import { describeCity } from "../utils/format.ts";
import type { AppData } from "../types/AppData.ts";

export async function setDefaultCity(
  data: AppData,
  filePath: string = DATA_FILE,
): Promise<void> {
  if (data.cities.length === 0) {
    showError("No hay ciudades guardadas.");
    return;
  }
  const selected = selectCity(data.cities, "Establecer ciudad default:");
  if (!selected) return;
  setDefaultCityId(data, selected.id);
  showInfo(`Ciudad por defecto: ${describeCity(selected)}.`);
  await saveData(data, filePath);
}
