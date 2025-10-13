import type { ToolName } from '../config/tools.js';

export interface BuildArgsOptions {
  tool: ToolName;
  flags?: Record<string, unknown>;
  extra?: string[];
}

// Minimal flag normalizer per tool. Extend as needed.
export function buildArgv({ tool, flags, extra }: BuildArgsOptions): string[] {
  const argv: string[] = [];
  const f = flags ?? {};

  switch (tool) {
    case 'httpx': {
      if (f['techDetect']) argv.push('-td');
      if (f['statusCode']) argv.push('-sc');
      if (f['contentType']) argv.push('-ct');
      if (f['title']) argv.push('-title');
      if (f['screenshot']) argv.push('-ss', '-esb');
      break;
    }
    case 'katana': {
      if (f['techDetect']) argv.push('-td');
      break;
    }
    case 'naabu': {
      if (f['json'] !== false) argv.push('-j');
      if (typeof f['topPorts'] === 'string') argv.push('-tp', String(f['topPorts']));
      break;
    }
    case 'dnsx': {
      if (f['json'] !== false) argv.push('-j');
      break;
    }
    case 'shuffledns': {
      if (f['json'] !== false) argv.push('-j');
      break;
    }
    case 'asnmap': {
      if (f['json'] !== false) argv.push('-j');
      break;
    }
    case 'cdncheck': {
      if (f['json'] !== false) argv.push('-j');
      break;
    }
    case 'nuclei': {
      // Prefer JSONL
      argv.push('-jsonl');
      break;
    }
    case 'cvemap': {
      argv.push('--json');
      break;
    }
    case 'aix': {
      // pass-through via extra
      break;
    }
    case 'openrisk': {
      // default flags none
      break;
    }
  }

  if (extra?.length) argv.push(...extra);
  return argv;
}

