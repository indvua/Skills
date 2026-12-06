import type { SkillSeedItem } from '../../core/types';

export type UrlSegmentRole = 'protocol' | 'subdomain' | 'root' | 'tld' | 'path';

export interface UrlSegment {
  role: UrlSegmentRole;
  text: string;
  label: string;
}

export interface UrlCase {
  itemId: string;
  segments: UrlSegment[];
  dangerRole: UrlSegmentRole;
  explanation: string;
}

export const URL_CASES: readonly UrlCase[] = [
  {
    itemId: 'url_sub_paypal',
    segments: [
      { role: 'protocol', text: 'https://', label: 'PROTOCOL' },
      { role: 'subdomain', text: 'paypal.com.', label: 'SUBDOMAIN' },
      { role: 'root', text: 'account-check', label: 'ROOT DOMAIN' },
      { role: 'tld', text: '.net', label: 'TLD' },
      { role: 'path', text: '/login', label: 'PATH' },
    ],
    dangerRole: 'subdomain',
    explanation:
      'DECOY SUBDOMAIN: "paypal.com." is just a subdomain; the real owner is account-check.net.',
  },
  {
    itemId: 'url_typo_microsoft',
    segments: [
      { role: 'protocol', text: 'https://', label: 'PROTOCOL' },
      { role: 'subdomain', text: 'support.', label: 'SUBDOMAIN' },
      { role: 'root', text: 'micros0ft', label: 'ROOT DOMAIN' },
      { role: 'tld', text: '.com', label: 'TLD' },
      { role: 'path', text: '/reset', label: 'PATH' },
    ],
    dangerRole: 'root',
    explanation:
      'TYPOSQUATTING: Zero "0" replaces "o" in micros0ft.com.',
  },
  {
    itemId: 'url_http_bank',
    segments: [
      { role: 'protocol', text: 'http://', label: 'PROTOCOL' },
      { role: 'subdomain', text: 'secure.', label: 'SUBDOMAIN' },
      { role: 'root', text: 'mybank', label: 'ROOT DOMAIN' },
      { role: 'tld', text: '.com', label: 'TLD' },
      { role: 'path', text: '/signin', label: 'PATH' },
    ],
    dangerRole: 'protocol',
    explanation:
      'UNENCRYPTED HTTP: Login pages without https:// expose credentials in transit.',
  },
  {
    itemId: 'url_redirect_shop',
    segments: [
      { role: 'protocol', text: 'https://', label: 'PROTOCOL' },
      { role: 'subdomain', text: 'shop.', label: 'SUBDOMAIN' },
      { role: 'root', text: 'amazon', label: 'ROOT DOMAIN' },
      { role: 'tld', text: '.com', label: 'TLD' },
      { role: 'path', text: '/go?next=evil.xyz', label: 'PATH/QUERY' },
    ],
    dangerRole: 'path',
    explanation:
      'OPEN REDIRECT: Query parameter ?next=evil.xyz bounces you off-site after click.',
  },
  {
    itemId: 'url_sub_google',
    segments: [
      { role: 'protocol', text: 'https://', label: 'PROTOCOL' },
      { role: 'subdomain', text: 'drive.google.com.', label: 'SUBDOMAIN' },
      { role: 'root', text: 'share-doc', label: 'ROOT DOMAIN' },
      { role: 'tld', text: '.info', label: 'TLD' },
      { role: 'path', text: '/open', label: 'PATH' },
    ],
    dangerRole: 'subdomain',
    explanation:
      'DECOY SUBDOMAIN: Real domain is share-doc.info, not google.com.',
  },
  {
    itemId: 'url_typo_apple',
    segments: [
      { role: 'protocol', text: 'https://', label: 'PROTOCOL' },
      { role: 'subdomain', text: 'id.', label: 'SUBDOMAIN' },
      { role: 'root', text: 'app1e-support', label: 'ROOT DOMAIN' },
      { role: 'tld', text: '.com', label: 'TLD' },
      { role: 'path', text: '/unlock', label: 'PATH' },
    ],
    dangerRole: 'root',
    explanation:
      'LOOKALIKE DOMAIN: Digit "1" used in app1e-support.com instead of apple.com.',
  },
];

export function createUrlXraySeedItems(): SkillSeedItem[] {
  return URL_CASES.map((c) => ({
    itemId: c.itemId,
    label: c.segments.map((s) => s.text).join(''),
  }));
}

export function urlCaseFromItemId(itemId: string): UrlCase {
  return URL_CASES.find((c) => c.itemId === itemId) ?? URL_CASES[0];
}
