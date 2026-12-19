import { styleText } from "node:util";
import type { DailyForecast, Weather } from "./api.ts";
import type { City, Unit } from "./storage.ts";

const LINE_WIDTH = 40;
const DESCRIPTION_WIDTH = 24;

type Color = "cyan" | "yellow" | "green" | "red";

const weatherDescriptions: Record<number, string> = {
  0: "Despejado",
  1: "Mayormente despejado",
  2: "Parcialmente nublado",
  3: "Nublado",
  45: "Niebla",
  48: "Niebla con escarcha",
  51: "Llovizna ligera",
  53: "Llovizna moderada",
  55: "Llovizna intensa",
  56: "Llovizna helada ligera",
  57: "Llovizna helada intensa",
  61: "Lluvia ligera",
  63: "Lluvia moderada",
  65: "Lluvia intensa",
  66: "Lluvia helada ligera",
  67: "Lluvia helada intensa",
  71: "Nevada ligera",
  73: "Nevada moderada",
  75: "Nevada intensa",
  77: "Granos de nieve",
  80: "Chubascos ligeros",
  81: "Chubascos moderados",
  82: "Chubascos violentos",
  85: "Chubascos de nieve ligeros",
  86: "Chubascos de nieve intensos",
  95: "Tormenta eléctrica",
  96: "Tormenta eléctrica con granizo ligero",
  99: "Tormenta eléctrica con granizo intenso",
};

export function ask(message: string, color?: Color): string | null {
  return prompt(color ? styleText(color, message) : message);
}

export function showInfo(message: string): void {
  console.log(styleText("green", message));
}

export function showError(message: string): void {
  console.error(styleText("red", message));
}

export function describeCity(city: City): string {
  return `${city.name}${city.admin1 ? `, ${city.admin1}` : ""}, ${city.country}`;
}

export function showMenu(cityCount: number, unit: Unit): void {
  const line = "═".repeat(LINE_WIDTH);
  const title = "WEATHER CLI";
  const padding = " ".repeat(Math.floor((LINE_WIDTH - title.length) / 2));
  console.log(styleText("cyan", line));
  console.log(`${padding}${styleText("cyan", title)}`);
  console.log(styleText("cyan", line));
  console.log(styleText("cyan", "  1. Clima de ciudad default"));
  console.log(styleText("cyan", `  2. Clima de todas las ciudades (${cityCount})`));
  console.log(styleText("cyan", "  3. Buscar y agregar ciudad"));
  console.log(styleText("cyan", "  4. Eliminar ciudad"));
  console.log(styleText("cyan", "  5. Establecer ciudad default"));
  console.log(styleText("cyan", "  6. Pronóstico de 7 días"));
  console.log(styleText("cyan", `  8. Ajustes (${unit === "fahrenheit" ? "°F" : "°C"})`));
  console.log(styleText("cyan", "  9. Salir"));
  console.log(styleText("cyan", line));
}

export function selectCity(cities: City[], title: string): City | null {
  console.log(title);
  cities.forEach((city, index) => {
    console.log(`  ${index + 1}. ${describeCity(city)}`);
  });
  const input = ask("  Número de ciudad: ");
  if (input === null) return null;
  const selection = Number(input.trim());
  if (!Number.isInteger(selection) || selection < 1 || selection > cities.length) {
    showError("Opción inválida.");
    return null;
  }
  return cities[selection - 1] ?? null;
}

export function showWeather(city: City, weather: Weather): void {
  const line = "─".repeat(LINE_WIDTH);
  console.log(`┌${line}┐`);
  printRow("", describeCity(city));
  console.log(`├${line}┤`);
  printRow("Estado:      ", describeWeather(weather.code));
  printRow("Temperatura: ", `${weather.temperature} ${weather.tempUnit}`, "yellow");
  printRow("Sensación:   ", `${weather.apparentTemperature} ${weather.tempUnit}`);
  printRow("Humedad:     ", `${weather.humidity} ${weather.humidityUnit}`);
  printRow("Viento:      ", `${weather.windSpeed} ${weather.windUnit}`);
  console.log(`└${line}┘`);
}

function printRow(label: string, value: string, valueColor?: Color): void {
  const maxWidth = LINE_WIDTH - 2;
  const room = maxWidth - label.length;
  const text = value.length > room ? `${value.slice(0, room - 1)}…` : value.padEnd(room);
  console.log(`│ ${label}${valueColor ? styleText(valueColor, text) : text} │`);
}

export function showForecast(city: City, forecast: DailyForecast): void {
  const headers = ["Día", "Estado", "Máx.", "Mín.", "Lluvia", "Viento"];
  const rows = forecast.days.map((day) => [
    formatDay(day.date),
    describeWeather(day.code),
    `${Math.round(day.maxTemperature)} ${forecast.tempUnit}`,
    `${Math.round(day.minTemperature)} ${forecast.tempUnit}`,
    `${day.precipitationProbability} %`,
    `${Math.round(day.maxWindSpeed)} ${forecast.windUnit}`,
  ]);
  const widths = headers.map((header, column) => {
    const longest = Math.max(header.length, ...rows.map((row) => row[column]?.length ?? 0));
    return column === 1 ? Math.min(longest, DESCRIPTION_WIDTH) : longest;
  });
  const border = widths.map((width) => "─".repeat(width + 2));
  console.log(`┌${border.join("┬")}┐`);
  printSpan(`Pronóstico de 7 días: ${describeCity(city)}`, widths);
  console.log(`├${border.join("┼")}┤`);
  printTableRow(headers, widths);
  console.log(`├${border.join("┼")}┤`);
  for (const row of rows) {
    printTableRow(row, widths, [2, 3]);
  }
  console.log(`└${border.join("┴")}┘`);
}

function printTableRow(cells: string[], widths: number[], coloredColumns: number[] = []): void {
  const content = cells
    .map((cell, index) => {
      const width = widths[index] ?? 0;
      const text = cell.length > width ? `${cell.slice(0, width - 1)}…` : cell;
      const padded = text.padEnd(width);
      return coloredColumns.includes(index) ? styleText("yellow", padded) : padded;
    })
    .join(" │ ");
  console.log(`│ ${content} │`);
}

function printSpan(text: string, widths: number[]): void {
  const inner = widths.reduce((sum, width) => sum + width, 0) + (widths.length - 1) * 3;
  const trimmed = text.length > inner ? `${text.slice(0, inner - 1)}…` : text;
  console.log(`│ ${trimmed.padEnd(inner)} │`);
}

const dayFormatter = new Intl.DateTimeFormat("es", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

function formatDay(date: string): string {
  const time = new Date(`${date}T12:00:00Z`).getTime();
  if (Number.isNaN(time)) return date;
  const formatted = dayFormatter.format(new Date(time));
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function describeWeather(code: number): string {
  return weatherDescriptions[code] ?? `Código desconocido (${code})`;
}
