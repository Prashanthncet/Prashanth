export interface HeroStat {
  id: string;
  value: string;
  label: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  companyNote?: string;
  companyUrl?: string;
  role: string;
  period: string;
  location: string;
  highlights: string[];
  tags: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  period: string;
  location: string;
  score: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  period: string;
  category: string;
  summary: string;
  highlights: string[];
  tech: string[];
  metricBadge: string;
  /** Repositories are intentionally not shown on the site; kept only for old saved data. */
  githubUrl?: string;
  liveUrl?: string;
}

export interface SkillCategory {
  id: string;
  title: string;
  description: string;
  skills: string[];
}

export interface AwardItem {
  id: string;
  title: string;
  regNumber: string;
  organization: string;
  year: string;
  description: string;
  link?: string;
}

export interface VolunteerItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  highlights: string[];
  link?: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  url?: string;
  image?: string;
}

export interface ThemeConfig {
  colorMode: 'dark' | 'light';
  accentHex: string;
  accentBrightHex: string;
  activePortrait: 'hero' | 'bw';
  enable3DParticles: boolean;
  enableOrbitalRings: boolean;
  rotationSpeed: number;
  showAvailabilityBadge: boolean;
}

export interface ProfileData {
  name: string;
  monogram: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  bio: string;
  location: string;
  phone: string;
  email: string;
  linkedinHandle: string;
  linkedinUrl: string;
  githubHandle: string;
  githubUrl: string;
  githubHandle2?: string;
  githubUrl2?: string;
  availabilityText: string;
  orbitBadges: string[];
  heroStats: HeroStat[];
}

export type SectionKind = 'about' | 'skills' | 'experience' | 'projects' | 'education' | 'awards' | 'custom';
export type SectionLayout = 'reel' | 'grid' | 'text' | 'cards' | 'list';

export interface CustomItem {
  id: string;
  title: string;
  text: string;
  link?: string;
  image?: string;
}

/** One block of the page, in display order. Built-in kinds read the existing data; 'custom' carries its own content. */
export interface SectionConfig {
  id: string;
  kind: SectionKind;
  /** short name used in the menu */
  label: string;
  /** big heading shown on the page */
  title: string;
  visible: boolean;
  layout?: SectionLayout;
  /** custom sections only */
  body?: string;
  items?: CustomItem[];
}

export interface PortfolioData {
  sections: SectionConfig[];
  profile: ProfileData;
  theme: ThemeConfig;
  experience: ExperienceItem[];
  education: EducationItem[];
  projects: ProjectItem[];
  skillCategories: SkillCategory[];
  awards: AwardItem[];
  volunteer: VolunteerItem[];
  certifications: CertificationItem[];
  languages: string[];
  interests: string[];
  lastUpdated: string;
}
