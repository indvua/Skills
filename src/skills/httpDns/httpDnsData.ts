import type { SkillSeedItem } from '../../core/types';

export type RequestHop = 'CLIENT' | 'DNS' | 'EDGE' | 'ORIGIN';

export interface DiagSpec {
  itemId: string;
  kind: 'HTTP' | 'DNS';
  code: string;
  title: string;
  hop: RequestHop;
  symptom: string;
  sampleWire: string;
  fix: string;
  distractors: string[];
}

export const DIAG_SPECS: DiagSpec[] = [
  {
    itemId: 'http-301',
    kind: 'HTTP',
    code: '301',
    title: 'Moved Permanently',
    hop: 'EDGE',
    symptom: 'Browser automatically jumps from http:// to https:// or old URL to new canonical URL.',
    sampleWire: 'HTTP/1.1 301 Moved Permanently\nLocation: https://example.com/',
    fix: 'Update bookmarks/links to the new canonical URL; check redirect loops.',
    distractors: ['404', '502', '403'],
  },
  {
    itemId: 'http-401',
    kind: 'HTTP',
    code: '401',
    title: 'Unauthorized',
    hop: 'EDGE',
    symptom: 'API rejects request because the Bearer token or API key is missing or expired.',
    sampleWire: 'HTTP/1.1 401 Unauthorized\nWWW-Authenticate: Bearer',
    fix: 'Attach valid Authorization credentials or refresh expired session token.',
    distractors: ['403', '429', '502'],
  },
  {
    itemId: 'http-403',
    kind: 'HTTP',
    code: '403',
    title: 'Forbidden',
    hop: 'ORIGIN',
    symptom: 'User is authenticated, but WAF, role policy, or file permissions deny access.',
    sampleWire: 'HTTP/1.1 403 Forbidden\nX-Reason: insufficient_scope',
    fix: 'Check IAM role, IP allowlist, or Nginx/Unix file permissions.',
    distractors: ['401', '404', '504'],
  },
  {
    itemId: 'http-404',
    kind: 'HTTP',
    code: '404',
    title: 'Not Found',
    hop: 'ORIGIN',
    symptom: 'Server is reachable, but the requested route, endpoint, or static asset does not exist.',
    sampleWire: 'HTTP/1.1 404 Not Found\nContent-Type: application/json',
    fix: 'Verify route spelling, deploy artifact path, or SPA fallback rule.',
    distractors: ['301', '403', '502'],
  },
  {
    itemId: 'http-429',
    kind: 'HTTP',
    code: '429',
    title: 'Too Many Requests',
    hop: 'EDGE',
    symptom: 'Client script bursts past API rate limit and gets throttled with Retry-After.',
    sampleWire: 'HTTP/1.1 429 Too Many Requests\nRetry-After: 30',
    fix: 'Implement exponential backoff and honor the Retry-After header.',
    distractors: ['504', '502', '401'],
  },
  {
    itemId: 'http-502',
    kind: 'HTTP',
    code: '502',
    title: 'Bad Gateway',
    hop: 'EDGE',
    symptom: 'Reverse proxy (Nginx/Cloudflare) reached upstream, but upstream crashed or sent invalid response.',
    sampleWire: 'HTTP/1.1 502 Bad Gateway\nX-Proxy: upstream_reset',
    fix: 'Check if backend app process crashed or is listening on the wrong port.',
    distractors: ['504', '404', '429'],
  },
  {
    itemId: 'http-504',
    kind: 'HTTP',
    code: '504',
    title: 'Gateway Timeout',
    hop: 'ORIGIN',
    symptom: 'Proxy waited for upstream backend to respond, but a slow DB query exceeded timeout.',
    sampleWire: 'HTTP/1.1 504 Gateway Timeout\nX-Upstream-Wait: 60.0s',
    fix: 'Optimize slow upstream query, increase proxy timeout, or move work async.',
    distractors: ['502', '429', '408'],
  },
  {
    itemId: 'dns-a',
    kind: 'DNS',
    code: 'A',
    title: 'IPv4 Address Record',
    hop: 'DNS',
    symptom: 'Domain name fails to resolve to the server IPv4 address (e.g. 203.0.113.10).',
    sampleWire: 'api.example.com.  300  IN  A  203.0.113.10',
    fix: 'Point the A record to the correct IPv4 address of your load balancer or host.',
    distractors: ['CNAME', 'MX', 'TXT'],
  },
  {
    itemId: 'dns-cname',
    kind: 'DNS',
    code: 'CNAME',
    title: 'Canonical Name Alias',
    hop: 'DNS',
    symptom: 'www subdomain needs to alias another hostname (e.g. app.pages.dev) instead of a raw IP.',
    sampleWire: 'www.example.com.  300  IN  CNAME  edge.provider.net.',
    fix: 'Set CNAME target to the provider hostname (never use CNAME on root apex).',
    distractors: ['A', 'NS', 'MX'],
  },
  {
    itemId: 'dns-mx',
    kind: 'DNS',
    code: 'MX',
    title: 'Mail Exchanger',
    hop: 'DNS',
    symptom: 'Website loads fine, but inbound emails to @yourdomain.com bounce as undeliverable.',
    sampleWire: 'example.com.  3600  IN  MX  10 mail.protonmail.ch.',
    fix: 'Configure MX records with priority pointing to your mail provider.',
    distractors: ['TXT', 'A', 'CNAME'],
  },
  {
    itemId: 'dns-txt',
    kind: 'DNS',
    code: 'TXT',
    title: 'Text / SPF / Verification',
    hop: 'DNS',
    symptom: 'Outbound emails land in spam (missing SPF/DKIM) or domain ownership check fails.',
    sampleWire: 'example.com.  300  IN  TXT  "v=spf1 include:_spf.google.com ~all"',
    fix: 'Publish the exact TXT string for SPF, DKIM, or DNS challenge verification.',
    distractors: ['MX', 'NS', 'A'],
  },
  {
    itemId: 'dns-ns',
    kind: 'DNS',
    code: 'NS',
    title: 'Nameserver Delegation',
    hop: 'DNS',
    symptom: 'DNS edits in your new provider dashboard have zero effect because registrar still delegates elsewhere.',
    sampleWire: 'example.com.  86400  IN  NS  ns1.cloudflare.com.',
    fix: 'Update authoritative NS records at your domain registrar.',
    distractors: ['A', 'CNAME', 'TXT'],
  },
];

export function diagFromItemId(itemId: string): DiagSpec {
  return DIAG_SPECS.find((d) => d.itemId === itemId) ?? DIAG_SPECS[0];
}

export function createHttpDnsSeedItems(): SkillSeedItem[] {
  return DIAG_SPECS.map((d) => ({ itemId: d.itemId, label: `${d.kind} ${d.code}` }));
}
