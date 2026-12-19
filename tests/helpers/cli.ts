export interface CliResult {
  stdout: string;
  stderr: string;
  exitCode: number;
}

export async function runCli(cwd: string, input: string, env: Record<string, string> = {}): Promise<CliResult> {
  const srcIndex = `${import.meta.dir}/../../src/index.ts`;
  const inputPath = `${cwd}/input.txt`;
  await Bun.write(inputPath, input);
  const { FORCE_COLOR: _force, NO_COLOR: _noColor, ...inherited } = process.env;
  const result = Bun.spawnSync({
    cmd: [process.execPath, srcIndex],
    cwd,
    stdin: Bun.file(inputPath),
    stdout: "pipe",
    stderr: "pipe",
    env: { ...inherited, ...env },
  });
  return {
    stdout: result.stdout.toString(),
    stderr: result.stderr.toString(),
    exitCode: result.exitCode,
  };
}
