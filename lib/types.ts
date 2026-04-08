export interface HeroStat {
  value: string;
  label: string;
  countTarget?: number;
  suffix?: string;
}

export interface AboutContent {
  name: string;
  title: string;
  tagline: string;
  resumeUrl: string;
  profileImage: string;
  heroStats?: HeroStat[];
  biography: string;
}

export interface ExperienceItem {
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface CertificationItem {
  name: string;
  issuer: string;
  date: string;
  image?: string;
}

export interface SkillItem {
  name: string;
  level: number;
}

export interface SkillsContent {
  professionalSkills: SkillItem[];
  softSkills: SkillItem[];
  toolsAndPlatforms: SkillItem[];
}

export interface SocialLink {
  label: string;
  href: string;
}

export interface ContactContent {
  email: string;
  phone: string;
  location: string;
  availability: string;
  socials: SocialLink[];
}

export interface SiteContent {
  about: AboutContent;
  experience: ExperienceItem[];
  certifications: CertificationItem[];
  skills: SkillsContent;
  contact: ContactContent;
}

export type ContentKey = keyof SiteContent;
export type StorageMode = "blob" | "filesystem" | "vercel-readonly";
