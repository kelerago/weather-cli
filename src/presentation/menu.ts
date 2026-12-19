import { ask } from "./input.ts";
import { showError } from "./output.ts";
import { colorize } from "../utils/colors.ts";
import { LINE_WIDTH } from "../utils/constants.ts";
import type { AppData } from "../types/AppData.ts";
import type { MenuOption } from "../types/MenuOption.ts";

export function showMenu(options: MenuOption[], data: AppData): void {
  const line = "═".repeat(LINE_WIDTH);
  const title = "WEATHER CLI";
  const padding = " ".repeat(Math.floor((LINE_WIDTH - title.length) / 2));
  console.log(colorize("cyan", line));
  console.log(`${padding}${colorize("cyan", title)}`);
  console.log(colorize("cyan", line));
  for (const option of options) {
    console.log(colorize("cyan", `  ${option.number}. ${option.label(data)}`));
  }
  console.log(colorize("cyan", line));
}

export function readOption(options: MenuOption[]): MenuOption | "invalid" | null {
  const input = ask("  Selecciona una opción: ", "cyan");
  if (input === null) return null;
  const number = Number(input.trim());
  const option = Number.isInteger(number)
    ? options.find((candidate) => candidate.number === number)
    : undefined;
  if (option) return option;
  showError("Opción inválida.");
  return "invalid";
}
