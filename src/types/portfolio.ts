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
  githubUrl: string;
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

export interface PortfolioData {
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
  adminPasscode: string;
  lastUpdated: string;
}
