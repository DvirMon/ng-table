/** Reads `--cwd <dir>` or `--cwd=<dir>`; any other argument is ignored. */
export function parseCwd(args: string[], fallback: string): string {
  for (const [index, arg] of args.entries()) {
    if (arg.startsWith('--cwd=')) return arg.slice('--cwd='.length) || fallback;
    if (arg === '--cwd') return args[index + 1] ?? fallback;
  }
  return fallback;
}
