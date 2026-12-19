import { getDailyForecast, getWeather, searchCities, type GeoResult } from "./api.ts";
import { loadData, saveData, type AppData, type City, type Unit } from "./storage.ts";
import {
  ask,
  describeCity,
  selectCity,
  showError,
  showForecast,
  showInfo,
  showMenu,
  showWeather,
} from "./ui.ts";

async function main(): Promise<void> {
  const data = await loadData();
  while (true) {
    showMenu(data.cities.length, data.unit);
    const input = ask("  Selecciona una opción: ", "cyan");
    if (input === null) {
      console.log("\n¡Hasta luego!");
      break;
    }
    const option = input.trim();
    if (option === "9") {
      console.log("\n¡Hasta luego!");
      break;
    }
    await handleOption(option, data);
    console.log("");
  }
}

async function handleOption(option: string, data: AppData): Promise<void> {
  switch (option) {
    case "1":
      await showDefaultWeather(data);
      break;
    case "2":
      await showAllWeather(data);
      break;
    case "3":
      await searchAndAddCity(data);
      break;
    case "4":
      await removeCity(data);
      break;
    case "5":
      await setDefaultCity(data);
      break;
    case "6":
      await showWeeklyForecast(data);
      break;
    case "8":
      await changeUnit(data);
      break;
    default:
      showError("Opción inválida.");
  }
}

async function showDefaultWeather(data: AppData): Promise<void> {
  const city = data.cities.find((candidate) => candidate.id === data.defaultCityId);
  if (!city) {
    showError("No hay ciudad por defecto. Agrega una con la opción 3.");
    return;
  }
  await showCityWeather(city, data.unit);
}

async function showAllWeather(data: AppData): Promise<void> {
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
    showWeather(city, weather);
  } catch (error) {
    showError(error instanceof Error ? error.message : String(error));
  }
}

async function showWeeklyForecast(data: AppData): Promise<void> {
  if (data.cities.length === 0) {
    showError("No hay ciudades guardadas.");
    return;
  }
  const selected =
    data.cities.length === 1 ? data.cities[0] : selectCity(data.cities, "Pronóstico de 7 días:");
  if (!selected) return;
  try {
    const forecast = await getDailyForecast(selected, data.unit);
    showForecast(selected, forecast);
  } catch (error) {
    showError(error instanceof Error ? error.message : String(error));
  }
}

async function searchAndAddCity(data: AppData): Promise<void> {
  const input = ask("Ciudad a buscar: ");
  if (input === null) return;
  const query = input.trim();
  if (query === "") {
    showError("No se ingresó ninguna ciudad.");
    return;
  }
  let results: GeoResult[];
  try {
    results = await searchCities(query);
  } catch (error) {
    showError(error instanceof Error ? error.message : String(error));
    return;
  }
  if (results.length === 0) {
    showError(`No se encontró la ciudad «${query}».`);
    return;
  }
  const selected =
    results.length === 1 ? results[0] : selectCity(results, `Resultados para «${query}»:`);
  if (!selected) return;
  if (data.cities.some((city) => city.id === selected.id)) {
    showError(`«${selected.name}» ya está en la lista.`);
    return;
  }
  const city: City = {
    id: selected.id,
    name: selected.name,
    admin1: selected.admin1,
    country: selected.country,
    latitude: selected.latitude,
    longitude: selected.longitude,
  };
  data.cities.push(city);
  if (data.defaultCityId === null) {
    data.defaultCityId = city.id;
    showInfo(`Ciudad agregada: ${describeCity(city)} (ciudad por defecto).`);
  } else {
    showInfo(`Ciudad agregada: ${describeCity(city)}.`);
  }
  await persist(data);
}

async function removeCity(data: AppData): Promise<void> {
  if (data.cities.length === 0) {
    showError("No hay ciudades guardadas.");
    return;
  }
  const selected = selectCity(data.cities, "Eliminar ciudad:");
  if (!selected) return;
  data.cities = data.cities.filter((city) => city.id !== selected.id);
  if (data.defaultCityId === selected.id) {
    data.defaultCityId = null;
    showInfo(`Ciudad eliminada: ${describeCity(selected)} (ya no hay ciudad por defecto).`);
  } else {
    showInfo(`Ciudad eliminada: ${describeCity(selected)}.`);
  }
  await persist(data);
}

async function setDefaultCity(data: AppData): Promise<void> {
  if (data.cities.length === 0) {
    showError("No hay ciudades guardadas.");
    return;
  }
  const selected = selectCity(data.cities, "Establecer ciudad default:");
  if (!selected) return;
  data.defaultCityId = selected.id;
  showInfo(`Ciudad por defecto: ${describeCity(selected)}.`);
  await persist(data);
}

async function changeUnit(data: AppData): Promise<void> {
  const current = data.unit === "fahrenheit" ? "°F" : "°C";
  const input = ask(`  Unidad de temperatura (actual ${current}, C o F): `);
  if (input === null) return;
  const value = input.trim().replaceAll("°", "").toUpperCase();
  if (value === "C") {
    data.unit = "celsius";
  } else if (value === "F") {
    data.unit = "fahrenheit";
  } else {
    showError("Opción inválida.");
    return;
  }
  showInfo(`Unidad de temperatura: ${data.unit === "fahrenheit" ? "°F" : "°C"}.`);
  await persist(data);
}

async function persist(data: AppData): Promise<void> {
  try {
    await saveData(data);
  } catch {
    showError("No se pudo guardar data.json.");
  }
}

await main();
