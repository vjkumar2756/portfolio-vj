import type { Achievement, CommunityActivity } from './types';

export const achievements: Achievement[] = [
  {
    title: 'GSSoC 2026',
    result: 'Open-Source Contributor',
    year: '2026',
    organizer: 'GirlScript Summer of Code',
  },
  {
    title: 'HackOvation 2026',
    result: 'Finalist',
    year: '2026',
    organizer: 'IIIT Kota',
  },
  {
    title: 'Smart India Hackathon 2025',
    result: 'Top 50 Teams',
    year: '2025',
    organizer: 'Smart India Hackathon',
  },
  {
    title: 'Linux Foundation Security Slam',
    result: 'Badges Earned',
    year: '2026',
    organizer: 'Linux Foundation',
  },
  {
    title: 'Engineering Hackathon',
    result: '2x Runner-up',
    year: '2025',
    detail: 'Hidden until exact event names and years are confirmed.',
    hidden: true,
  },
];

export const communityActivities: CommunityActivity[] = [
  {
    name: 'OSS | Let\'s Connect & Open-Source Communities',
    summary:
      'Active participant in open-source communities, supporting contributor engagement and awareness.',
    points: [
      'Collaborating with maintainers and contributors across cloud-native and AI/ML repositories.',
      'Supporting onboarding and contributor engagement through OSS | Let\'s Connect.',
    ],
  },
];
