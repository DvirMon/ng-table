export interface LogEntry {
  id: number;
  message: string;
}

export const LOGS: LogEntry[] = Array.from({ length: 45 }, (_, i) => ({
  id: i + 1,
  message: `Entry ${i + 1}`,
}));
