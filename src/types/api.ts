export type RunStatus = 'queued' | 'running' | 'completed' | 'failed' | 'killed';

export interface RunSummary {
  id: string;
  tool: string;
  status: RunStatus;
  exitCode: number | null;
  startedAt: string;
  finishedAt: string | null;
  binaryPath: string;
  binaryVersion: string | null;
  workdir: string;
}

export interface StartRunResponse {
  runId: string;
}

