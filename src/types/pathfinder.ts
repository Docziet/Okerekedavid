export type PathfinderPathway = "academic" | "technology";

export type RiasecTrait = "R" | "I" | "A" | "S" | "E" | "C";

export type TechCategory =
  | "Software Development"
  | "Artificial Intelligence and Data"
  | "Infrastructure and Security"
  | "Design and Product"
  | "Other Technology Paths";

export type MatchCategory =
  | "Strong alignment"
  | "Worth exploring"
  | "Alternative pathway";

export type VerificationStatus = "verified-reference" | "needs-confirmation";

export type SourceCurrencyStatus = "current" | "needs-review" | "outdated";

export type SubjectAbility = "strong" | "average" | "struggling" | "not-taken";

export interface AcademicSubjectRating {
  subject: string;
  ability: SubjectAbility;
  enjoyed: boolean;
}

export interface RiasecProfile {
  R: number;
  I: number;
  A: number;
  S: number;
  E: number;
  C: number;
}

export interface WorkStyleProfile {
  logical: number;
  analytical: number;
  creative: number;
  communication: number;
  math: number;
  problemSolving: number;
  detail: number;
  visual: number;
  collaboration: number;
  independentLearning: number;
}

export interface InstitutionAdmissionNote {
  institutionId: string;
  institutionName: string;
  shortName: string;
  location: string;
  institutionType: "Federal University" | "State University" | "Private University";
  jambCombo: string;
  oLevelRequirements: string;
  directEntryNote: string;
  verificationStatus: VerificationStatus;
  sourceLabel: string;
  sourceUrl: string;
  lastVerified: string;
}

export interface AcademicCourse {
  id: string;
  name: string;
  faculty: string;
  description: string;
  whatItInvolves: string;
  riasec: RiasecProfile;
  coreSubjects: string[];
  supportingSubjects: string[];
  jambSubjects: string[];
  oLevelCredits: string[];
  directEntrySummary: string;
  relatedCourses: string[];
  careerOpportunities: string[];
  potentialChallenges: string[];
  institutionRequirements: InstitutionAdmissionNote[];
  sourceIds: string[];
  verificationStatus: VerificationStatus;
  lastVerified: string;
  enabled?: boolean;
}

export interface TechCareerPath {
  id: string;
  title: string;
  category: TechCategory;
  description: string;
  whatItInvolves: string;
  riasec: RiasecProfile;
  traitWeights: Partial<WorkStyleProfile>;
  foundationalKnowledge: string[];
  importantSkills: string[];
  typicalTools: string[];
  beginnerProjects: string[];
  learningCurve: "Accessible entry" | "Moderate ramp-up" | "Deep technical commitment";
  learningDifficultyNote: string;
  careerProgression: string[];
  relatedRoles: string[];
  mathIntensity: "low" | "moderate" | "high";
  codingIntensity: "none-to-low" | "moderate" | "high";
  sourceIds: string[];
  enabled?: boolean;
}

export interface AssessmentQuestionOption {
  id: string;
  label: string;
  description?: string;
  riasecBoost?: Partial<RiasecProfile>;
  workStyleBoost?: Partial<WorkStyleProfile>;
  categoryAffinity?: TechCategory[];
  tags?: string[];
}

export interface AssessmentQuestion {
  id: string;
  pathway: PathfinderPathway;
  stepGroup: "interests" | "ability-workstyle";
  prompt: string;
  helperNote?: string;
  multiSelect?: boolean;
  optional?: boolean;
  enabled: boolean;
  conditionTag?: string;
  options: AssessmentQuestionOption[];
}

export interface KnowledgeSource {
  id: string;
  title: string;
  publisher: string;
  url: string;
  category: "Academic Admissions" | "Career & Skills" | "Privacy & Guidance";
  countryOrInstitution: string;
  relevantInfo: string;
  lastVerified: string;
  status: SourceCurrencyStatus;
}

export interface LearningResource {
  id: string;
  title: string;
  provider: string;
  url: string;
  format: "Course" | "Documentation" | "Video" | "Platform" | "Official Portal";
  skillLevel: "Beginner" | "Intermediate" | "All Levels";
  relatedCareerOrCourseIds: string[];
  summary: string;
}

export interface AcademicProfileInput {
  educationLevel: string;
  country: string;
  stateOrRegion: string;
  ageRange?: string;
  qualificationTrack:
    | "WAEC"
    | "NECO"
    | "NABTEB"
    | "JAMB/UTME"
    | "Direct Entry"
    | "University Transfer"
    | "International / Other";
  intendedAdmissionYear: string;
  preferredStudyLocation: string;
  preferredInstitutionType: string;
}

export interface IkigaiInput {
  love: string;
  goodAt: string;
  problemsToSolve: string;
  sustainWork: string;
}

export interface AcademicCircumstancesInput {
  preferredLocation: string;
  financialContext:
    | "Flexible budget"
    | "Cost-conscious (prefer public / affordable tuition)"
    | "Requires scholarships or financial support"
    | "Prefer not to say";
  willingToRelocate: "Yes" | "Within region" | "Prefer nearby";
  scholarshipInterest: boolean;
  accessibilityOrFamilyNote?: string;
}

export interface TechBackgroundInput {
  educationLevel: string;
  academicOrWorkBackground: string;
  existingTechExperience: "None yet" | "Self-taught beginner" | "Built small projects" | "Junior / Related role";
  triedProgramming: "Yes, enjoyed it" | "Yes, found it challenging" | "Not yet";
  employmentStatus: string;
  weeklyHoursAvailable: "Under 5 hours" | "5–10 hours" | "10–20 hours" | "20+ hours";
}

export interface PathfinderAssessmentState {
  sessionId: string;
  pathway: PathfinderPathway;
  updatedAt: string;
  completed: boolean;
  academicProfile: AcademicProfileInput;
  subjectRatings: AcademicSubjectRating[];
  ikigai: IkigaiInput;
  circumstances: AcademicCircumstancesInput;
  techBackground: TechBackgroundInput;
  techInterestAreas: TechCategory[];
  questionResponses: Record<string, string[]>;
  preferredInstitutions: string[];
}

export interface PathfinderRecommendation {
  id: string;
  kind: PathfinderPathway;
  rank: number;
  title: string;
  subtitle: string;
  matchCategory: MatchCategory;
  deterministicScore: number;
  whyItMatches: string[];
  supportingEvidence: string[];
  strengthsMatched: string[];
  interestsMatched: string[];
  requirementsOrFoundations: string[];
  potentialChallenges: string[];
  areasToImprove: string[];
  opportunitiesOrProgression: string[];
  relatedAlternatives: string[];
  beginnerProjects?: string[];
  typicalTools?: string[];
  learningCurve?: string;
  nextAction: string;
  verificationStatus?: VerificationStatus;
  sources: Array<{
    title: string;
    publisher: string;
    url: string;
    lastVerified: string;
    verificationStatus: VerificationStatus;
  }>;
  academicCourseRef?: AcademicCourse;
  techCareerRef?: TechCareerPath;
}

export interface PathfinderRoadmapPhase {
  phaseNumber: number;
  title: string;
  focusSummary: string;
  milestones: string[];
  practiceActivities: string[];
}

export interface PathfinderResultReport {
  sessionId: string;
  pathway: PathfinderPathway;
  generatedAt: string;
  dominantInterestThemes: Array<{
    themeLabel: string;
    summary: string;
    strengthLevel: "Primary" | "Secondary";
  }>;
  identifiedStrengths: string[];
  enjoyedTopics: string[];
  developmentAreas: string[];
  contradictionNotices: string[];
  uncertaintyNotice?: string;
  circumstanceSupportNotes: string[];
  recommendations: PathfinderRecommendation[];
  roadmap: PathfinderRoadmapPhase[];
  recommendedResources: LearningResource[];
  discussionQuestions: string[];
  scoringDisclosure: string;
  disclaimer: string;
}

export interface PathfinderCatalog {
  courses: AcademicCourse[];
  careers: TechCareerPath[];
  questions: AssessmentQuestion[];
  knowledgeSources: KnowledgeSource[];
  learningResources: LearningResource[];
  updatedAt?: string;
}

export interface PathfinderAnalyticsEvent {
  id: string;
  pathway: PathfinderPathway;
  eventType: "started" | "completed" | "report_exported" | "feedback";
  recommendedIds: string[];
  topDomain: string;
  rating?: number;
  comment?: string;
  createdAt?: string;
}

export interface PathfinderAiEnrichment {
  personalizedWelcome: string;
  verifiedFacts: string[];
  reasonedRecommendations: string[];
  needsConfirmation: string[];
  clarifyingQuestions: string[];
  roadmapNote: string;
  aiUnavailable?: boolean;
}
