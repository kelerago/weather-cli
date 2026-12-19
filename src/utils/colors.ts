import { styleText } from "node:util";

export type Color = "cyan" | "yellow" | "green" | "red";

export function colorize(color: Color, text: string): string {
  return styleText(color, text);
}
