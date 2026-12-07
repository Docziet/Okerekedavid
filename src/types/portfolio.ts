export type ProjectStatus =
  | "Live"
  | "In Development"
  | "Prototype"
  | "Research Completed"
  | "Concept";

export type PortfolioSection =
  | "live"
  | "under-development"
  | "business-infra"
  | "ux-prototype"
  | "concept";

export type ProjectCategory =
  | "AI and Intelligent Applications"
  | "Software Development"
  | "EdTech"
  | "FinTech"
  | "SaaS and Business Applications"
  | "Product Design"
  | "UX/UI Prototypes"
  | "Business Technology";

export type GalleryLayoutStyle =
  | "hero-split"
  | "laptop-mobile"
  | "before-after"
  | "editorial-gallery";

export type VisualMockupType =
  | "jambyte"
  | "datamesolution-evolution"
  | "finance"
  | "bizmio"
  | "dwellingly"
  | "mentorgrid"
  | "skillpath"
  | "actionai"
  | "ux-dreamfund"
  | "ux-brainbench"
  | "ux-airbnb"
  | "ux-piggyvest"
  | "ux-kuda";

export type VerificationTier =
  | "User-Confirmed"
  | "Extracted from Research Document"
  | "Independently Verified"
  | "Under Active Development"
  | "Awaiting Evidence";

export interface ProjectMediaItem {
  id: string;
  url: string;
  caption: string;
  altText: string;
  kind: "cover" | "desktop" | "mobile" | "dashboard" | "architecture" | "before-after";
  isFeatured: boolean;
  order: number;
}

export interface ProjectCaseStudy {
  id: string;
  title: string;
  subtitle: string;
  portfolioSection: PortfolioSection;
  category: ProjectCategory;
  tags?: string[];
  status: ProjectStatus;
  publishState: "published" | "draft";
  featured: boolean;
  order?: number;
  year: string;
  role: string;
  summary: string;
  liveUrl?: string;
  secondaryUrl?: string;
  prototypeUrl?: string;
  videoUrl?: string;
  repoUrl?: string;
  mockupType: VisualMockupType;
  isConceptualMockup: boolean;
  layoutStyle: GalleryLayoutStyle;
  gallery: ProjectMediaItem[];
  technologies: string[];
  visualIdentityNote?: string;
  disclaimerNote?: string;
  verificationTier?: VerificationTier;
  links: {
    label: string;
    url: string;
  }[];
  overview: string;
  problemStatement: string;
  objectives?: string[];
  researchDiscovery?: string;
  targetUsers: string;
  motivation: string;
  designApproach: string;
  designDecisions?: string[];
  technicalImplementation?: string;
  architecture?: string;
  uxDetails?: {
    designChallenge: string;
    designObjectives: string[];
    userJourney: string;
    wireframesNote: string;
    desktopMobileNote: string;
    designDecisions: string[];
  };
  keyFeatures: {
    implemented: string[];
    developing: string[];
    planned: string[];
  };
  challenges: string[];
  solutions?: string[];
  outcomes?: string[];
  tradeoffs: string[];
  lessonsLearned: string[];
  futureImprovements: string[];
  additionalResources?: {
    label: string;
    url: string;
  }[];
  missingVerificationItems?: string[];
}

export interface ResearchItem {
  id: string;
  title: string;
  category: string;
  classification?: string;
  academicInstitution: string;
  department?: string;
  qualification?: string;
  courseCode?: string;
  authors?: string;
  supervisor?: string;
  lecturer?: string;
  myContribution?: string;
  completionDate: string;
  status: "Research Completed" | "In Progress" | "Awaiting Publication" | "Draft";
  publishState: "published" | "draft";
  isPrivate: boolean;
  verificationTier?: VerificationTier;
  abstract: string;
  plainSummary: string;
  researchProblem: string;
  objectives: string[];
  methodology: string;
  tools: string[];
  keyFindings: string[];
  contribution: string;
  driveUrl?: string;
  missingFlag?: string;
}

export interface PortfolioInsight {
  id: string;
  title: string;
  kind: "Article" | "Project Update" | "LinkedIn Draft" | "AI Review";
  publishState: "published" | "draft";
  summary: string;
  body: string;
  tags: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface VerifiedMetricItem {
  id: string;
  value: string;
  label: string;
  context: string;
}

export interface CareerTrackItem {
  id: string;
  label: string;
  title: string;
  description: string;
}

export interface QuoteItem {
  text: string;
  reference: string;
}

export interface ProfileLinks {
  linkedin: string;
  github: string;
  datamesolution: string;
  datamesolutionNew: string;
  jambyte: string;
  datamefinance: string;
  bizmio: string;
  dwellingly: string;
  facebook: string;
  legacyPortfolio: string;
}

export interface SectionVisibilityConfig {
  about: boolean;
  projects: boolean;
  leadership: boolean;
  research: boolean;
  insights: boolean;
  experience: boolean;
  skills: boolean;
  education: boolean;
  certifications: boolean;
  strategy: boolean;
  pathfinder?: boolean;
  contact: boolean;
}

export interface EmailJsConfig {
  enabled: boolean;
  serviceId: string;
  templateId: string;
  publicKey: string;
}

export interface PortfolioPortraitItem {
  id: string;
  src: string;
  label: string;
  caption: string;
}

export interface EditableProfileData {
  fullName: string;
  shortName?: string;
  tagline: string;
  subheadline: string;
  bioPrimary: string;
  bioSecondary: string;
  location: string;
  availability: string;
  email?: string;
  phone?: string;
  secondaryPhone?: string;
  aboutFigureCaption?: string;
  aboutPositioningNote?: string;
  portraitImages?: PortfolioPortraitItem[];
  portraitTransitionSeconds?: number;
  links?: ProfileLinks;
  verifiedMetrics?: VerifiedMetricItem[];
  careerTracks?: CareerTrackItem[];
  faithQuotes?: {
    work: QuoteItem;
    teaching: QuoteItem;
    leadership: QuoteItem;
  };
  sectionVisibility?: SectionVisibilityConfig;
  emailjsConfig?: EmailJsConfig;
}

export type ContactMessageStatus = "new" | "read" | "replied" | "archived";

export interface ContactMessageItem {
  id: string;
  senderName: string;
  senderEmail: string;
  subject?: string;
  message: string;
  status: ContactMessageStatus;
  emailForwardStatus: "sent" | "failed" | "skipped";
  emailForwardError?: string;
  adminNotes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CompactProject {
  id: string;
  title: string;
  category: string;
  status: ProjectStatus;
  description: string;
  stackNote: string;
  url?: string;
  publishState?: "published" | "draft";
  order?: number;
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  period: string;
  location: string;
  track: "Professional" | "Teaching & Mentorship" | "Leadership & Volunteering";
  summary: string;
  highlights: string[];
  publishState?: "published" | "draft";
  order?: number;
}

export interface SkillItem {
  name: string;
  evidenceLevel: "Production & Applied" | "Working Knowledge" | "Active Study & Research";
  evidenceNote: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  subtitle: string;
  skills: SkillItem[];
  publishState?: "published" | "draft";
  order?: number;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  status: "Completed" | "In Progress";
  domain: "AI & Data" | "Design & Product" | "Software & Web" | "Systems & Security";
  imageUrl?: string;
  credentialUrl?: string;
  description?: string;
  publishState?: "published" | "draft";
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  period: string;
  status: string;
  details: string[];
  publishState?: "published" | "draft";
  order?: number;
}

export interface AchievementItem {
  id: string;
  title: string;
  period: string;
  detail: string;
  publishState?: "published" | "draft";
  order?: number;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  organization: string;
  avatar: string;
  quote: string;
  context: string;
  publishState?: "published" | "draft";
  order?: number;
}

export interface DiscrepancyItem {
  id: string;
  topic: string;
  tier: VerificationTier;
  sourcesFound: string;
  currentDisplay: string;
  actionNeeded: string;
  publishState?: "published" | "draft";
  order?: number;
}

export interface RecommendedProject {
  id: string;
  title: string;
  priority: "Immediate Priority" | "Next Milestone" | "Capstone";
  whyItMatters: string;
  skillsDemonstrated: string[];
  careerTarget: "Frontend Engineering" | "AI Engineering" | "Full-Stack Product";
  publishState?: "published" | "draft";
  order?: number;
}

export type LeadershipCategory =
  | "Tech Education & Training"
  | "Mentorship & Facilitation"
  | "Community Service"
  | "Leadership & Coordination"
  | "Speaking & Tech Programs";

export type LeadershipRoleType =
  | "Speaker"
  | "Facilitator"
  | "Organiser"
  | "Team Lead"
  | "Coordinator"
  | "Instructor"
  | "Volunteer"
  | "Participant";

export interface LeadershipMediaItem {
  id: string;
  url: string;
  caption: string;
  altText: string;
  isFeatured?: boolean;
}

export interface LeadershipImpactItem {
  id: string;
  title: string;
  category: LeadershipCategory;
  organization: string;
  period: string;
  location: string;
  roleType: LeadershipRoleType;
  shortDescription: string;
  contribution: string;
  impactNote?: string;
  media: LeadershipMediaItem[];
  videoUrl?: string;
  presentationUrl?: string;
  externalUrl?: string;
  featured: boolean;
  publishState?: "published" | "draft";
  order?: number;
}

export type PortfolioEntryKind =
  | "experience"
  | "skill_group"
  | "education"
  | "achievement"
  | "testimonial"
  | "compact_project"
  | "roadmap"
  | "audit"
  | "leadership_impact";

export interface PortfolioEntryDoc<T = Record<string, unknown>> {
  id: string;
  kind: PortfolioEntryKind;
  order: number;
  publishState: "published" | "draft";
  data: T;
}

export type TombstoneEntityKind =
  | "project"
  | "research"
  | "certification"
  | "insight"
  | PortfolioEntryKind;

export interface PortfolioTombstone {
  id: string;
  entityKind: TombstoneEntityKind;
  targetId: string;
  active: boolean;
}

