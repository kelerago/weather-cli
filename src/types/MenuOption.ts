import type { AppData } from "./AppData.ts";

export interface MenuOption {
  number: number;
  label: (data: AppData) => string;
  run?: (data: AppData) => Promise<void>;
}
