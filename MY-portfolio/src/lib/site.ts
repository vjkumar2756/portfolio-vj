import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { visibleOrgs } from '../data/openSource';
import { profile } from '../data/profile';

export interface NavItem {
  label: string;
  href: string;
}

export function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

export function hasResume(): boolean {
  if (!profile.resumePath) return false;
  if (isExternalUrl(profile.resumePath)) return true;
  const cleanPath = profile.resumePath.replace(/^\/+/, '');
  return existsSync(join(process.cwd(), 'public', cleanPath));
}

export function hasOpenSource(): boolean {
  return visibleOrgs().length > 0;
}

export function getNavItems(options: { hasWriting: boolean }): NavItem[] {
  const items: NavItem[] = [
    { label: 'Home', href: '/' },
    { label: 'About Me', href: '/about' },
  ];

  if (hasOpenSource()) {
    items.push({ label: 'Open Source', href: '/open-source' });
  }

  items.push(
    { label: 'Projects', href: '/projects' },
    { label: 'Skills', href: '/skills' },
    { label: 'Achievements', href: '/achievements' },
  );

  if (options.hasWriting) {
    items.push({ label: 'Technical Writing', href: '/writing' });
  }

  items.push({ label: 'Contact', href: '/contact' });
  return items;
}

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function formatDate(iso?: string): string {
  if (!iso) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return iso;
  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  return `${day} ${MONTHS[monthIdx] ?? match[2]} ${year}`;
}

export function formatMonth(iso?: string): string {
  if (!iso) return '';
  const match = /^(\d{4})-(\d{2})/.exec(iso);
  if (!match) return iso;
  const year = match[1];
  const monthIdx = Number(match[2]) - 1;
  return `${MONTHS[monthIdx] ?? match[2]} ${year}`;
}

export function prUrl(repo: string, number: number): string {
  return `https://github.com/${repo}/pull/${number}`;
}
