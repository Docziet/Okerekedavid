import {
  DEFAULT_PATHFINDER_CATALOG,
  PATHFINDER_MANDATORY_DISCLAIMER,
} from "../data/pathfinderData";
import type {
  AcademicCourse,
  AssessmentQuestion,
  KnowledgeSource,
  MatchCategory,
  PathfinderAssessmentState,
  PathfinderCatalog,
  PathfinderPathway,
  PathfinderRecommendation,
  PathfinderResultReport,
  PathfinderRoadmapPhase,
  RiasecProfile,
  RiasecTrait,
  TechCareerPath,
  WorkStyleProfile,
} from "../types/pathfinder";

const RIASEC_DESCRIPTIONS: Record<
  RiasecTrait,
  { themeLabel: string; summary: string }
> = {
  R: {
    themeLabel: "Practical & Hands-On Building",
    summary:
      "Drawn to tangible systems, tools, equipment, engineering models, or field execution.",
  },
  I: {
    themeLabel: "Analytical & Investigative Inquiry",
    summary:
      "Enjoys dissecting complex problems, exploring how systems work, and testing hypotheses.",
  },
  A: {
    themeLabel: "Creative Design & Expression",
    summary:
      "Energised by visual craft, original concepts, architecture, storytelling, or user experience.",
  },
  S: {
    themeLabel: "People, Care & Teaching",
    summary:
      "Motivated by mentoring, healthcare, community impact, listening, and helping individuals grow.",
  },
  E: {
    themeLabel: "Leadership, Strategy & Venture Building",
    summary:
      "Naturally steps up to coordinate teams, advocate ideas, shape products, or lead initiatives.",
  },
  C: {
    themeLabel: "Structure, Precision & Reliability",
    summary:
      "Values clear systems, quantitative accuracy, auditing details, and dependable processes.",
  },
};

export function createInitialAssessmentState(
  pathway: PathfinderPathway = "academic"
): PathfinderAssessmentState {
  return {
    sessionId: `pf_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    pathway,
    updatedAt: new Date().toISOString(),
    completed: false,
    academicProfile: {
      educationLevel: "SS3 / Senior Secondary",
      country: "Nigeria",
      stateOrRegion: "",
      ageRange: "",
      qualificationTrack: "JAMB/UTME",
      intendedAdmissionYear: "2026 / 2027",
      preferredStudyLocation: "Anywhere in Nigeria",
      preferredInstitutionType: "Federal University",
    },
    subjectRatings: [],
    ikigai: {
      love: "",
      goodAt: "",
      problemsToSolve: "",
      sustainWork: "",
    },
    circumstances: {
      preferredLocation: "Flexible within Nigeria",
      financialContext: "Prefer not to say",
      willingToRelocate: "Yes",
      scholarshipInterest: true,
      accessibilityOrFamilyNote: "",
    },
    techBackground: {
      educationLevel: "Undergraduate / Recent Graduate",
      academicOrWorkBackground: "",
      existingTechExperience: "None yet",
      triedProgramming: "Not yet",
      employmentStatus: "Student",
      weeklyHoursAvailable: "5–10 hours",
    },
    techInterestAreas: [],
    questionResponses: {},
    preferredInstitutions: [],
  };
}

function emptyRiasec(): RiasecProfile {
  return { R: 20, I: 20, A: 20, S: 20, E: 20, C: 20 };
}

function emptyWorkStyle(): WorkStyleProfile {
  return {
    logical: 25,
    analytical: 25,
    creative: 25,
    communication: 25,
    math: 25,
    problemSolving: 25,
    detail: 25,
    visual: 25,
    collaboration: 25,
    independentLearning: 25,
  };
}

function clamp100(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

function extractIkigaiSignals(state: PathfinderAssessmentState): {
  riasecHints: Partial<RiasecProfile>;
  keywords: string[];
} {
  const combined = [
    state.ikigai.love,
    state.ikigai.goodAt,
    state.ikigai.problemsToSolve,
    state.ikigai.sustainWork,
    state.techBackground.academicOrWorkBackground,
  ]
    .join(" ")
    .toLowerCase();

  const keywords = combined
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3);

  const hints: Partial<RiasecProfile> = {};
  if (/(heal|patient|hospital|nurse|doctor|medicine|clinic|care|teach|mentor|school)/.test(combined)) {
    hints.S = 16;
  }
  if (/(law|justice|advoca|rights|policy|court|debate|business|lead|startup|market)/.test(combined)) {
    hints.E = 15;
  }
  if (/(design|draw|art|build|architect|story|write|media|video|ux|ui|interface)/.test(combined)) {
    hints.A = 16;
  }
  if (/(code|data|research|analy|math|science|ai|software|security|investig)/.test(combined)) {
    hints.I = 16;
  }
  if (/(machine|hardware|engine|electric|farm|agric|build|construct|network)/.test(combined)) {
    hints.R = 16;
  }
  if (/(account|audit|budget|finance|organise|excel|detail|records|tax)/.test(combined)) {
    hints.C = 16;
  }

  return { riasecHints: hints, keywords };
}

export function computeInterestAndWorkStyleProfiles(
  state: PathfinderAssessmentState,
  questions: AssessmentQuestion[]
): {
  riasec: RiasecProfile;
  workStyle: WorkStyleProfile;
  selectedOptionTags: Set<string>;
  categoryAffinityCounts: Record<string, number>;
  answeredCount: number;
} {
  const riasec = emptyRiasec();
  const workStyle = emptyWorkStyle();
  const selectedOptionTags = new Set<string>();
  const categoryAffinityCounts: Record<string, number> = {};
  let answeredCount = 0;

  const activeQuestions = questions.filter(
    (q) => q.enabled && q.pathway === state.pathway
  );

  for (const q of activeQuestions) {
    const selectedIds = state.questionResponses[q.id] || [];
    if (selectedIds.length > 0) answeredCount += 1;

    for (const optId of selectedIds) {
      const option = q.options.find((o) => o.id === optId);
      if (!option) continue;

      if (option.riasecBoost) {
        for (const [k, v] of Object.entries(option.riasecBoost)) {
          const trait = k as RiasecTrait;
          riasec[trait] = clamp100(riasec[trait] + (v || 0));
        }
      }
      if (option.workStyleBoost) {
        for (const [k, v] of Object.entries(option.workStyleBoost)) {
          const style = k as keyof WorkStyleProfile;
          workStyle[style] = clamp100(workStyle[style] + (v || 0));
        }
      }
      if (option.tags) {
        option.tags.forEach((t) => selectedOptionTags.add(t));
      }
      if (option.categoryAffinity) {
        for (const cat of option.categoryAffinity) {
          categoryAffinityCounts[cat] = (categoryAffinityCounts[cat] || 0) + 1;
        }
      }
    }
  }

  // Incorporate gentle Ikigai reflective signals without overriding clear subject/scenario choices
  const ikigaiSignals = extractIkigaiSignals(state);
  for (const [k, v] of Object.entries(ikigaiSignals.riasecHints)) {
    const trait = k as RiasecTrait;
    riasec[trait] = clamp100(riasec[trait] + (v || 0));
  }

  // Fold subject enjoyment gently into academic RIASEC nuances (ability stays separate!)
  for (const subj of state.subjectRatings) {
    if (!subj.enjoyed) continue;
    const s = subj.subject.toLowerCase();
    if (s.includes("biology") || s.includes("agricultural")) riasec.I = clamp100(riasec.I + 6);
    if (s.includes("literature")) riasec.A = clamp100(riasec.A + 8);
    if (s.includes("government")) riasec.E = clamp100(riasec.E + 6);
    if (s.includes("accounting") || s.includes("economics")) riasec.C = clamp100(riasec.C + 6);
    if (s.includes("physics") || s.includes("mathematics") || s.includes("further")) {
      riasec.I = clamp100(riasec.I + 5);
    }
  }

  // Tech programming experience informs workStyle without shutting doors
  if (state.techBackground.triedProgramming === "Yes, enjoyed it") {
    workStyle.logical = clamp100(workStyle.logical + 12);
    workStyle.problemSolving = clamp100(workStyle.problemSolving + 10);
  } else if (state.techBackground.triedProgramming === "Yes, found it challenging") {
    workStyle.communication = clamp100(workStyle.communication + 6);
    workStyle.visual = clamp100(workStyle.visual + 6);
  }

  return {
    riasec,
    workStyle,
    selectedOptionTags,
    categoryAffinityCounts,
    answeredCount,
  };
}

function riasecCosineSimilarity(a: RiasecProfile, b: RiasecProfile): number {
  const keys: RiasecTrait[] = ["R", "I", "A", "S", "E", "C"];
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (const k of keys) {
    dot += a[k] * b[k];
    magA += a[k] * a[k];
    magB += b[k] * b[k];
  }
  if (magA === 0 || magB === 0) return 0.5;
  return dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

function mapMatchCategory(score: number, rank: number): MatchCategory {
  if (score >= 70 && rank <= 2) return "Strong alignment";
  if (score >= 58 || rank <= 4) return "Worth exploring";
  return "Alternative pathway";
}

function resolveSources(
  sourceIds: string[],
  knowledgeSources: KnowledgeSource[]
): PathfinderRecommendation["sources"] {
  return sourceIds
    .map((id) => knowledgeSources.find((s) => s.id === id))
    .filter((s): s is KnowledgeSource => Boolean(s))
    .map((s) => ({
      title: s.title,
      publisher: s.publisher,
      url: s.url,
      lastVerified: s.lastVerified,
      verificationStatus:
        s.status === "current" ? "verified-reference" : "needs-confirmation",
    }));
}

function scoreAcademicCourse(
  course: AcademicCourse,
  state: PathfinderAssessmentState,
  riasec: RiasecProfile,
  selectedTags: Set<string>,
  ikigaiKeywords: string[],
  knowledgeSources: KnowledgeSource[]
): Omit<PathfinderRecommendation, "rank" | "matchCategory"> {
  const ratingMap = new Map(
    state.subjectRatings.map((s) => [s.subject.toLowerCase(), s])
  );

  let coreFitPoints = 0;
  let coreEvaluated = 0;
  const strengthsMatched: string[] = [];
  const interestsMatched: string[] = [];
  const potentialChallenges: string[] = [...course.potentialChallenges];
  const areasToImprove: string[] = [];

  for (const core of course.coreSubjects) {
    const rating = ratingMap.get(core.toLowerCase());
    if (!rating || rating.ability === "not-taken") {
      coreFitPoints += 0.35;
      if (state.subjectRatings.length > 0 && core !== "English Language") {
        areasToImprove.push(`Confirm or prepare ${core} foundation before final UTME/O'Level entry.`);
      }
      continue;
    }
    coreEvaluated += 1;
    if (rating.ability === "strong") {
      coreFitPoints += 1.0;
      strengthsMatched.push(`${core} (strong academic performance)`);
    } else if (rating.ability === "average") {
      coreFitPoints += 0.68;
      strengthsMatched.push(`${core} (solid average footing)`);
    } else if (rating.ability === "struggling") {
      coreFitPoints += 0.25;
      areasToImprove.push(`Strengthen ${core} — currently marked as challenging relative to course requirements.`);
    }
    if (rating.enjoyed) {
      interestsMatched.push(`Enjoys studying ${core}`);
    }
  }

  const coreRatio =
    course.coreSubjects.length > 0
      ? coreFitPoints / course.coreSubjects.length
      : 0.6;

  let supportingBonus = 0;
  for (const sup of course.supportingSubjects) {
    const rating = ratingMap.get(sup.toLowerCase());
    if (rating?.ability === "strong") supportingBonus += 4;
    if (rating?.enjoyed) supportingBonus += 2;
  }

  // Note: If student has Biology/Literature/Accounting/Government strong & enjoyed,
  // avoid pushing Math-strong students mechanically into Engineering when interests point elsewhere!
  const interestSim = riasecCosineSimilarity(riasec, course.riasec);

  // Explicit domain tag signals from Interest Q3 & Ikigai keywords
  let domainBonus = 0;
  const hay = `${course.name} ${course.faculty} ${course.description} ${course.careerOpportunities.join(" ")}`.toLowerCase();
  for (const tag of selectedTags) {
    if (tag === "health" && /(medicine|nursing|pharmacy|clinical|health)/.test(hay)) domainBonus += 12;
    if (tag === "law" && /(law|communication|policy|justice|journalism)/.test(hay)) domainBonus += 12;
    if (tag === "finance" && /(accounting|economics|finance|auditor)/.test(hay)) domainBonus += 12;
    if (tag === "engineering" && /(engineering|architecture|agricultural|machines|hardware)/.test(hay)) domainBonus += 11;
    if (tag === "digital" && /(computer|software|information|data science|cybersecurity)/.test(hay)) domainBonus += 11;
  }

  for (const kw of ikigaiKeywords) {
    if (hay.includes(kw)) {
      domainBonus += 2.5;
    }
  }
  domainBonus = Math.min(20, domainBonus);

  // Neutral-weight balance: Interest 44%, Core Academic Compatibility 34%, Supporting & Ikigai 22%
  const rawScore =
    interestSim * 44 +
    coreRatio * 34 +
    Math.min(10, supportingBonus) +
    domainBonus * 0.6 +
    (coreEvaluated === 0 ? 6 : 0);

  const deterministicScore = clamp100(rawScore);

  const whyItMatches: string[] = [];
  if (interestSim >= 0.8) {
    whyItMatches.push(
      `Your interest pattern aligns closely with ${course.name}'s focus on ${course.faculty.toLowerCase()}.`
    );
  } else {
    whyItMatches.push(
      `${course.name} offers a grounded match across your broader academic curiosity and problem interests.`
    );
  }
  if (strengthsMatched.length > 0) {
    whyItMatches.push(`Supported by your current strength in ${strengthsMatched.slice(0, 3).map((s) => s.replace(/ \(.*\)/, "")).join(", ")}.`);
  }
  if (interestsMatched.length > 0) {
    whyItMatches.push(`Reflects subjects you personally enjoy (${interestsMatched.slice(0, 2).map((s) => s.replace("Enjoys studying ", "")).join(", ")}).`);
  }

  const supportingEvidence = [
    `Interest profile match across ${course.faculty}`,
    strengthsMatched.length > 0
      ? `Core subject readiness: ${strengthsMatched.length} of ${course.coreSubjects.length} key subjects confirmed`
      : "Core subject baseline pending fuller subject ratings",
    ...(course.verificationStatus === "verified-reference"
      ? ["Baseline O'Level & UTME structure aligned with JAMB IBASS / NUC CCMAS reference"]
      : ["Programme structure requires direct confirmation on target university portal"]),
  ];

  // Financial constraint note: NEVER exclude an ambitious course, always empower with funding options!
  if (
    state.circumstances.financialContext === "Cost-conscious (prefer public / affordable tuition)" ||
    state.circumstances.financialContext === "Requires scholarships or financial support" ||
    state.circumstances.scholarshipInterest
  ) {
    potentialChallenges.push(
      "Tuition & upkeep planning: consider accredited federal/state public universities and merit/need-based scholarships (e.g., NELFUND, state bursaries, or institutional awards) rather than ruling out this course."
    );
  }

  return {
    id: course.id,
    kind: "academic",
    title: course.name,
    subtitle: course.faculty,
    deterministicScore,
    whyItMatches,
    supportingEvidence,
    strengthsMatched,
    interestsMatched:
      interestsMatched.length > 0
        ? interestsMatched
        : [`Aligns with ${RIASEC_DESCRIPTIONS[getTopTrait(course.riasec)].themeLabel}`],
    requirementsOrFoundations: [
      `JAMB UTME Combo: ${course.jambSubjects.join(" · ")}`,
      `O'Level Credits: ${course.oLevelCredits.join(" · ")}`,
      `Direct Entry: ${course.directEntrySummary}`,
    ],
    potentialChallenges,
    areasToImprove:
      areasToImprove.length > 0
        ? areasToImprove
        : ["Maintain strong O'Level grades and verify university-specific cut-off marks early."],
    opportunitiesOrProgression: course.careerOpportunities,
    relatedAlternatives: course.relatedCourses,
    nextAction:
      course.institutionRequirements[0]
        ? `Verify exact subject & cut-off details on ${course.institutionRequirements[0].shortName} / JAMB IBASS`
        : "Confirm exact JAMB IBASS brochure listing for your preferred university",
    verificationStatus: course.verificationStatus,
    sources: resolveSources(course.sourceIds, knowledgeSources),
    academicCourseRef: course,
  };
}

function getTopTrait(profile: RiasecProfile): RiasecTrait {
  const entries = Object.entries(profile) as Array<[RiasecTrait, number]>;
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0][0];
}

function scoreTechCareer(
  career: TechCareerPath,
  state: PathfinderAssessmentState,
  riasec: RiasecProfile,
  workStyle: WorkStyleProfile,
  categoryAffinityCounts: Record<string, number>,
  knowledgeSources: KnowledgeSource[]
): Omit<PathfinderRecommendation, "rank" | "matchCategory"> {
  const interestSim = riasecCosineSimilarity(riasec, career.riasec);

  // Work-style alignment weighted cleanly
  let styleSum = 0;
  let styleWeightTotal = 0;
  const matchedTraits: string[] = [];
  for (const [k, weight] of Object.entries(career.traitWeights)) {
    const key = k as keyof WorkStyleProfile;
    const w = weight || 0;
    const userVal = workStyle[key] || 25;
    styleSum += (userVal / 100) * w;
    styleWeightTotal += w;
    if (userVal >= 45 && w >= 75) {
      matchedTraits.push(k.replace(/([A-Z])/g, " $1").toLowerCase());
    }
  }
  const workStyleRatio = styleWeightTotal > 0 ? styleSum / styleWeightTotal : 0.5;

  // Explicit category curiosity & scenario affinity
  const selectedCategoryBonus = state.techInterestAreas.includes(career.category)
    ? 14
    : 0;
  const scenarioAffinityBonus = Math.min(
    14,
    (categoryAffinityCounts[career.category] || 0) * 5
  );

  // Code preference alignment check (never force coding on someone who prefers non-coding roles!)
  let codingStyleAdjustment = 0;
  const q2Responses = state.questionResponses["tech-q2"] || [];
  if (q2Responses.includes("tq2-minimal-code")) {
    if (career.codingIntensity === "none-to-low") codingStyleAdjustment += 10;
    if (career.codingIntensity === "high") codingStyleAdjustment -= 12;
  } else if (q2Responses.includes("tq2-love-code")) {
    if (career.codingIntensity === "high") codingStyleAdjustment += 9;
    if (career.codingIntensity === "none-to-low") codingStyleAdjustment -= 5;
  }

  // Honest development gap estimation for current match vs longer ramp-up
  const areasToImprove: string[] = [];
  const isTotalBeginner =
    state.techBackground.existingTechExperience === "None yet" ||
    state.techBackground.triedProgramming === "Not yet";
  if (isTotalBeginner && career.learningCurve === "Deep technical commitment") {
    codingStyleAdjustment -= 6;
    areasToImprove.push(
      `Foundational ramp-up needed: ${career.title} builds on core engineering/math skills before entry-level readiness.`
    );
  }
  if (career.mathIntensity === "high" && workStyle.math < 40) {
    areasToImprove.push(
      "Strengthen comfort with probability, statistics, or linear algebra alongside tool practice."
    );
  }
  if (areasToImprove.length === 0) {
    areasToImprove.push(
      `Focus on building 2–3 small proof-of-work projects using ${career.typicalTools.slice(0, 3).join(", ")}.`
    );
  }

  const rawScore =
    interestSim * 36 +
    workStyleRatio * 34 +
    selectedCategoryBonus +
    scenarioAffinityBonus +
    codingStyleAdjustment;

  const deterministicScore = clamp100(rawScore);

  const whyItMatches = [
    `${career.title} sits in ${career.category}, matching your scenario choices and preferred working style.`,
  ];
  if (matchedTraits.length > 0) {
    whyItMatches.push(
      `Plays to your highlighted strengths in ${matchedTraits.slice(0, 3).join(", ")}.`
    );
  }
  if (career.codingIntensity === "none-to-low") {
    whyItMatches.push(
      "Allows meaningful technology impact without requiring heavy software programming as the primary daily task."
    );
  }

  return {
    id: career.id,
    kind: "technology",
    title: career.title,
    subtitle: `${career.category} · ${career.learningCurve}`,
    deterministicScore,
    whyItMatches,
    supportingEvidence: [
      `Work-style alignment (${Math.round(workStyleRatio * 100)}% weighted trait fit via scenario responses)`,
      selectedCategoryBonus > 0
        ? `Matches your directly selected area of curiosity (${career.category})`
        : `Cross-discipline match discovered from your work-style preferences`,
      `Learning curve disclosure: ${career.learningCurve}`,
    ],
    strengthsMatched:
      matchedTraits.length > 0
        ? matchedTraits.map((t) => t.charAt(0).toUpperCase() + t.slice(1))
        : career.importantSkills.slice(0, 2),
    interestsMatched: [
      career.category,
      ...career.foundationalKnowledge.slice(0, 2),
    ],
    requirementsOrFoundations: [
      ...career.foundationalKnowledge,
      ...career.importantSkills.map((s) => `Core Skill: ${s}`),
    ],
    potentialChallenges: [career.learningDifficultyNote],
    areasToImprove,
    opportunitiesOrProgression: career.careerProgression,
    relatedAlternatives: career.relatedRoles,
    beginnerProjects: career.beginnerProjects,
    typicalTools: career.typicalTools,
    learningCurve: `${career.learningCurve} — ${career.learningDifficultyNote}`,
    nextAction: `Try the first starter project: ${career.beginnerProjects[0] || career.foundationalKnowledge[0]}`,
    verificationStatus: "verified-reference",
    sources: resolveSources(career.sourceIds, knowledgeSources),
    techCareerRef: career,
  };
}

export function buildAdaptiveRoadmap(
  pathway: PathfinderPathway,
  topRec: PathfinderRecommendation | undefined,
  state: PathfinderAssessmentState
): PathfinderRoadmapPhase[] {
  if (!topRec) return [];

  if (pathway === "academic") {
    const course = topRec.academicCourseRef;
    return [
      {
        phaseNumber: 1,
        title: "Verify Official Admission Criteria",
        focusSummary: `Confirm current JAMB IBASS and institution rules for ${topRec.title} before locking exam subjects.`,
        milestones: [
          `Confirm your O'Level credit alignment: ${(course?.oLevelCredits || []).slice(0, 4).join(", ")}.`,
          `Lock in JAMB UTME subject combination: ${(course?.jambSubjects || []).slice(0, 4).join(", ")}.`,
        ],
        practiceActivities: [
          "Compare at least 2–3 accredited Nigerian universities on JAMB IBASS.",
          "Flag any single-sitting or Direct Entry special considerations with a school counsellor.",
        ],
      },
      {
        phaseNumber: 2,
        title: "Strengthen Core & Challenging Subjects",
        focusSummary:
          "Close any gaps in required subjects through steady syllabus practice rather than cramming.",
        milestones: [
          ...(topRec.areasToImprove.slice(0, 2)),
          "Complete topic-by-topic past-question diagnostics across core UTME subjects.",
        ],
        practiceActivities: [
          "Track weekly accuracy across timed mock practice sessions (CBT discipline).",
        ],
      },
      {
        phaseNumber: 3,
        title: "Pre-University Exposure & Funding Readiness",
        focusSummary:
          "Explore real day-to-day work in the field and prepare scholarship or public-university plans.",
        milestones: [
          `Shadow, interview, or read day-in-the-life accounts of ${course?.careerOpportunities[0] || "graduates in this field"}.`,
          ...(state.circumstances.scholarshipInterest
            ? ["Prepare academic transcripts and NIN/admission documents for NELFUND or scholarship windows."]
            : []),
        ],
        practiceActivities: [
          "Try one free introductory module or practical assignment connected to the course before resuming.",
        ],
      },
    ];
  }

  const career = topRec.techCareerRef;
  const paceNote =
    state.techBackground.weeklyHoursAvailable === "Under 5 hours"
      ? "Designed around light weekly sessions — consistency matters far more than speed."
      : `Paced for your current ${state.techBackground.weeklyHoursAvailable}/week commitment without unrealistic completion deadlines.`;

  return [
    {
      phaseNumber: 1,
      title: "Foundations & Core Mental Models",
      focusSummary: `${paceNote} Build comfort with the basic building blocks of ${topRec.title}.`,
      milestones: career?.foundationalKnowledge || [
        "Learn core vocabulary and workflows of the discipline.",
      ],
      practiceActivities: [
        "Set up your primary workspace tools cleanly (account, notes, and version control).",
        "Complete one guided beginner exercise before watching more tutorials.",
      ],
    },
    {
      phaseNumber: 2,
      title: "Core Tooling & Applied Practice",
      focusSummary: `Practise the everyday tools used in ${topRec.title}: ${(career?.typicalTools || []).slice(0, 4).join(", ")}.`,
      milestones: career?.importantSkills || ["Build fluency with core workflows."],
      practiceActivities: [
        "Re-create a small real-world interface, dataset, or process from scratch and document your decisions.",
      ],
    },
    {
      phaseNumber: 3,
      title: "Practical Proof-of-Work Projects",
      focusSummary: "Shift from tutorials to genuine small projects you can walk someone through.",
      milestones: (career?.beginnerProjects || []).map((proj) => `Build & document: ${proj}`),
      practiceActivities: [
        "Write a clear 1-page breakdown explaining the problem, trade-offs, and what you would improve next.",
      ],
    },
    {
      phaseNumber: 4,
      title: "Feedback, Portfolio & Professional Readiness",
      focusSummary: "Gather peer/mentor critique and prepare honest, evidence-backed materials.",
      milestones: [
        "Publish documented work on GitHub, Figma Community, or a clean personal portfolio.",
        "Refine CV bullets to reflect real deliverables rather than buzzwords.",
        "Practise explaining your projects clearly in mock reviews or community meetups.",
      ],
      practiceActivities: [
        "Request constructive review from an experienced practitioner or local tech community.",
      ],
    },
  ];
}

export function generatePathfinderReport(
  state: PathfinderAssessmentState,
  catalog: PathfinderCatalog = DEFAULT_PATHFINDER_CATALOG
): PathfinderResultReport {
  const {
    riasec,
    workStyle,
    selectedOptionTags,
    categoryAffinityCounts,
    answeredCount,
  } = computeInterestAndWorkStyleProfiles(state, catalog.questions);

  const { keywords: ikigaiKeywords } = extractIkigaiSignals(state);

  // Rank dominant interest themes (never expose "RIASEC" jargon)
  const orderedTraits = (Object.entries(riasec) as Array<[RiasecTrait, number]>).sort(
    (a, b) => b[1] - a[1]
  );
  const dominantInterestThemes = orderedTraits.slice(0, 3).map(([trait, _score], idx) => ({
    themeLabel: RIASEC_DESCRIPTIONS[trait].themeLabel,
    summary: RIASEC_DESCRIPTIONS[trait].summary,
    strengthLevel: (idx === 0 ? "Primary" : "Secondary") as "Primary" | "Secondary",
  }));

  const identifiedStrengths = state.subjectRatings
    .filter((s) => s.ability === "strong")
    .map((s) => s.subject);

  const enjoyedTopics = state.subjectRatings
    .filter((s) => s.enjoyed)
    .map((s) => s.subject);

  const strugglingSubjects = state.subjectRatings
    .filter((s) => s.ability === "struggling")
    .map((s) => s.subject);

  const contradictionNotices: string[] = [];
  if (state.pathway === "academic") {
    const enjoyedButStruggling = state.subjectRatings.filter(
      (s) => s.enjoyed && s.ability === "struggling"
    );
    if (enjoyedButStruggling.length > 0) {
      contradictionNotices.push(
        `You enjoy ${enjoyedButStruggling.map((s) => s.subject).join(", ")} even though you marked it as currently challenging — enjoying a topic is a genuine asset that can grow with targeted coaching.`
      );
    }
    if (
      selectedOptionTags.has("health") &&
      state.subjectRatings.some(
        (s) => (s.subject === "Biology" || s.subject === "Chemistry") && s.ability === "struggling"
      )
    ) {
      contradictionNotices.push(
        "Health & clinical fields appeal to you, while Biology/Chemistry currently feel tough — consider steady foundational revision or allied health routes too."
      );
    }
  } else {
    const q2 = state.questionResponses["tech-q2"] || [];
    if (
      q2.includes("tq2-minimal-code") &&
      state.techInterestAreas.includes("Software Development")
    ) {
      contradictionNotices.push(
        "You expressed curiosity in Software Development while preferring minimal heavy coding — explore UI/UX Design, Product Management, or Frontend/No-Code prototypes as bridges."
      );
    }
  }

  let uncertaintyNotice: string | undefined;
  const minExpectedQuestions = state.pathway === "academic" ? 2 : 2;
  if (answeredCount < minExpectedQuestions || (state.pathway === "academic" && state.subjectRatings.length < 3)) {
    uncertaintyNotice =
      "Some assessment sections were skipped or kept brief. Recommendations below reflect your available answers and would sharpen further if you revisit Interest Discovery or Subject Strengths.";
  }

  let recommendations: PathfinderRecommendation[];
  if (state.pathway === "academic") {
    const enabledCourses = catalog.courses.filter((c) => c.enabled !== false);
    const scored = enabledCourses
      .map((course) =>
        scoreAcademicCourse(
          course,
          state,
          riasec,
          selectedOptionTags,
          ikigaiKeywords,
          catalog.knowledgeSources
        )
      )
      .sort((a, b) => b.deterministicScore - a.deterministicScore)
      .slice(0, 5);

    recommendations = scored.map((item, idx) => ({
      ...item,
      rank: idx + 1,
      matchCategory: mapMatchCategory(item.deterministicScore, idx + 1),
    }));
  } else {
    const enabledCareers = catalog.careers.filter((c) => c.enabled !== false);
    const scored = enabledCareers
      .map((career) =>
        scoreTechCareer(
          career,
          state,
          riasec,
          workStyle,
          categoryAffinityCounts,
          catalog.knowledgeSources
        )
      )
      .sort((a, b) => b.deterministicScore - a.deterministicScore)
      .slice(0, 5);

    recommendations = scored.map((item, idx) => ({
      ...item,
      rank: idx + 1,
      matchCategory: mapMatchCategory(item.deterministicScore, idx + 1),
    }));
  }

  const topIds = new Set(recommendations.map((r) => r.id));
  const recommendedResources = catalog.learningResources.filter((res) =>
    res.relatedCareerOrCourseIds.some((id) => topIds.has(id))
  );

  const roadmap = buildAdaptiveRoadmap(state.pathway, recommendations[0], state);

  const developmentAreas = Array.from(
    new Set([
      ...strugglingSubjects.map((s) => `Strengthen ${s}`),
      ...(recommendations[0]?.areasToImprove || []),
    ])
  ).slice(0, 4);

  const circumstanceSupportNotes: string[] = [];
  if (state.pathway === "academic") {
    if (
      state.circumstances.financialContext === "Requires scholarships or financial support" ||
      state.circumstances.financialContext === "Cost-conscious (prefer public / affordable tuition)"
    ) {
      circumstanceSupportNotes.push(
        "Ambitious courses were NOT filtered out by financial circumstances. Compare accredited federal/state universities alongside verified scholarship and student loan (NELFUND) options."
      );
    }
    if (state.circumstances.willingToRelocate === "Prefer nearby") {
      circumstanceSupportNotes.push(
        `Keeping study options close to ${state.academicProfile.stateOrRegion || "your home region"}? Double-check accredited institutions nearby using JAMB IBASS.`
      );
    }
  }

  const discussionQuestions =
    state.pathway === "academic"
      ? [
          `What excites me most about ${recommendations[0]?.title || "my top course match"} beyond job titles?`,
          "Which O'Level or JAMB subject requirements should I confirm directly on my preferred university's portal?",
          "Who in my school, family, or community works in or studies this field that I could ask about daily reality?",
        ]
      : [
          `Between ${recommendations[0]?.title || "my top match"} and ${recommendations[1]?.title || "my second match"}, which starter project feels most energising this month?`,
          `How many realistic hours per week (${state.techBackground.weeklyHoursAvailable}) can I protect without burning out?`,
          "Which local or online peer community can review my first small project?",
        ];

  return {
    sessionId: state.sessionId,
    pathway: state.pathway,
    generatedAt: new Date().toISOString(),
    dominantInterestThemes,
    identifiedStrengths:
      identifiedStrengths.length > 0
        ? identifiedStrengths
        : recommendations[0]?.strengthsMatched && recommendations[0].strengthsMatched.length > 0
          ? recommendations[0].strengthsMatched
          : ["Curious & structured exploration — add subject ratings to pinpoint specific strengths"],
    enjoyedTopics,
    developmentAreas,
    contradictionNotices,
    uncertaintyNotice,
    circumstanceSupportNotes,
    recommendations,
    roadmap,
    recommendedResources:
      recommendedResources.length > 0
        ? recommendedResources.slice(0, 6)
        : catalog.learningResources.slice(0, 4),
    discussionQuestions,
    scoringDisclosure:
      "Rankings are computed deterministically by comparing your interest themes, self-reported subject abilities (separately from enjoyment), work-style scenarios, and documented field requirements — never invented by a language model and never claiming guaranteed admission or employment outcomes.",
    disclaimer: PATHFINDER_MANDATORY_DISCLAIMER,
  };
}
