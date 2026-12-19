import { setUnit } from "../storage/settingsStorage.ts";
import { saveData } from "../storage/dataFile.ts";
import { ask } from "../presentation/input.ts";
import { showInfo } from "../presentation/output.ts";
import { unitLabel } from "../utils/format.ts";
import type { AppData } from "../types/AppData.ts";

export async function changeUnit(data: AppData): Promise<void> {
  const input = ask(`  Unidad de temperatura (actual ${unitLabel(data.unit)}, C o F): `);
  if (input === null) return;
  const value = input.trim().replaceAll("°", "").toUpperCase();
  if (value === "C") {
    setUnit(data, "celsius");
  } else if (value === "F") {
    setUnit(data, "fahrenheit");
  } else {
    throw new Error("Opción inválida.");
  }
  showInfo(`Unidad de temperatura: ${unitLabel(data.unit)}.`);
  await saveData(data);
}
