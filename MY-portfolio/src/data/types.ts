import type { ImageMetadata } from 'astro';

export interface Link {
  label: string;
  url: string;
}

export interface Education {
  institution: string;
  shortName?: string;
  degree: string;
  period?: string;
  location?: string;
  detail?: string;
  hidden?: boolean;
}

export interface Course {
  name: string;
  hidden?: boolean;
}

export interface Experience {
  company: string;
  role: string;
  period: string;
  location?: string;
  points: string[];
  link?: string;
  hidden?: boolean;
}

export interface CodeCardEntry {
  key: string;
  items: Link[];
}

export interface Profile {
  name: string;
  shortName: string;
  initials: string;
  headline: string;
  location: string;
  intro: string;
  aboutParagraphs: string[];
  metaDescription: string;
  currentFocus: string[];
  github: string;
  githubUsername: string;
  linkedin: string;
  email: string;
  resumePath: string;
  photo?: {
    src: ImageMetadata;
    alt: string;
  };
  education: Education[];
  experience?: Experience[];
  coursework: Course[];
  interests: string[];
  codeCard: {
    filename: string;
    variable: string;
    entries: CodeCardEntry[];
  };
}

export interface Contribution {
  repo: string;
  number: number;
  title: string;
  summary: string;
  status: 'merged' | 'in-review';
  mergedOn?: string;
  tags: string[];
  featured?: boolean;
  pinned?: boolean;
  hidden?: boolean;
}

export interface Organization {
  id: string;
  name: string;
  role: string;
  program?: string;
  description: string;
  overview: string;
  githubUrl: string;
  website?: string;
  repos: Link[];
  tech: string[];
  themes: {
    title: string;
    detail: string;
  }[];
  evidence?: Link[];
  contributions: Contribution[];
  cardBlurb: string;
  minor?: boolean;
  hidden?: boolean;
}

export interface Project {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  problem: string;
  built: string[];
  decisions: {
    title: string;
    detail: string;
  }[];
  tech: string[];
  repoLinks: Link[];
  demo?: string;
  backend?: string;
  architecture?: {
    label: string;
    detail: string;
  }[];
  screenshots?: {
    src: string;
    alt: string;
  }[];
  dataset?: {
    name: string;
    source: string;
    size?: string;
    link?: string;
  };
  approach?: string[];
  results?: {
    metric: string;
    value: string;
    howMeasured: string;
  }[];
  status: string;
  hidden?: boolean;
}

export interface SkillItem {
  name: string;
  usedIn?: string[];
}

export interface SkillGroup {
  title: string;
  note?: string;
  items: SkillItem[];
}

export interface Certification {
  name: string;
  provider: string;
  kind: 'professional-certificate' | 'course';
  url?: string;
  issued?: string;
  hidden?: boolean;
}

export interface Achievement {
  title: string;
  result: string;
  year: string;
  organizer?: string;
  detail?: string;
  proofUrl?: string;
  hidden?: boolean;
}

export interface CommunityActivity {
  name: string;
  summary: string;
  points: string[];
  url?: string;
  hidden?: boolean;
}
