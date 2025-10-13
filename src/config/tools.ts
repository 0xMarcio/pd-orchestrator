import { access } from 'node:fs/promises';
import { constants } from 'node:fs';
import { resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

export type ToolName =
  | 'httpx'
  | 'katana'
  | 'naabu'
  | 'dnsx'
  | 'shuffledns'
  | 'asnmap'
  | 'cdncheck'
  | 'wappalyzer'
  | 'nuclei'
  | 'cvemap'
  | 'aix'
  | 'openrisk';

export interface ToolConfig {
  name: ToolName;
  binary: string; // name or absolute path
  defaultArgs: string[]; // encourage JSON/JSONL output where supported
  versionFlag?: string; // default: -version
}

export const TOOL_CONFIG: Record<ToolName, ToolConfig> = {
  httpx: { name: 'httpx', binary: 'httpx', defaultArgs: [], versionFlag: '-version' },
  katana: { name: 'katana', binary: 'katana', defaultArgs: [], versionFlag: '-version' },
  naabu: { name: 'naabu', binary: 'naabu', defaultArgs: ['-j'], versionFlag: '-version' },
  dnsx: { name: 'dnsx', binary: 'dnsx', defaultArgs: ['-j'], versionFlag: '-version' },
  shuffledns: { name: 'shuffledns', binary: 'shuffledns', defaultArgs: ['-j'], versionFlag: '-version' },
  asnmap: { name: 'asnmap', binary: 'asnmap', defaultArgs: ['-j'], versionFlag: '-version' },
  cdncheck: { name: 'cdncheck', binary: 'cdncheck', defaultArgs: ['-j'], versionFlag: '-version' },
  wappalyzer: { name: 'wappalyzer', binary: 'wappalyzergo', defaultArgs: [], versionFlag: '-version' },
  nuclei: { name: 'nuclei', binary: 'nuclei', defaultArgs: ['-jsonl'], versionFlag: '-version' },
  cvemap: { name: 'cvemap', binary: 'cvemap', defaultArgs: ['--json'], versionFlag: '--version' },
  aix: { name: 'aix', binary: 'aix', defaultArgs: [], versionFlag: '-version' },
  openrisk: { name: 'openrisk', binary: 'openrisk', defaultArgs: [], versionFlag: '-version' }
};

export async function resolveBinary(bin: string): Promise<string | null> {
  // absolute path
  if (bin.startsWith('/') || bin.startsWith('./') || bin.startsWith('../')) {
    try {
      await access(bin, constants.X_OK);
      return resolve(bin);
    } catch {
      return null;
    }
  }
  // look up in PATH via `command -v`
  const res = spawnSync('bash', ['-lc', `command -v ${bin}`], { encoding: 'utf8' });
  const out = (res.stdout || '').trim();
  if (res.status === 0 && out) return out;
  // explicit fallback to common PD install dir if provided by user
  const fallbackDir = process.env.PD_BIN_DIR || '/Users/marc/go/bin';
  try {
    const candidate = resolve(`${fallbackDir}/${bin}`);
    await access(candidate, constants.X_OK);
    return candidate;
  } catch {}
  return null;
}

export function detectVersion(binaryPath: string, versionFlag?: string): string | null {
  const argsList = [versionFlag ?? '-version', '--version', 'version'];
  for (const flag of argsList) {
    const res = spawnSync(binaryPath, [flag], { encoding: 'utf8' });
    const text = (res.stdout || res.stderr || '').trim();
    if (res.status === 0 && text) return text.split('\n')[0] ?? null;
  }
  return null;
}
