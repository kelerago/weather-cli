import { spyOn } from "bun:test";

export interface ConsoleCapture {
  lines: string[];
  errors: string[];
  restore: () => void;
}

export function captureConsole(): ConsoleCapture {
  const lines: string[] = [];
  const errors: string[] = [];
  const logSpy = spyOn(console, "log");
  const errorSpy = spyOn(console, "error");
  logSpy.mockImplementation((...args: unknown[]) => {
    lines.push(stripAnsi(args.join(" ")));
    return undefined;
  });
  errorSpy.mockImplementation((...args: unknown[]) => {
    errors.push(stripAnsi(args.join(" ")));
    return undefined;
  });
  return {
    lines,
    errors,
    restore: () => {
      logSpy.mockRestore();
      errorSpy.mockRestore();
    },
  };
}

export interface FetchCapture {
  urls: string[];
  responses: Response[];
  restore: () => void;
}

export function captureFetch(responder: (url: string) => Response): FetchCapture {
  const urls: string[] = [];
  const responses: Response[] = [];
  const spy = spyOn(globalThis, "fetch");
  spy.mockImplementation(((input: string | URL | Request) => {
    const url = String(input);
    urls.push(url);
    const response = responder(url);
    responses.push(response);
    return Promise.resolve(response);
  }) as typeof fetch);
  return {
    urls,
    responses,
    restore: () => spy.mockRestore(),
  };
}

export function stripAnsi(text: string): string {
  return text.replaceAll(/\x1b\[[0-9;]*m/g, "");
}
