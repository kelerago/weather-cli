import { colorize } from "../utils/colors.ts";
import { describeCity, describeWeather, formatDay } from "../utils/format.ts";
import { DESCRIPTION_WIDTH, LINE_WIDTH } from "../utils/constants.ts";
import type { Color } from "../utils/colors.ts";
import type { City } from "../types/City.ts";
import type { DailyForecast, Weather } from "../types/Weather.ts";

export function showInfo(message: string): void {
  console.log(colorize("green", message));
}

export function showError(message: string): void {
  console.error(colorize("red", message));
}

export function showCityList(cities: City[], markDefaultId?: number | null): void {
  cities.forEach((city, index) => {
    const isDefault = markDefaultId !== undefined && city.id === markDefaultId;
    console.log(`  ${index + 1}. ${describeCity(city)}${isDefault ? " (por defecto)" : ""}`);
  });
}

export function showCurrentWeather(city: City, weather: Weather): void {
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

export function showDailyForecast(city: City, forecast: DailyForecast): void {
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

function printRow(label: string, value: string, valueColor?: Color): void {
  const maxWidth = LINE_WIDTH - 2;
  const room = maxWidth - label.length;
  const text = value.length > room ? `${value.slice(0, room - 1)}…` : value.padEnd(room);
  console.log(`│ ${label}${valueColor ? colorize(valueColor, text) : text} │`);
}

function printTableRow(cells: string[], widths: number[], coloredColumns: number[] = []): void {
  const content = cells
    .map((cell, index) => {
      const width = widths[index] ?? 0;
      const text = cell.length > width ? `${cell.slice(0, width - 1)}…` : cell;
      const padded = text.padEnd(width);
      return coloredColumns.includes(index) ? colorize("yellow", padded) : padded;
    })
    .join(" │ ");
  console.log(`│ ${content} │`);
}

function printSpan(text: string, widths: number[]): void {
  const inner = widths.reduce((sum, width) => sum + width, 0) + (widths.length - 1) * 3;
  const trimmed = text.length > inner ? `${text.slice(0, inner - 1)}…` : text;
  console.log(`│ ${trimmed.padEnd(inner)} │`);
}
