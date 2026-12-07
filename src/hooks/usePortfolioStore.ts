import { useEffect, useMemo, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import {
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isAuthorizedAdminEmail,
  testFirestoreConnection,
} from "../lib/firebase";
import {
  ACHIEVEMENTS,
  CASE_STUDIES,
  CERTIFICATIONS,
  COMPACT_PROJECTS,
  DEFAULT_EDITABLE_PROFILE,
  DEFAULT_INSIGHTS,
  DISCREPANCIES_AUDIT,
  EDUCATION,
  EXPERIENCES,
  RECOMMENDED_ROADMAP,
  RESEARCH_ITEMS,
  SKILL_GROUPS,
  TESTIMONIALS,
  LEADERSHIP_IMPACT_ITEMS,
} from "../data/portfolioData";
import {
  filterRetiredCompactProjects,
  mergeCertificationsPreservingProof,
  mergeProjectsPreservingMedia,
  RETIRED_PROJECT_IDS,
  sortProjectsByOrder,
} from "../utils/portfolioHelpers";
import { normalizePortraitImages } from "../utils/portraitHelpers";
import type {
  AchievementItem,
  CertificationItem,
  CompactProject,
  ContactMessageItem,
  ContactMessageStatus,
  DiscrepancyItem,
  EditableProfileData,
  EducationItem,
  ExperienceItem,
  LeadershipImpactItem,
  PortfolioEntryDoc,
  PortfolioEntryKind,
  PortfolioInsight,
  PortfolioTombstone,
  ProjectCaseStudy,
  RecommendedProject,
  ResearchItem,
  SkillGroup,
  TestimonialItem,
  TombstoneEntityKind,
} from "../types/portfolio";
import { DEFAULT_PATHFINDER_CATALOG } from "../data/pathfinderData";
import type {
  PathfinderAnalyticsEvent,
  PathfinderCatalog,
} from "../types/pathfinder";

const BUILTIN_IDS: Record<TombstoneEntityKind, Set<string>> = {
  project: new Set(CASE_STUDIES.map((i) => i.id)),
  research: new Set(RESEARCH_ITEMS.map((i) => i.id)),
  certification: new Set(CERTIFICATIONS.map((i) => i.id)),
  insight: new Set(DEFAULT_INSIGHTS.map((i) => i.id)),
  experience: new Set(EXPERIENCES.map((i) => i.id)),
  skill_group: new Set(SKILL_GROUPS.map((i) => i.id)),
  education: new Set(EDUCATION.map((i) => i.id)),
  achievement: new Set(ACHIEVEMENTS.map((i) => i.id)),
  testimonial: new Set(TESTIMONIALS.map((i) => i.id)),
  compact_project: new Set(COMPACT_PROJECTS.map((i) => i.id)),
  roadmap: new Set(RECOMMENDED_ROADMAP.map((i) => i.id)),
  audit: new Set(DISCREPANCIES_AUDIT.map((i) => i.id)),
  leadership_impact: new Set(LEADERSHIP_IMPACT_ITEMS.map((i) => i.id)),
};

function sanitizeIdPart(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, "-").slice(0, 96);
  return cleaned || `item-${Date.now()}`;
}

function makeTombstoneId(kind: TombstoneEntityKind, targetId: string): string {
  return `${kind}__${sanitizeIdPart(targetId)}`.slice(0, 128);
}

function makeEntryDocId(kind: PortfolioEntryKind, itemId: string): string {
  const clean = sanitizeIdPart(itemId);
  if (clean.startsWith(`${kind}__`)) return clean.slice(0, 128);
  return `${kind}__${clean}`.slice(0, 128);
}

function mergeWithTombstones<T extends { id: string }>(
  defaults: T[],
  remote: T[],
  tombstonedTargetIds: Set<string>
): T[] {
  const map = new Map<string, T>();
  for (const item of defaults) {
    if (!tombstonedTargetIds.has(item.id)) {
      map.set(item.id, item);
    }
  }
  for (const item of remote) {
    if (!tombstonedTargetIds.has(item.id)) {
      map.set(item.id, item);
    }
  }
  return Array.from(map.values());
}

function mergeOrderedEntries<T extends { id: string; order?: number; publishState?: "published" | "draft" }>(
  defaults: T[],
  entryDocs: PortfolioEntryDoc[],
  kind: PortfolioEntryKind,
  tombstonedTargetIds: Set<string>
): T[] {
  const withDefaultOrder = defaults.map((d, idx) => ({
    ...d,
    publishState: d.publishState || ("published" as const),
    order: typeof d.order === "number" ? d.order : idx,
  }));

  const remoteItems: T[] = entryDocs
    .filter((docItem) => docItem.kind === kind)
    .map((docItem) => {
      const dataObj = (docItem.data || {}) as Record<string, unknown>;
      const resolvedId =
        typeof dataObj.id === "string" && dataObj.id.length > 0
          ? dataObj.id
          : docItem.id.replace(new RegExp(`^${kind}__`), "");
      return {
        ...(dataObj as unknown as T),
        id: resolvedId,
        publishState: docItem.publishState || "published",
        order: typeof docItem.order === "number" ? docItem.order : 999,
      };
    });

  const merged = mergeWithTombstones(withDefaultOrder, remoteItems, tombstonedTargetIds);
  return merged.sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
}

export interface PortfolioBackupBundle {
  exportedAt: string;
  version: number;
  profile: EditableProfileData;
  projects: ProjectCaseStudy[];
  research: ResearchItem[];
  certifications: CertificationItem[];
  insights: PortfolioInsight[];
  experiences: ExperienceItem[];
  skillGroups: SkillGroup[];
  education: EducationItem[];
  achievements: AchievementItem[];
  testimonials: TestimonialItem[];
  compactProjects: CompactProject[];
  roadmap: RecommendedProject[];
  discrepancies: DiscrepancyItem[];
  leadership: LeadershipImpactItem[];
}

export function usePortfolioStore() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [dbProjects, setDbProjects] = useState<ProjectCaseStudy[]>([]);
  const [dbResearch, setDbResearch] = useState<ResearchItem[]>([]);
  const [dbInsights, setDbInsights] = useState<PortfolioInsight[]>([]);
  const [dbCertifications, setDbCertifications] = useState<CertificationItem[]>([]);
  const [dbEntries, setDbEntries] = useState<PortfolioEntryDoc[]>([]);
  const [dbTombstones, setDbTombstones] = useState<PortfolioTombstone[]>([]);
  const [dbProfile, setDbProfile] = useState<EditableProfileData | null>(null);
  const [dbMessages, setDbMessages] = useState<ContactMessageItem[]>([]);
  const [dbPathfinderCatalog, setDbPathfinderCatalog] = useState<PathfinderCatalog | null>(null);
  const [dbPathfinderEvents, setDbPathfinderEvents] = useState<PathfinderAnalyticsEvent[]>([]);
  const [firestoreOnline, setFirestoreOnline] = useState<boolean>(true);

  const isAdmin = Boolean(
    user && isAuthorizedAdminEmail(user.email) && user.emailVerified
  );

  useEffect(() => {
    testFirestoreConnection().then((ok) => setFirestoreOnline(ok));
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (
        nextUser &&
        isAuthorizedAdminEmail(nextUser.email) &&
        nextUser.emailVerified
      ) {
        const adminPath = `admins/${nextUser.uid}`;
        try {
          const snap = await getDoc(doc(db, "admins", nextUser.uid));
          if (!snap.exists()) {
            await setDoc(doc(db, "admins", nextUser.uid), {
              uid: nextUser.uid,
              email: nextUser.email,
              role: "admin",
              createdAt: serverTimestamp(),
            });
          }
        } catch (err) {
          console.warn("Admin record sync note:", err);
          void adminPath;
        }
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady) return;

    const projQuery = isAdmin
      ? query(collection(db, "portfolio_projects"))
      : query(
          collection(db, "portfolio_projects"),
          where("publishState", "==", "published")
        );

    const unsubProj = onSnapshot(
      projQuery,
      (snap) => {
        const items = snap.docs
          .map((d) => {
            const raw = d.data() as Record<string, unknown>;
            const nested = (raw.caseStudy as Record<string, unknown> | undefined) || {};
            return {
              ...raw,
              ...nested,
            } as unknown as ProjectCaseStudy;
          })
          .filter((p) => !RETIRED_PROJECT_IDS.has(p.id));
        setDbProjects(items);
      },
      (err) => {
        console.warn("Projects listener warning:", err.message);
      }
    );

    const resQuery = isAdmin
      ? query(collection(db, "research_items"))
      : query(
          collection(db, "research_items"),
          where("publishState", "==", "published"),
          where("isPrivate", "==", false)
        );

    const unsubRes = onSnapshot(
      resQuery,
      (snap) => {
        const items = snap.docs
          .map((d) => d.data() as ResearchItem)
          .filter((r) => r.id !== "mas-agentic-publication");
        setDbResearch(items);
      },
      (err) => {
        console.warn("Research listener warning:", err.message);
      }
    );

    const certQuery = isAdmin
      ? query(collection(db, "portfolio_certifications"))
      : query(
          collection(db, "portfolio_certifications"),
          where("publishState", "==", "published")
        );

    const unsubCerts = onSnapshot(
      certQuery,
      (snap) => {
        const items = snap.docs.map((d) => d.data() as CertificationItem);
        setDbCertifications(items);
      },
      (err) => {
        console.warn("Certifications listener warning:", err.message);
      }
    );

    const insQuery = isAdmin
      ? query(collection(db, "ai_insights"))
      : query(
          collection(db, "ai_insights"),
          where("publishState", "==", "published")
        );

    const unsubIns = onSnapshot(
      insQuery,
      (snap) => {
        const items = snap.docs.map((d) => d.data() as PortfolioInsight);
        setDbInsights(items);
      },
      (err) => {
        console.warn("Insights listener warning:", err.message);
      }
    );

    const entriesQuery = isAdmin
      ? query(collection(db, "portfolio_entries"))
      : query(
          collection(db, "portfolio_entries"),
          where("publishState", "==", "published")
        );

    const unsubEntries = onSnapshot(
      entriesQuery,
      (snap) => {
        const items = snap.docs.map((d) => d.data() as PortfolioEntryDoc);
        setDbEntries(items);
      },
      (err) => {
        console.warn("Portfolio entries listener warning:", err.message);
      }
    );

    const tombstonesQuery = isAdmin
      ? query(collection(db, "portfolio_tombstones"))
      : query(
          collection(db, "portfolio_tombstones"),
          where("active", "==", true)
        );

    const unsubTombstones = onSnapshot(
      tombstonesQuery,
      (snap) => {
        const items = snap.docs.map((d) => d.data() as PortfolioTombstone);
        setDbTombstones(items);
      },
      (err) => {
        console.warn("Tombstones listener warning:", err.message);
      }
    );

    const unsubProfile = onSnapshot(
      doc(db, "portfolio_profile", "main"),
      (snap) => {
        if (snap.exists()) {
          setDbProfile(snap.data() as EditableProfileData);
        }
      },
      (err) => {
        console.warn("Profile listener warning:", err.message);
      }
    );

    const unsubPathfinderCatalog = onSnapshot(
      doc(db, "pathfinder_config", "catalog"),
      (snap) => {
        if (snap.exists()) {
          setDbPathfinderCatalog(snap.data() as PathfinderCatalog);
        }
      },
      (err) => {
        console.warn("Pathfinder catalog listener warning:", err.message);
      }
    );

    return () => {
      unsubProj();
      unsubRes();
      unsubCerts();
      unsubIns();
      unsubEntries();
      unsubTombstones();
      unsubProfile();
      unsubPathfinderCatalog();
    };
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (!authReady || !isAdmin) {
      setDbMessages([]);
      return;
    }

    const toIso = (val: unknown): string => {
      if (!val) return "";
      if (typeof val === "string") return val;
      if (
        typeof val === "object" &&
        val !== null &&
        "toDate" in val &&
        typeof (val as { toDate: () => Date }).toDate === "function"
      ) {
        return (val as { toDate: () => Date }).toDate().toISOString();
      }
      return "";
    };

    const unsubMessages = onSnapshot(
      query(collection(db, "contact_messages")),
      (snap) => {
        const items: ContactMessageItem[] = snap.docs
          .map((d) => {
            const raw = d.data() as Record<string, unknown>;
            return {
              id: String(raw.id || d.id),
              senderName: String(raw.senderName || ""),
              senderEmail: String(raw.senderEmail || ""),
              subject: raw.subject ? String(raw.subject) : "",
              message: String(raw.message || ""),
              status: (raw.status as ContactMessageStatus) || "new",
              emailForwardStatus:
                (raw.emailForwardStatus as ContactMessageItem["emailForwardStatus"]) ||
                "skipped",
              emailForwardError: raw.emailForwardError
                ? String(raw.emailForwardError)
                : "",
              adminNotes: raw.adminNotes ? String(raw.adminNotes) : "",
              createdAt: toIso(raw.createdAt),
              updatedAt: toIso(raw.updatedAt),
            };
          })
          .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
        setDbMessages(items);
      },
      (err) => {
        console.warn("Contact messages listener warning:", err.message);
      }
    );

    const unsubPathfinderEvents = onSnapshot(
      query(collection(db, "pathfinder_events")),
      (snap) => {
        const items: PathfinderAnalyticsEvent[] = snap.docs
          .map((d) => {
            const raw = d.data() as Record<string, unknown>;
            return {
              id: String(raw.id || d.id),
              pathway: (raw.pathway as "academic" | "technology") || "academic",
              eventType:
                (raw.eventType as PathfinderAnalyticsEvent["eventType"]) || "completed",
              recommendedIds: Array.isArray(raw.recommendedIds)
                ? raw.recommendedIds.map(String)
                : [],
              topDomain: String(raw.topDomain || ""),
              rating: typeof raw.rating === "number" ? raw.rating : undefined,
              comment: raw.comment ? String(raw.comment) : undefined,
              createdAt: toIso(raw.createdAt),
            };
          })
          .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
        setDbPathfinderEvents(items);
      },
      (err) => {
        console.warn("Pathfinder events listener warning:", err.message);
      }
    );

    return () => {
      unsubMessages();
      unsubPathfinderEvents();
    };
  }, [authReady, isAdmin]);

  const tombstoneSets = useMemo(() => {
    const sets: Record<TombstoneEntityKind, Set<string>> = {
      project: new Set(),
      research: new Set(),
      certification: new Set(),
      insight: new Set(),
      experience: new Set(),
      skill_group: new Set(),
      education: new Set(),
      achievement: new Set(),
      testimonial: new Set(),
      compact_project: new Set(),
      roadmap: new Set(),
      audit: new Set(),
      leadership_impact: new Set(),
    };
    for (const t of dbTombstones) {
      if (t.active && sets[t.entityKind]) {
        sets[t.entityKind].add(t.targetId);
      }
    }
    return sets;
  }, [dbTombstones]);

  const allProjects = useMemo(
    () =>
      sortProjectsByOrder(
        mergeProjectsPreservingMedia(CASE_STUDIES, dbProjects, tombstoneSets.project)
      ),
    [dbProjects, tombstoneSets.project]
  );

  const publicProjects = useMemo(
    () => allProjects.filter((p) => p.publishState === "published"),
    [allProjects]
  );

  const allResearch = useMemo(
    () => mergeWithTombstones(RESEARCH_ITEMS, dbResearch, tombstoneSets.research),
    [dbResearch, tombstoneSets.research]
  );

  const publicResearch = useMemo(
    () => allResearch.filter((r) => r.publishState === "published" && !r.isPrivate),
    [allResearch]
  );

  const allCertifications = useMemo(
    () =>
      mergeCertificationsPreservingProof(
        CERTIFICATIONS,
        dbCertifications,
        tombstoneSets.certification
      ),
    [dbCertifications, tombstoneSets.certification]
  );

  const publicCertifications = useMemo(
    () =>
      allCertifications.filter(
        (c) => (c.publishState || "published") === "published"
      ),
    [allCertifications]
  );

  const allInsights = useMemo(
    () => mergeWithTombstones(DEFAULT_INSIGHTS, dbInsights, tombstoneSets.insight),
    [dbInsights, tombstoneSets.insight]
  );

  const publicInsights = useMemo(
    () => allInsights.filter((i) => i.publishState === "published"),
    [allInsights]
  );

  const allExperiences = useMemo(
    () =>
      mergeOrderedEntries<ExperienceItem>(
        EXPERIENCES,
        dbEntries,
        "experience",
        tombstoneSets.experience
      ),
    [dbEntries, tombstoneSets.experience]
  );
  const publicExperiences = useMemo(
    () => allExperiences.filter((e) => (e.publishState || "published") === "published"),
    [allExperiences]
  );

  const allSkillGroups = useMemo(
    () =>
      mergeOrderedEntries<SkillGroup>(
        SKILL_GROUPS,
        dbEntries,
        "skill_group",
        tombstoneSets.skill_group
      ),
    [dbEntries, tombstoneSets.skill_group]
  );
  const publicSkillGroups = useMemo(
    () => allSkillGroups.filter((s) => (s.publishState || "published") === "published"),
    [allSkillGroups]
  );

  const allEducation = useMemo(
    () =>
      mergeOrderedEntries<EducationItem>(
        EDUCATION,
        dbEntries,
        "education",
        tombstoneSets.education
      ),
    [dbEntries, tombstoneSets.education]
  );
  const publicEducation = useMemo(
    () => allEducation.filter((e) => (e.publishState || "published") === "published"),
    [allEducation]
  );

  const allAchievements = useMemo(
    () =>
      mergeOrderedEntries<AchievementItem>(
        ACHIEVEMENTS,
        dbEntries,
        "achievement",
        tombstoneSets.achievement
      ),
    [dbEntries, tombstoneSets.achievement]
  );
  const publicAchievements = useMemo(
    () => allAchievements.filter((a) => (a.publishState || "published") === "published"),
    [allAchievements]
  );

  const allTestimonials = useMemo(
    () =>
      mergeOrderedEntries<TestimonialItem>(
        TESTIMONIALS,
        dbEntries,
        "testimonial",
        tombstoneSets.testimonial
      ),
    [dbEntries, tombstoneSets.testimonial]
  );
  const publicTestimonials = useMemo(
    () => allTestimonials.filter((t) => (t.publishState || "published") === "published"),
    [allTestimonials]
  );

  const allCompactProjects = useMemo(
    () =>
      filterRetiredCompactProjects(
        mergeOrderedEntries<CompactProject>(
          COMPACT_PROJECTS,
          dbEntries,
          "compact_project",
          tombstoneSets.compact_project
        )
      ),
    [dbEntries, tombstoneSets.compact_project]
  );
  const publicCompactProjects = useMemo(
    () => allCompactProjects.filter((c) => (c.publishState || "published") === "published"),
    [allCompactProjects]
  );

  const allRoadmap = useMemo(
    () =>
      mergeOrderedEntries<RecommendedProject>(
        RECOMMENDED_ROADMAP,
        dbEntries,
        "roadmap",
        tombstoneSets.roadmap
      ),
    [dbEntries, tombstoneSets.roadmap]
  );
  const publicRoadmap = useMemo(
    () => allRoadmap.filter((r) => (r.publishState || "published") === "published"),
    [allRoadmap]
  );

  const allDiscrepancies = useMemo(
    () =>
      mergeOrderedEntries<DiscrepancyItem>(
        DISCREPANCIES_AUDIT,
        dbEntries,
        "audit",
        tombstoneSets.audit
      ),
    [dbEntries, tombstoneSets.audit]
  );
  const publicDiscrepancies = useMemo(
    () => allDiscrepancies.filter((d) => (d.publishState || "published") === "published"),
    [allDiscrepancies]
  );

  const allLeadership = useMemo(
    () =>
      mergeOrderedEntries<LeadershipImpactItem>(
        LEADERSHIP_IMPACT_ITEMS,
        dbEntries,
        "leadership_impact",
        tombstoneSets.leadership_impact
      ),
    [dbEntries, tombstoneSets.leadership_impact]
  );
  const publicLeadership = useMemo(
    () => allLeadership.filter((l) => (l.publishState || "published") === "published"),
    [allLeadership]
  );

  const editableProfile: EditableProfileData = useMemo(() => {
    const remote = dbProfile || ({} as Partial<EditableProfileData>);
    const normalizedShortName =
      !remote.shortName || remote.shortName.trim() === "Okereke David C."
        ? DEFAULT_EDITABLE_PROFILE.shortName
        : remote.shortName;
    const normalizedBioSecondary =
      remote.bioSecondary &&
      remote.bioSecondary.includes("Across training 700+ learners at Brainbench, mentoring 100+ aspiring developers")
        ? DEFAULT_EDITABLE_PROFILE.bioSecondary
        : remote.bioSecondary ?? DEFAULT_EDITABLE_PROFILE.bioSecondary;
    const normalizedMetrics =
      Array.isArray(remote.verifiedMetrics) && remote.verifiedMetrics.length > 0
        ? remote.verifiedMetrics.map((m) => {
            if (
              m.id === "metric-learners" &&
              m.value === "700+" &&
              m.label === "Learners Trained"
            ) {
              return DEFAULT_EDITABLE_PROFILE.verifiedMetrics![2];
            }
            if (
              m.id === "metric-cgpa" &&
              m.context.includes("100+ devs mentored at Kinplus")
            ) {
              return DEFAULT_EDITABLE_PROFILE.verifiedMetrics![3];
            }
            return m;
          })
        : DEFAULT_EDITABLE_PROFILE.verifiedMetrics;

    return {
      ...DEFAULT_EDITABLE_PROFILE,
      ...remote,
      shortName: normalizedShortName,
      bioSecondary: normalizedBioSecondary,
      links: {
        ...DEFAULT_EDITABLE_PROFILE.links!,
        ...(remote.links || {}),
      },
      faithQuotes: {
        work: {
          ...DEFAULT_EDITABLE_PROFILE.faithQuotes!.work,
          ...(remote.faithQuotes?.work || {}),
        },
        teaching: {
          ...DEFAULT_EDITABLE_PROFILE.faithQuotes!.teaching,
          ...(remote.faithQuotes?.teaching || {}),
        },
        leadership: {
          ...DEFAULT_EDITABLE_PROFILE.faithQuotes!.leadership,
          ...(remote.faithQuotes?.leadership || {}),
        },
      },
      sectionVisibility: {
        ...DEFAULT_EDITABLE_PROFILE.sectionVisibility!,
        ...(remote.sectionVisibility || {}),
      },
      emailjsConfig: {
        ...DEFAULT_EDITABLE_PROFILE.emailjsConfig!,
        ...(remote.emailjsConfig || {}),
      },
      verifiedMetrics: normalizedMetrics,
      careerTracks:
        Array.isArray(remote.careerTracks) && remote.careerTracks.length > 0
          ? remote.careerTracks
          : DEFAULT_EDITABLE_PROFILE.careerTracks,
      portraitImages: normalizePortraitImages(
        remote.portraitImages,
        DEFAULT_EDITABLE_PROFILE.portraitImages
      ),
      portraitTransitionSeconds:
        typeof remote.portraitTransitionSeconds === "number" &&
        remote.portraitTransitionSeconds >= 2 &&
        remote.portraitTransitionSeconds <= 30
          ? remote.portraitTransitionSeconds
          : DEFAULT_EDITABLE_PROFILE.portraitTransitionSeconds,
    };
  }, [dbProfile]);

  const pathfinderCatalog: PathfinderCatalog = useMemo(() => {
    if (!dbPathfinderCatalog) return DEFAULT_PATHFINDER_CATALOG;
    return {
      courses:
        Array.isArray(dbPathfinderCatalog.courses) && dbPathfinderCatalog.courses.length > 0
          ? dbPathfinderCatalog.courses
          : DEFAULT_PATHFINDER_CATALOG.courses,
      careers:
        Array.isArray(dbPathfinderCatalog.careers) && dbPathfinderCatalog.careers.length > 0
          ? dbPathfinderCatalog.careers
          : DEFAULT_PATHFINDER_CATALOG.careers,
      questions:
        Array.isArray(dbPathfinderCatalog.questions) && dbPathfinderCatalog.questions.length > 0
          ? dbPathfinderCatalog.questions
          : DEFAULT_PATHFINDER_CATALOG.questions,
      knowledgeSources:
        Array.isArray(dbPathfinderCatalog.knowledgeSources) &&
        dbPathfinderCatalog.knowledgeSources.length > 0
          ? dbPathfinderCatalog.knowledgeSources
          : DEFAULT_PATHFINDER_CATALOG.knowledgeSources,
      learningResources:
        Array.isArray(dbPathfinderCatalog.learningResources) &&
        dbPathfinderCatalog.learningResources.length > 0
          ? dbPathfinderCatalog.learningResources
          : DEFAULT_PATHFINDER_CATALOG.learningResources,
      updatedAt: dbPathfinderCatalog.updatedAt,
    };
  }, [dbPathfinderCatalog]);

  const signInAdmin = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  };

  const signOutAdmin = async () => {
    await signOut(auth);
  };

  const getAdminIdToken = async (): Promise<string> => {
    if (!auth.currentUser) throw new Error("Not signed in");
    return auth.currentUser.getIdToken();
  };

  const clearTombstoneIfPresent = async (kind: TombstoneEntityKind, targetId: string) => {
    const tombId = makeTombstoneId(kind, targetId);
    const hasLocal = dbTombstones.some((t) => t.id === tombId);
    if (!hasLocal) return;
    try {
      await deleteDoc(doc(db, "portfolio_tombstones", tombId));
    } catch {
      // Ignore if absent
    }
  };

  const createTombstoneIfBuiltin = async (kind: TombstoneEntityKind, targetId: string) => {
    if (!auth.currentUser || !BUILTIN_IDS[kind].has(targetId)) return;
    const tombId = makeTombstoneId(kind, targetId);
    const ref = doc(db, "portfolio_tombstones", tombId);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        id: tombId,
        entityKind: kind,
        targetId: sanitizeIdPart(targetId),
        active: true,
        authorUid: auth.currentUser.uid,
        createdAt: serverTimestamp(),
      });
    }
  };

  const restoreTombstone = async (tombstoneId: string) => {
    if (!auth.currentUser || !isAdmin) throw new Error("Admin sign-in required.");
    const path = `portfolio_tombstones/${tombstoneId}`;
    try {
      await deleteDoc(doc(db, "portfolio_tombstones", tombstoneId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const saveProject = async (project: ProjectCaseStudy) => {
    if (!auth.currentUser || !isAdmin) throw new Error("Admin sign-in required.");
    const cleanId = sanitizeIdPart(project.id);
    const path = `portfolio_projects/${cleanId}`;
    try {
      await clearTombstoneIfPresent("project", cleanId);
      const ref = doc(db, "portfolio_projects", cleanId);
      const existing = await getDoc(ref);
      const rawOrder =
        typeof project.order === "number"
          ? project.order
          : existing.exists() && typeof existing.data().order === "number"
          ? Number(existing.data().order)
          : 0;
      const clampedOrder = Math.max(-1000, Math.min(10000, rawOrder));
      const payload = {
        id: cleanId,
        title: project.title.slice(0, 180),
        subtitle: (project.subtitle || "").slice(0, 300),
        portfolioSection: project.portfolioSection,
        category: project.category.slice(0, 120),
        status: project.status,
        publishState: project.publishState,
        featured: Boolean(project.featured),
        order: clampedOrder,
        year: (project.year || "").slice(0, 40),
        role: (project.role || "").slice(0, 200),
        summary: project.summary.slice(0, 1200),
        liveUrl: (project.liveUrl || "").slice(0, 500),
        secondaryUrl: (project.secondaryUrl || "").slice(0, 500),
        prototypeUrl: (project.prototypeUrl || "").slice(0, 500),
        videoUrl: (project.videoUrl || "").slice(0, 500),
        repoUrl: (project.repoUrl || "").slice(0, 500),
        layoutStyle: project.layoutStyle || "hero-split",
        technologies: (project.technologies || []).slice(0, 20),
        gallery: (project.gallery || []).slice(0, 20),
        caseStudy: {
          overview: project.overview,
          problemStatement: project.problemStatement,
          objectives: project.objectives || [],
          researchDiscovery: project.researchDiscovery || "",
          targetUsers: project.targetUsers,
          motivation: project.motivation,
          designApproach: project.designApproach,
          designDecisions: project.designDecisions || [],
          technicalImplementation: project.technicalImplementation || "",
          architecture: project.architecture || "",
          keyFeatures: project.keyFeatures,
          challenges: project.challenges,
          solutions: project.solutions || [],
          outcomes: project.outcomes || [],
          tradeoffs: project.tradeoffs,
          lessonsLearned: project.lessonsLearned,
          futureImprovements: project.futureImprovements,
          additionalResources: project.additionalResources || [],
          links: project.links,
          tags: project.tags || [],
          uxDetails: project.uxDetails || null,
          visualIdentityNote: project.visualIdentityNote || "",
          disclaimerNote: project.disclaimerNote || "",
          verificationTier: project.verificationTier || "User-Confirmed",
          mockupType: project.mockupType,
          isConceptualMockup: project.isConceptualMockup,
          missingVerificationItems: project.missingVerificationItems || [],
        },
        authorUid: existing.exists()
          ? (existing.data().authorUid as string)
          : auth.currentUser.uid,
        createdAt: existing.exists() ? existing.data().createdAt : serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const reorderProjects = async (orderedProjects: ProjectCaseStudy[]) => {
    if (!auth.currentUser || !isAdmin) throw new Error("Admin sign-in required.");
    for (let idx = 0; idx < orderedProjects.length; idx++) {
      await saveProject({ ...orderedProjects[idx], order: idx });
    }
  };

  const deleteProject = async (projectId: string) => {
    if (!auth.currentUser || !isAdmin) throw new Error("Admin sign-in required.");
    const cleanId = sanitizeIdPart(projectId);
    const path = `portfolio_projects/${cleanId}`;
    try {
      await deleteDoc(doc(db, "portfolio_projects", cleanId));
      await createTombstoneIfBuiltin("project", cleanId);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const saveResearch = async (item: ResearchItem) => {
    if (!auth.currentUser || !isAdmin) throw new Error("Admin sign-in required.");
    const cleanId = sanitizeIdPart(item.id);
    const path = `research_items/${cleanId}`;
    try {
      await clearTombstoneIfPresent("research", cleanId);
      const ref = doc(db, "research_items", cleanId);
      const existing = await getDoc(ref);
      await setDoc(ref, {
        id: cleanId,
        title: item.title.slice(0, 300),
        category: item.category.slice(0, 120),
        classification: (item.classification || "").slice(0, 160),
        academicInstitution: (item.academicInstitution || "").slice(0, 200),
        department: (item.department || "").slice(0, 200),
        qualification: (item.qualification || "").slice(0, 180),
        courseCode: (item.courseCode || "").slice(0, 40),
        authors: (item.authors || "").slice(0, 300),
        supervisor: (item.supervisor || "").slice(0, 200),
        lecturer: (item.lecturer || "").slice(0, 200),
        myContribution: (item.myContribution || "").slice(0, 800),
        completionDate: (item.completionDate || "").slice(0, 80),
        status: item.status,
        publishState: item.publishState,
        isPrivate: Boolean(item.isPrivate),
        verificationTier: (item.verificationTier || "Extracted from Research Document").slice(0, 80),
        abstract: (item.abstract || "").slice(0, 4000),
        plainSummary: item.plainSummary.slice(0, 1500),
        researchProblem: (item.researchProblem || "").slice(0, 2000),
        objectives: (item.objectives || []).slice(0, 15),
        methodology: (item.methodology || "").slice(0, 2500),
        tools: (item.tools || []).slice(0, 20),
        keyFindings: (item.keyFindings || []).slice(0, 15),
        contribution: (item.contribution || "").slice(0, 2000),
        driveUrl: (item.driveUrl || "").slice(0, 500),
        missingFlag: (item.missingFlag || "").slice(0, 300),
        authorUid: existing.exists()
          ? (existing.data().authorUid as string)
          : auth.currentUser.uid,
        createdAt: existing.exists() ? existing.data().createdAt : serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const deleteResearch = async (researchId: string) => {
    if (!auth.currentUser || !isAdmin) throw new Error("Admin sign-in required.");
    const cleanId = sanitizeIdPart(researchId);
    const path = `research_items/${cleanId}`;
    try {
      await deleteDoc(doc(db, "research_items", cleanId));
      await createTombstoneIfBuiltin("research", cleanId);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const saveCertification = async (cert: CertificationItem) => {
    if (!auth.currentUser || !isAdmin) throw new Error("Admin sign-in required.");
    const cleanId = sanitizeIdPart(cert.id);
    const path = `portfolio_certifications/${cleanId}`;
    try {
      await clearTombstoneIfPresent("certification", cleanId);
      const ref = doc(db, "portfolio_certifications", cleanId);
      const existing = await getDoc(ref);
      await setDoc(ref, {
        id: cleanId,
        title: cert.title.slice(0, 240),
        issuer: cert.issuer.slice(0, 160),
        year: (cert.year || "").slice(0, 60),
        status: cert.status,
        domain: cert.domain,
        publishState: cert.publishState || "published",
        imageUrl: (cert.imageUrl || "").slice(0, 500),
        credentialUrl: (cert.credentialUrl || "").slice(0, 500),
        description: (cert.description || "").slice(0, 800),
        authorUid: existing.exists()
          ? (existing.data().authorUid as string)
          : auth.currentUser.uid,
        createdAt: existing.exists() ? existing.data().createdAt : serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const deleteCertification = async (certId: string) => {
    if (!auth.currentUser || !isAdmin) throw new Error("Admin sign-in required.");
    const cleanId = sanitizeIdPart(certId);
    const path = `portfolio_certifications/${cleanId}`;
    try {
      await deleteDoc(doc(db, "portfolio_certifications", cleanId));
      await createTombstoneIfBuiltin("certification", cleanId);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const saveProfile = async (profile: EditableProfileData) => {
    if (!auth.currentUser || !isAdmin) throw new Error("Admin sign-in required.");
    const path = "portfolio_profile/main";
    try {
      const ref = doc(db, "portfolio_profile", "main");
      const existing = await getDoc(ref);
      await setDoc(ref, {
        fullName: (profile.fullName || DEFAULT_EDITABLE_PROFILE.fullName).slice(0, 160),
        shortName: (profile.shortName || DEFAULT_EDITABLE_PROFILE.shortName || "").slice(0, 100),
        tagline: (profile.tagline || DEFAULT_EDITABLE_PROFILE.tagline).slice(0, 300),
        subheadline: (profile.subheadline || DEFAULT_EDITABLE_PROFILE.subheadline).slice(0, 800),
        bioPrimary: (profile.bioPrimary || "").slice(0, 2500),
        bioSecondary: (profile.bioSecondary || "").slice(0, 2500),
        location: (profile.location || "").slice(0, 160),
        availability: (profile.availability || "").slice(0, 400),
        email: (profile.email || "").slice(0, 160),
        phone: (profile.phone || "").slice(0, 60),
        secondaryPhone: (profile.secondaryPhone || "").slice(0, 60),
        aboutFigureCaption: (profile.aboutFigureCaption || "").slice(0, 300),
        aboutPositioningNote: (profile.aboutPositioningNote || "").slice(0, 1200),
        links: {
          ...DEFAULT_EDITABLE_PROFILE.links!,
          ...(profile.links || {}),
        },
        verifiedMetrics: (profile.verifiedMetrics || DEFAULT_EDITABLE_PROFILE.verifiedMetrics || []).slice(0, 12),
        careerTracks: (profile.careerTracks || DEFAULT_EDITABLE_PROFILE.careerTracks || []).slice(0, 8),
        faithQuotes: {
          work: profile.faithQuotes?.work || DEFAULT_EDITABLE_PROFILE.faithQuotes!.work,
          teaching: profile.faithQuotes?.teaching || DEFAULT_EDITABLE_PROFILE.faithQuotes!.teaching,
          leadership: profile.faithQuotes?.leadership || DEFAULT_EDITABLE_PROFILE.faithQuotes!.leadership,
        },
        sectionVisibility: {
          ...DEFAULT_EDITABLE_PROFILE.sectionVisibility!,
          ...(profile.sectionVisibility || {}),
        },
        emailjsConfig: {
          ...DEFAULT_EDITABLE_PROFILE.emailjsConfig!,
          ...(profile.emailjsConfig || {}),
        },
        portraitImages: normalizePortraitImages(
          profile.portraitImages,
          DEFAULT_EDITABLE_PROFILE.portraitImages
        )
          .slice(0, 16)
          .map((item, idx) => ({
            id: sanitizeIdPart(item.id || `portrait-${idx + 1}`),
            src: (item.src || "").slice(0, 600),
            label: (item.label || `Portrait ${idx + 1}`).slice(0, 60),
            caption: (item.caption || "").slice(0, 240),
          })),
        portraitTransitionSeconds: Math.max(
          2,
          Math.min(30, Math.round(Number(profile.portraitTransitionSeconds || 5)))
        ),
        authorUid: existing.exists()
          ? (existing.data().authorUid as string)
          : auth.currentUser.uid,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const savePathfinderCatalog = async (catalog: PathfinderCatalog) => {
    if (!auth.currentUser || !isAdmin) throw new Error("Admin sign-in required.");
    const path = "pathfinder_config/catalog";
    try {
      await setDoc(doc(db, "pathfinder_config", "catalog"), {
        courses: catalog.courses.slice(0, 120),
        careers: catalog.careers.slice(0, 120),
        questions: catalog.questions.slice(0, 120),
        knowledgeSources: catalog.knowledgeSources.slice(0, 80),
        learningResources: catalog.learningResources.slice(0, 160),
        authorUid: auth.currentUser.uid,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const recordPathfinderEvent = async (input: {
    pathway: "academic" | "technology";
    eventType: PathfinderAnalyticsEvent["eventType"];
    recommendedIds: string[];
    topDomain: string;
    rating?: number;
    comment?: string;
  }) => {
    const cleanId = sanitizeIdPart(
      `pf_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    );
    const path = `pathfinder_events/${cleanId}`;
    try {
      await setDoc(doc(db, "pathfinder_events", cleanId), {
        id: cleanId,
        pathway: input.pathway,
        eventType: input.eventType,
        recommendedIds: (input.recommendedIds || []).slice(0, 6).map((s) => String(s).slice(0, 80)),
        topDomain: (input.topDomain || "General").slice(0, 120),
        ...(typeof input.rating === "number"
          ? { rating: Math.max(1, Math.min(5, Math.round(input.rating))) }
          : {}),
        ...(input.comment ? { comment: input.comment.trim().slice(0, 500) } : {}),
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.warn("Analytics event note:", err);
      void path;
    }
  };

  const submitContactMessage = async (input: {
    senderName: string;
    senderEmail: string;
    subject?: string;
    message: string;
    emailForwardStatus: "sent" | "failed" | "skipped";
    emailForwardError?: string;
  }): Promise<string> => {
    const cleanId = sanitizeIdPart(
      `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    );
    const path = `contact_messages/${cleanId}`;
    try {
      await setDoc(doc(db, "contact_messages", cleanId), {
        id: cleanId,
        senderName: input.senderName.trim().slice(0, 120),
        senderEmail: input.senderEmail.trim().slice(0, 160),
        subject: (input.subject || "").trim().slice(0, 180),
        message: input.message.trim().slice(0, 4000),
        status: "new",
        emailForwardStatus: input.emailForwardStatus,
        emailForwardError: (input.emailForwardError || "").trim().slice(0, 300),
        adminNotes: "",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return cleanId;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const updateContactMessage = async (
    messageId: string,
    status: ContactMessageStatus,
    adminNotes?: string
  ) => {
    if (!auth.currentUser || !isAdmin) throw new Error("Admin sign-in required.");
    const cleanId = sanitizeIdPart(messageId);
    const path = `contact_messages/${cleanId}`;
    try {
      await updateDoc(doc(db, "contact_messages", cleanId), {
        status,
        adminNotes: (adminNotes ?? "").slice(0, 1500),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const deleteContactMessage = async (messageId: string) => {
    if (!auth.currentUser || !isAdmin) throw new Error("Admin sign-in required.");
    const cleanId = sanitizeIdPart(messageId);
    const path = `contact_messages/${cleanId}`;
    try {
      await deleteDoc(doc(db, "contact_messages", cleanId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const saveInsight = async (insight: PortfolioInsight) => {
    if (!auth.currentUser || !isAdmin) throw new Error("Admin sign-in required.");
    const cleanId = sanitizeIdPart(insight.id);
    const path = `ai_insights/${cleanId}`;
    try {
      await clearTombstoneIfPresent("insight", cleanId);
      const ref = doc(db, "ai_insights", cleanId);
      const existing = await getDoc(ref);
      await setDoc(ref, {
        id: cleanId,
        title: insight.title.slice(0, 240),
        kind: insight.kind,
        publishState: insight.publishState,
        summary: (insight.summary || "").slice(0, 600),
        body: insight.body.slice(0, 8000),
        tags: (insight.tags || []).slice(0, 12),
        authorUid: existing.exists()
          ? (existing.data().authorUid as string)
          : auth.currentUser.uid,
        createdAt: existing.exists() ? existing.data().createdAt : serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const deleteInsight = async (insightId: string) => {
    if (!auth.currentUser || !isAdmin) throw new Error("Admin sign-in required.");
    const cleanId = sanitizeIdPart(insightId);
    const path = `ai_insights/${cleanId}`;
    try {
      await deleteDoc(doc(db, "ai_insights", cleanId));
      await createTombstoneIfBuiltin("insight", cleanId);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const saveEntry = async <T extends { id: string; publishState?: "published" | "draft"; order?: number }>(
    kind: PortfolioEntryKind,
    item: T,
    explicitOrder?: number
  ) => {
    if (!auth.currentUser || !isAdmin) throw new Error("Admin sign-in required.");
    const cleanItemId = sanitizeIdPart(item.id);
    const docId = makeEntryDocId(kind, cleanItemId);
    const path = `portfolio_entries/${docId}`;
    try {
      await clearTombstoneIfPresent(kind, cleanItemId);
      const ref = doc(db, "portfolio_entries", docId);
      const existing = await getDoc(ref);
      const orderVal =
        typeof explicitOrder === "number"
          ? explicitOrder
          : typeof item.order === "number"
          ? item.order
          : existing.exists()
          ? Number(existing.data().order ?? 0)
          : 0;
      const clampedOrder = Math.max(-1000, Math.min(10000, orderVal));
      const publishState = item.publishState || "published";
      const cleanData: Record<string, unknown> = {
        ...item,
        id: cleanItemId,
        publishState,
        order: clampedOrder,
      };
      await setDoc(ref, {
        id: docId,
        kind,
        order: clampedOrder,
        publishState,
        data: cleanData,
        authorUid: existing.exists()
          ? (existing.data().authorUid as string)
          : auth.currentUser.uid,
        createdAt: existing.exists() ? existing.data().createdAt : serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  };

  const deleteEntry = async (kind: PortfolioEntryKind, itemId: string) => {
    if (!auth.currentUser || !isAdmin) throw new Error("Admin sign-in required.");
    const cleanItemId = sanitizeIdPart(itemId);
    const docId = makeEntryDocId(kind, cleanItemId);
    const path = `portfolio_entries/${docId}`;
    try {
      await deleteDoc(doc(db, "portfolio_entries", docId));
      await createTombstoneIfBuiltin(kind, cleanItemId);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const reorderEntries = async <T extends { id: string; publishState?: "published" | "draft"; order?: number }>(
    kind: PortfolioEntryKind,
    orderedItems: T[]
  ) => {
    if (!auth.currentUser || !isAdmin) throw new Error("Admin sign-in required.");
    for (let idx = 0; idx < orderedItems.length; idx++) {
      const item = orderedItems[idx];
      await saveEntry(kind, { ...item, order: idx }, idx);
    }
  };

  const seedCatalogToFirestore = async () => {
    if (!auth.currentUser || !isAdmin) throw new Error("Admin sign-in required.");
    try {
      await deleteDoc(doc(db, "portfolio_projects", "koranest"));
    } catch {
      // Ignore if absent
    }
    try {
      await deleteDoc(doc(db, "research_items", "mas-agentic-publication"));
    } catch {
      // Ignore if absent
    }
    for (const p of CASE_STUDIES) {
      if (!tombstoneSets.project.has(p.id)) await saveProject(p);
    }
    for (const r of RESEARCH_ITEMS) {
      if (!tombstoneSets.research.has(r.id)) await saveResearch(r);
    }
    for (const c of CERTIFICATIONS) {
      if (!tombstoneSets.certification.has(c.id)) await saveCertification(c);
    }
    await saveProfile(editableProfile);
    for (const ins of DEFAULT_INSIGHTS) {
      if (!tombstoneSets.insight.has(ins.id)) await saveInsight(ins);
    }
  };

  const exportPortfolioBackup = (): PortfolioBackupBundle => ({
    exportedAt: new Date().toISOString(),
    version: 3,
    profile: editableProfile,
    projects: allProjects,
    research: allResearch,
    certifications: allCertifications,
    insights: allInsights,
    experiences: allExperiences,
    skillGroups: allSkillGroups,
    education: allEducation,
    achievements: allAchievements,
    testimonials: allTestimonials,
    compactProjects: allCompactProjects,
    roadmap: allRoadmap,
    discrepancies: allDiscrepancies,
    leadership: allLeadership,
  });

  const importPortfolioBackup = async (bundle: Partial<PortfolioBackupBundle>) => {
    if (!auth.currentUser || !isAdmin) throw new Error("Admin sign-in required.");
    if (bundle.profile) await saveProfile(bundle.profile);
    if (Array.isArray(bundle.projects)) {
      for (const p of bundle.projects) await saveProject(p);
    }
    if (Array.isArray(bundle.research)) {
      for (const r of bundle.research) await saveResearch(r);
    }
    if (Array.isArray(bundle.certifications)) {
      for (const c of bundle.certifications) await saveCertification(c);
    }
    if (Array.isArray(bundle.insights)) {
      for (const ins of bundle.insights) await saveInsight(ins);
    }
    if (Array.isArray(bundle.experiences)) {
      for (let i = 0; i < bundle.experiences.length; i++) {
        await saveEntry("experience", bundle.experiences[i], i);
      }
    }
    if (Array.isArray(bundle.skillGroups)) {
      for (let i = 0; i < bundle.skillGroups.length; i++) {
        await saveEntry("skill_group", bundle.skillGroups[i], i);
      }
    }
    if (Array.isArray(bundle.education)) {
      for (let i = 0; i < bundle.education.length; i++) {
        await saveEntry("education", bundle.education[i], i);
      }
    }
    if (Array.isArray(bundle.achievements)) {
      for (let i = 0; i < bundle.achievements.length; i++) {
        await saveEntry("achievement", bundle.achievements[i], i);
      }
    }
    if (Array.isArray(bundle.testimonials)) {
      for (let i = 0; i < bundle.testimonials.length; i++) {
        await saveEntry("testimonial", bundle.testimonials[i], i);
      }
    }
    if (Array.isArray(bundle.compactProjects)) {
      for (let i = 0; i < bundle.compactProjects.length; i++) {
        await saveEntry("compact_project", bundle.compactProjects[i], i);
      }
    }
    if (Array.isArray(bundle.roadmap)) {
      for (let i = 0; i < bundle.roadmap.length; i++) {
        await saveEntry("roadmap", bundle.roadmap[i], i);
      }
    }
    if (Array.isArray(bundle.discrepancies)) {
      for (let i = 0; i < bundle.discrepancies.length; i++) {
        await saveEntry("audit", bundle.discrepancies[i], i);
      }
    }
    if (Array.isArray(bundle.leadership)) {
      for (let i = 0; i < bundle.leadership.length; i++) {
        await saveEntry("leadership_impact", bundle.leadership[i], i);
      }
    }
  };

  return {
    user,
    authReady,
    isAdmin,
    firestoreOnline,
    allProjects,
    publicProjects,
    allResearch,
    publicResearch,
    allCertifications,
    publicCertifications,
    allInsights,
    publicInsights,
    allExperiences,
    publicExperiences,
    allSkillGroups,
    publicSkillGroups,
    allEducation,
    publicEducation,
    allAchievements,
    publicAchievements,
    allTestimonials,
    publicTestimonials,
    allCompactProjects,
    publicCompactProjects,
    allRoadmap,
    publicRoadmap,
    allDiscrepancies,
    publicDiscrepancies,
    allLeadership,
    publicLeadership,
    dbTombstones,
    dbMessages,
    dbPathfinderEvents,
    pathfinderCatalog,
    editableProfile,
    signInAdmin,
    signOutAdmin,
    getAdminIdToken,
    saveProject,
    reorderProjects,
    deleteProject,
    saveResearch,
    deleteResearch,
    saveCertification,
    deleteCertification,
    saveProfile,
    savePathfinderCatalog,
    recordPathfinderEvent,
    submitContactMessage,
    updateContactMessage,
    deleteContactMessage,
    saveInsight,
    deleteInsight,
    saveEntry,
    deleteEntry,
    reorderEntries,
    restoreTombstone,
    seedCatalogToFirestore,
    exportPortfolioBackup,
    importPortfolioBackup,
  };
}
