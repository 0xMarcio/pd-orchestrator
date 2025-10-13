import { type ToolName } from '../config/tools.js';

export type ParsedLine = { table: string; row: Record<string, unknown> } | null;

export function detectJson(line: string): any | null {
  const t = line.trim();
  if (!t) return null;
  const first = t[0];
  if (first !== '{' && first !== '[') return null;
  try {
    return JSON.parse(t);
  } catch {
    return null;
  }
}

export function parseToolJson(tool: ToolName, obj: any): ParsedLine {
  switch (tool) {
    case 'shuffledns': {
      const row = {
        domain: obj.domain ?? obj.root_domain ?? null,
        subdomain: obj.subdomain ?? obj.host ?? obj.name ?? null,
        ip: obj.ip ?? obj.address ?? null,
        mode: obj.mode ?? null,
        wildcardDetected: obj.wildcard ?? obj.wildcard_detected ?? null,
        raw: obj,
      };
      return { table: 'shuffledns_subdomains', row };
    }
    case 'naabu': {
      // Typical: {"host":"scanme.sh","ip":"45.33.32.156","port":22,"scheme":"tcp","service":"ssh"}
      const row = {
        host: obj.host ?? null,
        ip: obj.ip ?? null,
        port: obj.port ?? null,
        proto: obj.scheme ?? obj.proto ?? null,
        source: obj.source ?? null,
        scanType: obj.scan_type ?? obj.scanType ?? null,
        raw: obj,
      } as Record<string, unknown>;
      return { table: 'naabu_open_ports', row };
    }
    case 'dnsx': {
      const row = {
        qname: obj.host ?? obj.name ?? null,
        qtype: obj.type ?? null,
        rcode: obj.rcode ?? null,
        answers: obj.answers ?? obj.answer ?? null,
        asn: obj.asn ?? null,
        cdn: obj.cdn ?? null,
        raw: obj,
      };
      return { table: 'dnsx_records', row };
    }
    case 'asnmap': {
      const row = {
        timestamp: obj.timestamp ? new Date(obj.timestamp) : null,
        input: obj.input ?? null,
        asNumber: obj.as_number ?? obj.asn ?? null,
        asName: obj.as_name ?? null,
        asCountry: obj.as_country ?? null,
        asRanges: obj.as_range ?? obj.as_ranges ?? obj.ranges ?? null,
        raw: obj,
      };
      return { table: 'asnmap_results', row };
    }
    case 'cdncheck': {
      const row = {
        input: obj.input ?? obj.host ?? obj.ip ?? null,
        kind: obj.kind ?? obj.classification ?? null,
        provider: obj.provider ?? obj.name ?? null,
        matched: obj.matched ?? obj.match ?? null,
        raw: obj,
      };
      return { table: 'cdncheck_results', row };
    }
    case 'katana': {
      const row = {
        url: obj.url ?? null,
        sourceUrl: obj.source ?? obj.source_url ?? null,
        depth: obj.depth ?? null,
        method: obj.method ?? null,
        statusCode: obj.status_code ?? obj.status ?? null,
        contentType: obj.content_type ?? null,
        tech: obj.tech ?? obj.technologies ?? null,
        xhr: obj.xhr ?? null,
        forms: obj.forms ?? null,
        outOfScope: obj.out_of_scope ?? obj.outOfScope ?? null,
        raw: obj,
      };
      return { table: 'katana_endpoints', row };
    }
    case 'httpx': {
      const row = {
        input: obj.input ?? obj.host ?? obj.url ?? null,
        url: obj.url ?? null,
        host: obj.host ?? null,
        scheme: obj.scheme ?? null,
        ip: obj.ip ?? null,
        port: obj.port ?? null,
        statusCode: obj.status_code ?? obj.status ?? null,
        title: obj.title ?? null,
        contentType: obj.content_type ?? null,
        contentLength: obj.content_length ?? null,
        webserver: obj.webserver ?? obj.server ?? null,
        method: obj.method ?? null,
        tech: obj.tech ?? obj.technologies ?? null,
        cdn: obj.cdn ?? null,
        asn: obj.asn ?? null,
        jarm: obj.jarm ?? null,
        tlsSubject: obj.tls_subject ?? null,
        tlsIssuer: obj.tls_issuer ?? null,
        dnsNames: obj.dns_names ?? null,
        faviconMmh3: obj.favicon_mmh3 ?? null,
        bodyHash: obj.body_hash ?? null,
        headerHash: obj.header_hash ?? null,
        responseTimeMs: obj.response_time ?? obj.response_time_ms ?? null,
        words: obj.words ?? null,
        lines: obj.lines ?? null,
        redirectChain: obj.redirect_chain ?? null,
        websocket: obj.websocket ?? null,
        http2: obj.http2 ?? null,
        pipeline: obj.pipeline ?? null,
        vhost: obj.vhost ?? null,
        screenshotPath: obj.screenshot_path ?? obj.screenshotPath ?? null,
        raw: obj,
      };
      return { table: 'httpx_results', row };
    }
    case 'nuclei': {
      const row = {
        templateId: obj.templateID ?? obj.template_id ?? null,
        templateName: obj.info?.name ?? obj.template_name ?? null,
        severity: obj.info?.severity ?? obj.severity ?? null,
        matchedAt: obj.matched ?? obj.matched_at ?? null,
        host: obj.host ?? null,
        ip: obj.ip ?? null,
        port: obj.port ?? null,
        tags: obj.info?.tags ?? obj.tags ?? null,
        cwe: obj.info?.classification?.cwe_id ?? obj.cwe ?? null,
        cvss: obj.info?.classification?.cvss_metrics ?? obj.cvss ?? null,
        references: obj.info?.reference ?? obj.references ?? null,
        raw: obj,
      };
      return { table: 'nuclei_findings', row };
    }
    case 'cvemap': {
      const row = {
        query: obj.query ?? null,
        cveId: obj.id ?? obj.cve_id ?? null,
        severity: obj.severity ?? null,
        cvss: obj.cvss ?? obj.score ?? null,
        affectedProducts: obj.affected ?? null,
        references: obj.references ?? obj.refs ?? null,
        raw: obj,
      };
      return { table: 'cvemap_results', row };
    }
    case 'aix': {
      const row = {
        prompt: obj.prompt ?? null,
        model: obj.model ?? null,
        provider: obj.provider ?? null,
        response: obj.response ?? obj.output ?? null,
        tokensUsed: obj.tokens ?? null,
        raw: obj,
      };
      return { table: 'aix_runs_detail', row };
    }
    case 'openrisk': {
      const row = {
        inputs: obj.inputs ?? null,
        riskScore: obj.risk_score ?? obj.score ?? null,
        summary: obj.summary ?? obj.reason ?? null,
        raw: obj,
      };
      return { table: 'openrisk_scores', row };
    }
    default:
      return null;
  }
}
