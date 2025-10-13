import {
  mysqlTable,
  mysqlEnum,
  varchar,
  text,
  json,
  int,
  bigint,
  datetime,
  char,
  longtext,
  boolean,
  decimal,
  index
} from 'drizzle-orm/mysql-core';
import { sql } from 'drizzle-orm';

export const runs = mysqlTable('runs', {
  id: char('id', { length: 26 }).primaryKey(),
  tool: mysqlEnum('tool', ['httpx','katana','naabu','dnsx','shuffledns','asnmap','cdncheck','wappalyzer','nuclei','cvemap','aix','openrisk']).notNull(),
  command: text('command').notNull(),
  argsJson: json('args_json').$type<unknown>().notNull(),
  stdinMode: mysqlEnum('stdin_mode', ['none','pipe','file']).notNull().default('none'),
  stdinBytes: int('stdin_bytes').default(0).notNull(),
  workdir: varchar('workdir', { length: 1024 }).notNull(),
  status: mysqlEnum('status', ['queued','running','completed','failed','killed']).notNull().default('queued'),
  exitCode: int('exit_code'),
  startedAt: datetime('started_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`),
  finishedAt: datetime('finished_at', { mode: 'date' }),
  binaryPath: varchar('binary_path', { length: 1024 }).notNull(),
  binaryVersion: varchar('binary_version', { length: 1024 }),
  errorMsg: text('error_msg'),
  createdBy: varchar('created_by', { length: 255 }),
  tags: json('tags').$type<Record<string, unknown> | null>().default(null)
}, (table) => ({
  statusIdx: index('idx_runs_status').on(table.status),
  startedIdx: index('idx_runs_started_at').on(table.startedAt),
}));

export const runStreamChunks = mysqlTable('run_stream_chunks', {
  id: bigint('id', { mode: 'bigint' }).primaryKey().autoincrement(),
  runId: char('run_id', { length: 26 }).notNull().references(() => runs.id, { onDelete: 'cascade' }),
  seq: bigint('seq', { mode: 'bigint' }).notNull(),
  stream: mysqlEnum('stream', ['stdout','stderr']).notNull(),
  data: longtext('data').notNull(),
  createdAt: datetime('created_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  runIdx: index('idx_rschunks_run').on(table.runId),
  runSeqIdx: index('idx_rschunks_run_seq').on(table.runId, table.seq),
}));

export const runArtifacts = mysqlTable('run_artifacts', {
  id: bigint('id', { mode: 'bigint' }).primaryKey().autoincrement(),
  runId: char('run_id', { length: 26 }).notNull().references(() => runs.id, { onDelete: 'cascade' }),
  kind: mysqlEnum('kind', ['file','jsonl','screenshot','report','other']).notNull(),
  name: varchar('name', { length: 512 }).notNull(),
  path: varchar('path', { length: 2048 }).notNull(),
  bytes: int('bytes').notNull().default(0),
  sha256: char('sha256', { length: 64 }).notNull(),
  meta: json('meta').$type<unknown>(),
  createdAt: datetime('created_at', { mode: 'date' }).notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  runIdx: index('idx_artifacts_run').on(table.runId),
}));

export const runInputs = mysqlTable('run_inputs', {
  id: bigint('id', { mode: 'bigint' }).primaryKey().autoincrement(),
  runId: char('run_id', { length: 26 }).notNull().references(() => runs.id, { onDelete: 'cascade' }),
  kind: mysqlEnum('kind', ['text','file','list','stdin']).notNull(),
  valueText: longtext('value_text'),
  path: varchar('path', { length: 2048 }),
  sha256: char('sha256', { length: 64 }),
  meta: json('meta').$type<unknown>(),
}, (table) => ({
  runIdx: index('idx_inputs_run').on(table.runId),
}));

// Tool specific tables
export const httpxResults = mysqlTable('httpx_results', {
  id: bigint('id', { mode: 'bigint' }).primaryKey().autoincrement(),
  runId: char('run_id', { length: 26 }).notNull().references(() => runs.id, { onDelete: 'cascade' }),
  input: varchar('input', { length: 1024 }).notNull(),
  url: text('url'),
  host: varchar('host', { length: 512 }),
  scheme: varchar('scheme', { length: 32 }),
  ip: varchar('ip', { length: 128 }),
  port: int('port'),
  statusCode: int('status_code'),
  title: text('title'),
  contentType: varchar('content_type', { length: 256 }),
  contentLength: int('content_length'),
  webserver: varchar('webserver', { length: 256 }),
  method: varchar('method', { length: 16 }),
  tech: json('tech').$type<unknown>(),
  cdn: varchar('cdn', { length: 128 }),
  asn: varchar('asn', { length: 128 }),
  jarm: varchar('jarm', { length: 128 }),
  tlsSubject: json('tls_subject').$type<unknown>(),
  tlsIssuer: json('tls_issuer').$type<unknown>(),
  dnsNames: json('dns_names').$type<unknown>(),
  faviconMmh3: varchar('favicon_mmh3', { length: 64 }),
  bodyHash: json('body_hash').$type<unknown>(),
  headerHash: varchar('header_hash', { length: 128 }),
  responseTimeMs: int('response_time_ms'),
  words: int('words'),
  lines: int('lines'),
  redirectChain: json('redirect_chain').$type<unknown>(),
  websocket: boolean('websocket'),
  http2: boolean('http2'),
  pipeline: boolean('pipeline'),
  vhost: boolean('vhost'),
  screenshotPath: varchar('screenshot_path', { length: 2048 }),
  raw: json('raw').$type<unknown>(),
}, (table) => ({
  runIdx: index('idx_httpx_run').on(table.runId),
  hostIdx: index('idx_httpx_host').on(table.host),
  urlIdx: index('idx_httpx_url').on(table.url),
  statusIdx: index('idx_httpx_status').on(table.statusCode),
}));

export const katanaEndpoints = mysqlTable('katana_endpoints', {
  id: bigint('id', { mode: 'bigint' }).primaryKey().autoincrement(),
  runId: char('run_id', { length: 26 }).notNull().references(() => runs.id, { onDelete: 'cascade' }),
  url: text('url'),
  sourceUrl: text('source_url'),
  depth: int('depth'),
  method: varchar('method', { length: 16 }),
  statusCode: int('status_code'),
  contentType: varchar('content_type', { length: 256 }),
  tech: json('tech').$type<unknown>(),
  xhr: json('xhr').$type<unknown>(),
  forms: json('forms').$type<unknown>(),
  outOfScope: boolean('out_of_scope'),
  raw: json('raw').$type<unknown>(),
}, (table) => ({
  runIdx: index('idx_katana_run').on(table.runId),
  urlIdx: index('idx_katana_url').on(table.url),
  statusIdx: index('idx_katana_status').on(table.statusCode),
}));

export const naabuOpenPorts = mysqlTable('naabu_open_ports', {
  id: bigint('id', { mode: 'bigint' }).primaryKey().autoincrement(),
  runId: char('run_id', { length: 26 }).notNull().references(() => runs.id, { onDelete: 'cascade' }),
  host: varchar('host', { length: 512 }),
  ip: varchar('ip', { length: 128 }),
  port: int('port'),
  proto: varchar('proto', { length: 16 }),
  source: mysqlEnum('naabu_source', ['active','passive']),
  scanType: varchar('scan_type', { length: 64 }),
  raw: json('raw').$type<unknown>(),
}, (table) => ({
  runIdx: index('idx_naabu_run').on(table.runId),
  hostIdx: index('idx_naabu_host').on(table.host),
  ipIdx: index('idx_naabu_ip').on(table.ip),
  portIdx: index('idx_naabu_port').on(table.port),
}));

export const dnsxRecords = mysqlTable('dnsx_records', {
  id: bigint('id', { mode: 'bigint' }).primaryKey().autoincrement(),
  runId: char('run_id', { length: 26 }).notNull().references(() => runs.id, { onDelete: 'cascade' }),
  qname: varchar('qname', { length: 512 }),
  qtype: varchar('qtype', { length: 32 }),
  rcode: varchar('rcode', { length: 32 }),
  answers: json('answers').$type<unknown>(),
  asn: json('asn').$type<unknown>(),
  cdn: varchar('cdn', { length: 128 }),
  raw: json('raw').$type<unknown>(),
}, (table) => ({
  runIdx: index('idx_dnsx_run').on(table.runId),
  qnameIdx: index('idx_dnsx_qname').on(table.qname),
  qtypeIdx: index('idx_dnsx_qtype').on(table.qtype),
}));

export const shufflednsSubdomains = mysqlTable('shuffledns_subdomains', {
  id: bigint('id', { mode: 'bigint' }).primaryKey().autoincrement(),
  runId: char('run_id', { length: 26 }).notNull().references(() => runs.id, { onDelete: 'cascade' }),
  domain: varchar('domain', { length: 512 }),
  subdomain: varchar('subdomain', { length: 512 }),
  ip: varchar('ip', { length: 128 }),
  mode: mysqlEnum('mode', ['bruteforce','resolve','filter']),
  wildcardDetected: boolean('wildcard_detected'),
  raw: json('raw').$type<unknown>(),
}, (table) => ({
  runIdx: index('idx_shuffledns_run').on(table.runId),
  domainIdx: index('idx_shuffledns_domain').on(table.domain),
  subIdx: index('idx_shuffledns_subdomain').on(table.subdomain),
}));

export const asnmapResults = mysqlTable('asnmap_results', {
  id: bigint('id', { mode: 'bigint' }).primaryKey().autoincrement(),
  runId: char('run_id', { length: 26 }).notNull().references(() => runs.id, { onDelete: 'cascade' }),
  timestamp: datetime('timestamp', { mode: 'date' }),
  input: varchar('input', { length: 512 }),
  asNumber: varchar('as_number', { length: 64 }),
  asName: varchar('as_name', { length: 512 }),
  asCountry: varchar('as_country', { length: 64 }),
  asRanges: json('as_ranges').$type<unknown>(),
  raw: json('raw').$type<unknown>(),
}, (table) => ({
  runIdx: index('idx_asnmap_run').on(table.runId),
  inputIdx: index('idx_asnmap_input').on(table.input),
  asnIdx: index('idx_asnmap_asn').on(table.asNumber),
}));

export const cdncheckResults = mysqlTable('cdncheck_results', {
  id: bigint('id', { mode: 'bigint' }).primaryKey().autoincrement(),
  runId: char('run_id', { length: 26 }).notNull().references(() => runs.id, { onDelete: 'cascade' }),
  input: varchar('input', { length: 512 }),
  kind: mysqlEnum('kind', ['cdn','cloud','waf']),
  provider: varchar('provider', { length: 256 }),
  matched: boolean('matched'),
  raw: json('raw').$type<unknown>(),
}, (table) => ({
  runIdx: index('idx_cdncheck_run').on(table.runId),
  inputIdx: index('idx_cdncheck_input').on(table.input),
}));

export const wappalyzerFingerprints = mysqlTable('wappalyzer_fingerprints', {
  id: bigint('id', { mode: 'bigint' }).primaryKey().autoincrement(),
  runId: char('run_id', { length: 26 }).notNull().references(() => runs.id, { onDelete: 'cascade' }),
  url: text('url'),
  technology: varchar('technology', { length: 256 }),
  version: varchar('version', { length: 128 }),
  category: varchar('category', { length: 256 }),
  source: mysqlEnum('source', ['httpx','katana','direct']),
  raw: json('raw').$type<unknown>(),
}, (table) => ({
  runIdx: index('idx_wappalyzer_run').on(table.runId),
  urlIdx: index('idx_wappalyzer_url').on(table.url),
  techIdx: index('idx_wappalyzer_tech').on(table.technology),
}));

export const nucleiFindings = mysqlTable('nuclei_findings', {
  id: bigint('id', { mode: 'bigint' }).primaryKey().autoincrement(),
  runId: char('run_id', { length: 26 }).notNull().references(() => runs.id, { onDelete: 'cascade' }),
  templateId: varchar('template_id', { length: 256 }),
  templateName: varchar('template_name', { length: 512 }),
  severity: varchar('severity', { length: 64 }),
  matchedAt: text('matched_at'),
  host: varchar('host', { length: 512 }),
  ip: varchar('ip', { length: 128 }),
  port: int('port'),
  tags: json('tags').$type<unknown>(),
  cwe: json('cwe').$type<unknown>(),
  cvss: json('cvss').$type<unknown>(),
  references: json('references').$type<unknown>(),
  raw: json('raw').$type<unknown>(),
}, (table) => ({
  runIdx: index('idx_nuclei_run').on(table.runId),
  hostIdx: index('idx_nuclei_host').on(table.host),
  severityIdx: index('idx_nuclei_severity').on(table.severity),
  templateIdx: index('idx_nuclei_template').on(table.templateId),
}));

export const cvemapResults = mysqlTable('cvemap_results', {
  id: bigint('id', { mode: 'bigint' }).primaryKey().autoincrement(),
  runId: char('run_id', { length: 26 }).notNull().references(() => runs.id, { onDelete: 'cascade' }),
  query: text('query'),
  cveId: varchar('cve_id', { length: 64 }),
  severity: varchar('severity', { length: 64 }),
  cvss: decimal('cvss', { precision: 3, scale: 1 }),
  affectedProducts: json('affected_products').$type<unknown>(),
  references: json('references').$type<unknown>(),
  raw: json('raw').$type<unknown>(),
}, (table) => ({
  runIdx: index('idx_cvemap_run').on(table.runId),
  cveIdx: index('idx_cvemap_cve').on(table.cveId),
  severityIdx: index('idx_cvemap_severity').on(table.severity),
}));

export const aixRunsDetail = mysqlTable('aix_runs_detail', {
  id: bigint('id', { mode: 'bigint' }).primaryKey().autoincrement(),
  runId: char('run_id', { length: 26 }).notNull().references(() => runs.id, { onDelete: 'cascade' }),
  prompt: longtext('prompt'),
  model: varchar('model', { length: 128 }),
  provider: varchar('provider', { length: 128 }),
  response: longtext('response'),
  tokensUsed: int('tokens_used'),
  raw: json('raw').$type<unknown>(),
}, (table) => ({
  runIdx: index('idx_aix_run').on(table.runId),
}));

export const openriskScores = mysqlTable('openrisk_scores', {
  id: bigint('id', { mode: 'bigint' }).primaryKey().autoincrement(),
  runId: char('run_id', { length: 26 }).notNull().references(() => runs.id, { onDelete: 'cascade' }),
  inputs: json('inputs').$type<unknown>(),
  riskScore: int('risk_score'),
  summary: longtext('summary'),
  raw: json('raw').$type<unknown>(),
}, (table) => ({
  runIdx: index('idx_openrisk_run').on(table.runId),
}));
