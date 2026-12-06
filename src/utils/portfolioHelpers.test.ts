import test from "node:test";
import assert from "node:assert/strict";
import {
  classifyVideoUrl,
  createDuplicateProjectDraft,
  filterLeadershipEntries,
  filterProjectsList,
  formatAnimatedMetricValue,
  parseAnimatedMetricValue,
  sortProjectsByOrder,
} from "./portfolioHelpers";
import type { LeadershipImpactItem, ProjectCaseStudy } from "../types/portfolio";

const makeProject = (overrides: Partial<ProjectCaseStudy> = {}): ProjectCaseStudy => ({
  id: "proj-1",
  title: "Sample Project",
  subtitle: "Subtitle",
  portfolioSection: "live",
  category: "EdTech",
  status: "Live",
  publishState: "published",
  featured: false,
  year: "2026",
  role: "Frontend Developer",
  summary: "Summary",
  mockupType: "jambyte",
  isConceptualMockup: false,
  layoutStyle: "hero-split",
  gallery: [
    {
      id: "m1",
      url: "/uploads/test.png",
      caption: "Screen",
      altText: "Screen",
      kind: "desktop",
      isFeatured: true,
      order: 0,
    },
  ],
  technologies: ["React"],
  links: [],
  overview: "Overview",
  problemStatement: "Problem",
  targetUsers: "Students",
  motivation: "Motivation",
  designApproach: "Design",
  keyFeatures: { implemented: [], developing: [], planned: [] },
  challenges: [],
  tradeoffs: [],
  lessonsLearned: [],
  futureImprovements: [],
  ...overrides,
});

test("sortProjectsByOrder prioritizes explicit numeric order then original sequence", () => {
  const sorted = sortProjectsByOrder([
    makeProject({ id: "b", order: 2 }),
    makeProject({ id: "c" }),
    makeProject({ id: "a", order: 0 }),
  ]);
  assert.deepEqual(
    sorted.map((p) => p.id),
    ["a", "b", "c"]
  );
});

test("filterProjectsList filters by section tab and category cleanly", () => {
  const list = [
    makeProject({ id: "1", portfolioSection: "live", category: "EdTech" }),
    makeProject({ id: "2", portfolioSection: "under-development", category: "FinTech" }),
    makeProject({ id: "3", portfolioSection: "live", category: "FinTech" }),
  ];
  assert.deepEqual(
    filterProjectsList(list, "live", "All").map((p) => p.id),
    ["1", "3"]
  );
  assert.deepEqual(
    filterProjectsList(list, "all", "FinTech").map((p) => p.id),
    ["2", "3"]
  );
  assert.deepEqual(
    filterProjectsList(list, "live", "FinTech").map((p) => p.id),
    ["3"]
  );
});

test("createDuplicateProjectDraft creates an independent draft copy", () => {
  const orig = makeProject({ id: "jambyte", title: "Jambyte", featured: true });
  const copy = createDuplicateProjectDraft(orig, "jambyte-copy", 12);
  assert.equal(copy.id, "jambyte-copy");
  assert.equal(copy.title, "Jambyte (Copy)");
  assert.equal(copy.publishState, "draft");
  assert.equal(copy.featured, false);
  assert.equal(copy.order, 12);
  assert.notEqual(copy.gallery[0].id, orig.gallery[0].id);
});

test("filterLeadershipEntries puts featured first then respects order and category", () => {
  const items: LeadershipImpactItem[] = [
    {
      id: "l1",
      title: "Program A",
      category: "Tech Education & Training",
      organization: "Kinplus",
      period: "2026",
      location: "Ado-Ekiti",
      roleType: "Instructor",
      shortDescription: "Desc",
      contribution: "Impact",
      media: [],
      featured: false,
      publishState: "published",
      order: 0,
    },
    {
      id: "l2",
      title: "Program B",
      category: "Leadership & Coordination",
      organization: "WCCRM",
      period: "2024",
      location: "Akure",
      roleType: "Coordinator",
      shortDescription: "Desc",
      contribution: "Impact",
      media: [],
      featured: true,
      publishState: "published",
      order: 5,
    },
  ];
  assert.deepEqual(
    filterLeadershipEntries(items, "All").map((i) => i.id),
    ["l2", "l1"]
  );
  assert.deepEqual(
    filterLeadershipEntries(items, "Tech Education & Training").map((i) => i.id),
    ["l1"]
  );
});

test("classifyVideoUrl safely classifies uploads, YouTube, Loom, Vimeo, and rejects javascript:", () => {
  assert.deepEqual(classifyVideoUrl("/uploads/demo_walkthrough.mp4"), {
    kind: "native",
    src: "/uploads/demo_walkthrough.mp4",
  });
  assert.deepEqual(classifyVideoUrl("https://youtu.be/dQw4w9WgXcQ"), {
    kind: "iframe",
    src: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    provider: "youtube",
  });
  assert.deepEqual(classifyVideoUrl("https://www.loom.com/share/abcdef1234567890"), {
    kind: "iframe",
    src: "https://www.loom.com/embed/abcdef1234567890",
    provider: "loom",
  });
  assert.deepEqual(classifyVideoUrl("https://vimeo.com/123456789"), {
    kind: "iframe",
    src: "https://player.vimeo.com/video/123456789",
    provider: "vimeo",
  });
  assert.equal(classifyVideoUrl("javascript:alert(1)"), null);
});

test("parseAnimatedMetricValue and formatAnimatedMetricValue handle verified KPI strings", () => {
  const p1 = parseAnimatedMetricValue("13,840");
  assert.equal(p1.animatable, true);
  assert.equal(p1.target, 13840);
  assert.equal(formatAnimatedMetricValue(p1, 13840), "13,840");

  const p2 = parseAnimatedMetricValue("170+");
  assert.equal(p2.animatable, true);
  assert.equal(p2.target, 170);
  assert.equal(formatAnimatedMetricValue(p2, 85), "85+");

  const p3 = parseAnimatedMetricValue("700+");
  assert.equal(p3.animatable, true);
  assert.equal(p3.target, 700);
  assert.equal(formatAnimatedMetricValue(p3, 350), "350+");
});
