import { z } from 'zod';

export const zStartRun = z.object({
  tool: z.enum([
    'httpx','katana','naabu','dnsx','shuffledns','asnmap','cdncheck','wappalyzer','nuclei','cvemap','aix','openrisk'
  ]),
  argv: z.array(z.string()).optional(),
  input: z
    .object({
      text: z.string().optional(),
      list: z.array(z.string()).optional(),
      file: z.string().optional(),
    })
    .optional(),
  options: z
    .object({
      workdir: z.string().optional(),
      env: z.record(z.string()).optional(),
      createdBy: z.string().optional(),
      tags: z.record(z.any()).optional(),
    })
    .optional(),
});

export type StartRunBody = z.infer<typeof zStartRun>;

export const zStartHttpx = z.object({
  targets: z.array(z.string()),
  flags: z
    .object({
      techDetect: z.boolean().optional(),
      statusCode: z.boolean().optional(),
      contentType: z.boolean().optional(),
      title: z.boolean().optional(),
      screenshot: z.boolean().optional(),
    })
    .optional(),
  extra: z.array(z.string()).optional(),
});
export type StartHttpxBody = z.infer<typeof zStartHttpx>;

export const zStartNaabu = z.object({
  hosts: z.array(z.string()),
  flags: z.object({ json: z.boolean().optional(), topPorts: z.string().optional() }).optional(),
  extra: z.array(z.string()).optional(),
});
export type StartNaabuBody = z.infer<typeof zStartNaabu>;

export const zStartKatana = z.object({
  urls: z.array(z.string()),
  flags: z.object({ techDetect: z.boolean().optional() }).optional(),
  extra: z.array(z.string()).optional(),
});
export type StartKatanaBody = z.infer<typeof zStartKatana>;

export const zStartDnsx = z.object({
  domains: z.array(z.string()).optional(),
  list: z.array(z.string()).optional(),
  flags: z.object({ json: z.boolean().optional() }).optional(),
  extra: z.array(z.string()).optional(),
});
export type StartDnsxBody = z.infer<typeof zStartDnsx>;

export const zStartShuffledns = z.object({
  domain: z.string(),
  wordlist: z.string().optional(),
  resolvers: z.string().optional(),
  mode: z.enum(['bruteforce','resolve','filter']).optional(),
  flags: z.object({ json: z.boolean().optional() }).optional(),
  extra: z.array(z.string()).optional(),
});
export type StartShufflednsBody = z.infer<typeof zStartShuffledns>;

export const zStartAsnmap = z.object({
  input: z.union([z.array(z.string()), z.object({ asn: z.array(z.string()).optional(), ip: z.array(z.string()).optional(), domain: z.array(z.string()).optional(), org: z.array(z.string()).optional() })]),
  json: z.boolean().optional(),
});
export type StartAsnmapBody = z.infer<typeof zStartAsnmap>;

export const zStartCdncheck = z.object({
  input: z.array(z.string()),
  json: z.boolean().optional(),
});
export type StartCdncheckBody = z.infer<typeof zStartCdncheck>;

export const zStartNuclei = z.object({
  targets: z.array(z.string()).optional(),
  file: z.string().optional(),
  templates: z.array(z.string()).optional(),
  severity: z.array(z.string()).optional(),
  extra: z.array(z.string()).optional(),
});
export type StartNucleiBody = z.infer<typeof zStartNuclei>;

export const zStartCvemap = z.object({
  query: z.string(),
  json: z.boolean().optional(),
  detailed: z.boolean().optional(),
});
export type StartCvemapBody = z.infer<typeof zStartCvemap>;

export const zStartAix = z.object({
  prompt: z.string(),
  model: z.string().optional(),
  provider: z.string().optional(),
  extra: z.array(z.string()).optional(),
});
export type StartAixBody = z.infer<typeof zStartAix>;

export const zStartOpenrisk = z.object({
  nucleiFiles: z.array(z.string()),
});
export type StartOpenriskBody = z.infer<typeof zStartOpenrisk>;
