import test from "node:test";
import assert from "node:assert/strict";
import {
  createInitialAssessmentState,
  generatePathfinderReport,
} from "./pathfinderEngine";

test("recommends Medicine/Nursing ahead of Computer Science for health-and-care student profile", () => {
  const state = createInitialAssessmentState("academic");
  state.subjectRatings = [
    { subject: "English Language", ability: "strong", enjoyed: true },
    { subject: "Mathematics", ability: "average", enjoyed: false },
    { subject: "Biology", ability: "strong", enjoyed: true },
    { subject: "Chemistry", ability: "strong", enjoyed: true },
    { subject: "Physics", ability: "average", enjoyed: false },
  ];
  state.questionResponses = {
    "acad-q1": ["aq1-help", "aq1-investigate"],
    "acad-q2": ["aq2-research"],
    "acad-q3": ["aq3-health"],
    "acad-q4": ["aq4-people"],
  };
  state.ikigai.problemsToSolve = "Helping hospital patients recover safely";

  const report = generatePathfinderReport(state);
  assert.ok(report.recommendations.length > 0);
  const topTitle = report.recommendations[0].title;
  assert.ok(
    topTitle.includes("Medicine") || topTitle.includes("Nursing") || topTitle.includes("Pharmacy"),
    `Expected clinical/health course at rank 1, got: ${topTitle}`
  );
  assert.equal(report.recommendations[0].kind, "academic");
});

test("recommends non-tech Arts/Social course when Law/Communication profile is strong", () => {
  const state = createInitialAssessmentState("academic");
  state.subjectRatings = [
    { subject: "English Language", ability: "strong", enjoyed: true },
    { subject: "Literature in English", ability: "strong", enjoyed: true },
    { subject: "Government", ability: "strong", enjoyed: true },
    { subject: "Mathematics", ability: "average", enjoyed: false },
  ];
  state.questionResponses = {
    "acad-q1": ["aq1-lead", "aq1-create"],
    "acad-q2": ["aq2-coordinate"],
    "acad-q3": ["aq3-justice"],
    "acad-q4": ["aq4-people"],
  };

  const report = generatePathfinderReport(state);
  const topNames = report.recommendations.slice(0, 2).map((r) => r.title);
  assert.ok(
    topNames.some((n) => n.includes("Law") || n.includes("Mass Communication")),
    `Expected Law or Mass Communication in top 2, got: ${topNames.join(", ")}`
  );
});

test("never lets strong Mathematics force Engineering when interests point to Economics/Data", () => {
  const state = createInitialAssessmentState("academic");
  state.subjectRatings = [
    { subject: "Mathematics", ability: "strong", enjoyed: true },
    { subject: "Economics", ability: "strong", enjoyed: true },
    { subject: "English Language", ability: "strong", enjoyed: true },
    { subject: "Physics", ability: "not-taken", enjoyed: false },
  ];
  state.questionResponses = {
    "acad-q1": ["aq1-organise", "aq1-lead"],
    "acad-q2": ["aq2-verify"],
    "acad-q3": ["aq3-economy"],
    "acad-q4": ["aq4-deep-study"],
  };

  const report = generatePathfinderReport(state);
  assert.ok(
    !report.recommendations[0].title.includes("Mechanical Engineering") &&
      !report.recommendations[0].title.includes("Electrical"),
    `Did not expect hardware engineering #1 for Economics/Quant profile, got ${report.recommendations[0].title}`
  );
});

test("financial constraints do not exclude ambitious courses and add scholarship guidance", () => {
  const state = createInitialAssessmentState("academic");
  state.circumstances.financialContext = "Requires scholarships or financial support";
  state.circumstances.scholarshipInterest = true;
  state.subjectRatings = [
    { subject: "English Language", ability: "strong", enjoyed: true },
    { subject: "Biology", ability: "strong", enjoyed: true },
    { subject: "Chemistry", ability: "strong", enjoyed: true },
    { subject: "Physics", ability: "strong", enjoyed: true },
    { subject: "Mathematics", ability: "strong", enjoyed: true },
  ];
  state.questionResponses = {
    "acad-q1": ["aq1-help", "aq1-investigate"],
    "acad-q3": ["aq3-health"],
  };

  const report = generatePathfinderReport(state);
  assert.ok(report.recommendations.some((r) => r.title.includes("Medicine")));
  assert.ok(report.circumstanceSupportNotes.some((n) => n.includes("NOT filtered out")));
});

test("flags contradiction when a student enjoys a subject they marked as struggling", () => {
  const state = createInitialAssessmentState("academic");
  state.subjectRatings = [
    { subject: "Mathematics", ability: "struggling", enjoyed: true },
    { subject: "Physics", ability: "average", enjoyed: false },
    { subject: "English Language", ability: "strong", enjoyed: true },
  ];
  state.questionResponses = {
    "acad-q1": ["aq1-investigate"],
    "acad-q2": ["aq2-research"],
  };

  const report = generatePathfinderReport(state);
  assert.ok(
    report.contradictionNotices.some((msg) => msg.includes("Mathematics")),
    "Expected contradiction notice acknowledging enjoyed-yet-struggling subject"
  );
});

test("emits uncertainty notice when assessment has minimal responses", () => {
  const state = createInitialAssessmentState("academic");
  const report = generatePathfinderReport(state);
  assert.ok(Boolean(report.uncertaintyNotice));
});

test("technology pathway recommends non-coding Design/Product roles when minimal code & visual traits dominate", () => {
  const state = createInitialAssessmentState("technology");
  state.techInterestAreas = ["Design and Product"];
  state.techBackground.triedProgramming = "Not yet";
  state.questionResponses = {
    "tech-q1": ["tq1-ui", "tq1-team"],
    "tech-q2": ["tq2-minimal-code"],
    "tech-q3": ["tq3-visual", "tq3-explain"],
  };

  const report = generatePathfinderReport(state);
  assert.equal(report.recommendations.length, 5);
  const topTitle = report.recommendations[0].title;
  assert.ok(
    topTitle.includes("UI/UX") ||
      topTitle.includes("Product Design") ||
      topTitle.includes("Product Management"),
    `Expected Design/Product career at rank 1, got: ${topTitle}`
  );
  assert.ok(report.roadmap.length >= 3);
});
