import { readOption, showMenu } from "./presentation/menu.ts";
import { showError } from "./presentation/output.ts";
import { readData } from "./storage/dataFile.ts";
import { addCity } from "./actions/addCity.ts";
import { changeUnit } from "./actions/changeUnit.ts";
import { listCities } from "./actions/listCities.ts";
import { removeCity } from "./actions/removeCity.ts";
import { setDefaultCity } from "./actions/setDefaultCity.ts";
import { showAllCitiesWeather, showDefaultCityWeather } from "./actions/getWeather.ts";
import { showSevenDayForecast } from "./actions/getForecast.ts";
import type { MenuOption } from "./types/MenuOption.ts";
import { unitLabel } from "./utils/format.ts";

const menuOptions: MenuOption[] = [
  { number: 1, label: () => "Clima de ciudad default", run: showDefaultCityWeather },
  {
    number: 2,
    label: (data) => `Clima de todas las ciudades (${data.cities.length})`,
    run: showAllCitiesWeather,
  },
  { number: 3, label: () => "Buscar y agregar ciudad", run: addCity },
  { number: 4, label: () => "Eliminar ciudad", run: removeCity },
  { number: 5, label: () => "Establecer ciudad default", run: setDefaultCity },
  { number: 6, label: () => "Pronóstico de 7 días", run: showSevenDayForecast },
  { number: 7, label: () => "Listar ciudades", run: listCities },
  { number: 8, label: (data) => `Ajustes (${unitLabel(data.unit)})`, run: changeUnit },
  { number: 9, label: () => "Salir" },
];

async function main(): Promise<void> {
  const data = await readData();
  while (true) {
    showMenu(menuOptions, data);
    const selected = readOption(menuOptions);
    if (selected === null) {
      console.log("\n¡Hasta luego!");
      break;
    }
    if (selected === "invalid") {
      console.log("");
      continue;
    }
    const { run } = selected;
    if (run === undefined) {
      console.log("\n¡Hasta luego!");
      break;
    }
    try {
      await run(data);
    } catch (error) {
      showError(error instanceof Error ? error.message : String(error));
    }
    console.log("");
  }
}

await main();
