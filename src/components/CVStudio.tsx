import { useState } from "react";
import { ArrowLeft, Download, Printer, FileText, LayoutGrid } from "lucide-react";
import {
  ACHIEVEMENTS,
  ASSETS,
  CASE_STUDIES,
  CERTIFICATIONS,
  EDUCATION,
  EXPERIENCES,
  PROFILE,
  SKILL_GROUPS,
} from "../data/portfolioData";

import type {
  AchievementItem,
  CertificationItem,
  EditableProfileData,
  EducationItem,
  ExperienceItem,
  ProjectCaseStudy,
  SkillGroup,
} from "../types/portfolio";

interface CVStudioProps {
  onBackToPortfolio: () => void;
  profileData?: EditableProfileData;
  projects?: ProjectCaseStudy[];
  experiences?: ExperienceItem[];
  skillGroups?: SkillGroup[];
  education?: EducationItem[];
  achievements?: AchievementItem[];
  certifications?: CertificationItem[];
}

type CVVersion = "ats" | "visual";
type CVTrack = "frontend" | "ai";

export default function CVStudio({
  onBackToPortfolio,
  profileData,
  projects = CASE_STUDIES,
  experiences = EXPERIENCES,
  skillGroups = SKILL_GROUPS,
  education = EDUCATION,
  achievements = ACHIEVEMENTS,
  certifications = CERTIFICATIONS,
}: CVStudioProps) {
  const [version, setVersion] = useState<CVVersion>("visual");
  const [track, setTrack] = useState<CVTrack>("frontend");

  const fullName = profileData?.fullName || PROFILE.fullName;
  const location = profileData?.location || PROFILE.location;
  const phone = profileData?.phone || PROFILE.phone;
  const email = profileData?.email || PROFILE.email;
  const links = { ...PROFILE.links, ...(profileData?.links || {}) };
  const workQuote = profileData?.faithQuotes?.work || PROFILE.faithQuotes.work;

  const profileSummary =
    track === "frontend"
      ? "Computer Science graduate (4.32/5.00 CGPA, B.Tech) and M.Tech Information Technology candidate with 4+ years of digital product leadership and practical frontend instruction. Experienced in translating user-centered UI/UX designs into responsive web interfaces (HTML5, CSS3, JavaScript, React, Tailwind CSS), leading Datamesolution Technologies (13,840 users as of December 2026 alongside 1,000+ separate Google Play Store downloads), shipping Jambyte, BizMIO, and Dwellingly, serving as Learner Support & Engagement Officer across a 700+ user team at Brainbench (directly training 7 learners in UI/UX), and training 50+ aspiring developers while managing 170+ 3MTT students at Kinplus Technologies."
      : "Computer Science graduate (4.32/5.00 CGPA) and M.Tech Information Technology candidate researching multi-agent AI systems for precision crop management in Southwestern Nigeria and ongoing self-healing systems resilience. Combines Python programming, LLM API experimentation (Gemini, Groq, OpenRouter), and real-world product leadership (Datamesolution Technologies, Jambyte, Datamesolution Finance, BizMIO, Dwellingly, MentorGrid) to build grounded, user-centered software.";

  const pickProjects = (ids: string[]) =>
    ids
      .map((id) => projects.find((p) => p.id === id))
      .filter((p): p is ProjectCaseStudy => Boolean(p));

  const orderedProjects =
    track === "ai"
      ? pickProjects(["jambyte", "datamesolution-finance", "mentorgrid", "dwellingly", "datamesolution-evolution"])
      : pickProjects(["datamesolution-evolution", "jambyte", "bizmio", "dwellingly", "datamesolution-finance"]);

  const handlePrintPDF = () => {
    window.print();
  };

  const handleDownloadTxt = () => {
    const lines: string[] = [
      fullName.toUpperCase(),
      `${location} | ${phone} | ${email}`,
      `LinkedIn: ${links.linkedin} | GitHub: ${links.github}`,
      "",
      "PROFESSIONAL SUMMARY",
      profileSummary,
      "",
      "EDUCATION",
      ...education.flatMap((e) => [
        `${e.degree} — ${e.institution} (${e.period})`,
        `Status: ${e.status}`,
        ...e.details.map((d) => `- ${d}`),
        "",
      ]),
      "PROFESSIONAL & TEACHING EXPERIENCE",
      ...experiences.slice(0, 7).flatMap((exp) => [
        `${exp.role} | ${exp.organization} | ${exp.period}`,
        ...exp.highlights.map((h) => `- ${h}`),
        "",
      ]),
      "SELECTED PROJECTS",
      ...orderedProjects.map(
        (p) => `- ${p.title} (${p.status}): ${p.summary} [${p.technologies.join(", ")}]`
      ),
      "",
      "SKILLS",
      ...skillGroups.map(
        (g) => `${g.category}: ${g.skills.map((s) => s.name).join(", ")}`
      ),
      "",
      "CERTIFICATIONS",
      ...certifications.map(
        (c) => `- ${c.title} — ${c.issuer} (${c.year}, ${c.status})`
      ),
    ];

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fullName.replace(/\s+/g, "_")}_${track.toUpperCase()}_ATS_CV.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#F3F1EC] dark:bg-[#090B0E] py-8 px-4 sm:px-6">
      {/* Studio Controls Toolbar (Hidden on Print) */}
      <div className="no-print max-w-[1000px] mx-auto mb-6 p-4 rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141A] flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={onBackToPortfolio}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#111315] dark:text-zinc-200 border border-stone-200 dark:border-zinc-800 rounded-lg hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Portfolio</span>
          </button>

          {/* Version A vs Version B Switcher */}
          <div className="flex flex-wrap items-center gap-1 p-1 max-w-full rounded-lg bg-stone-100 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setVersion("visual")}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                version === "visual"
                  ? "bg-white dark:bg-[#1B202A] text-[#111315] dark:text-white shadow-sm"
                  : "text-[#525866] dark:text-zinc-400"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Version B: Visual CV</span>
            </button>
            <button
              type="button"
              onClick={() => setVersion("ats")}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                version === "ats"
                  ? "bg-white dark:bg-[#1B202A] text-[#111315] dark:text-white shadow-sm"
                  : "text-[#525866] dark:text-zinc-400"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Version A: ATS-Friendly</span>
            </button>
          </div>

          {/* Track Switcher */}
          <div className="flex flex-wrap items-center gap-1 p-1 max-w-full rounded-lg bg-stone-100 dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setTrack("frontend")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                track === "frontend"
                  ? "bg-[#1D4ED8] text-white"
                  : "text-[#525866] dark:text-zinc-400"
              }`}
            >
              Frontend &amp; Product
            </button>
            <button
              type="button"
              onClick={() => setTrack("ai")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                track === "ai"
                  ? "bg-[#1D4ED8] text-white"
                  : "text-[#525866] dark:text-zinc-400"
              }`}
            >
              AI &amp; Research
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#111315] dark:text-zinc-200 border border-stone-300 dark:border-zinc-700 rounded-lg hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export .TXT</span>
          </button>
          <button
            type="button"
            onClick={handlePrintPDF}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Save / Print PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Document Container */}
      <div className="print-only-cv max-w-[960px] mx-auto bg-white text-[#111315] rounded-2xl border border-stone-200 shadow-lg overflow-hidden">
        {version === "ats" ? (
          /* VERSION A: CLEAN ATS-FRIENDLY CV */
          <article className="p-8 sm:p-12 space-y-6 text-[13px] leading-relaxed font-sans">
            <header className="border-b border-stone-300 pb-4">
              <h1 className="text-2xl font-bold tracking-tight text-[#111315]">
                {fullName.toUpperCase()}
              </h1>
              <p className="text-xs text-[#374151] mt-1">
                {location} | {phone} |{" "}
                <a href={`mailto:${email}`} className="underline">
                  {email}
                </a>{" "}
                |{" "}
                <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className="underline">
                  linkedin.com/in/davidokereke
                </a>{" "}
                |{" "}
                <a href={links.github} target="_blank" rel="noopener noreferrer" className="underline">
                  github.com/Docziet
                </a>
              </p>
            </header>

            <section>
              <h2 className="text-xs font-bold tracking-wider uppercase text-[#111315] border-b border-stone-200 pb-1 mb-2">
                Professional Profile
              </h2>
              <p className="text-[#1F2937]">{profileSummary}</p>
            </section>

            <section>
              <h2 className="text-xs font-bold tracking-wider uppercase text-[#111315] border-b border-stone-200 pb-1 mb-2">
                Education
              </h2>
              <div className="space-y-3">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <div className="flex flex-wrap justify-between font-semibold text-[#111315]">
                      <span>
                        {edu.degree} — {edu.institution}
                      </span>
                      <span className="font-mono-nums text-xs">{edu.period}</span>
                    </div>
                    <div className="text-xs text-[#4B5563] mb-1">{edu.status}</div>
                    <ul className="list-disc pl-5 space-y-0.5 text-[#1F2937]">
                      {edu.details.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-xs font-bold tracking-wider uppercase text-[#111315] border-b border-stone-200 pb-1 mb-2">
                Professional &amp; Teaching Experience
              </h2>
              <div className="space-y-3.5">
                {experiences.slice(0, 7).map((exp) => (
                  <div key={exp.id}>
                    <div className="flex flex-wrap justify-between font-semibold text-[#111315]">
                      <span>
                        {exp.role} | {exp.organization}
                      </span>
                      <span className="font-mono-nums text-xs">{exp.period}</span>
                    </div>
                    <div className="text-xs text-[#4B5563] mb-1">{exp.location}</div>
                    <ul className="list-disc pl-5 space-y-0.5 text-[#1F2937]">
                      {exp.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-xs font-bold tracking-wider uppercase text-[#111315] border-b border-stone-200 pb-1 mb-2">
                Selected Projects &amp; Products
              </h2>
              <ul className="space-y-2 text-[#1F2937]">
                {orderedProjects.map((p) => (
                  <li key={p.id}>
                    <span className="font-semibold text-[#111315]">{p.title}</span> ({p.status} ·{" "}
                    {p.technologies.slice(0, 4).join(", ")}): {p.summary}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="text-xs font-bold tracking-wider uppercase text-[#111315] border-b border-stone-200 pb-1 mb-2">
                Technical &amp; Product Skills
              </h2>
              <div className="space-y-1.5 text-[#1F2937]">
                {skillGroups.map((g) => (
                  <p key={g.id}>
                    <strong className="text-[#111315]">{g.category}:</strong>{" "}
                    {g.skills.map((s) => `${s.name} (${s.evidenceLevel})`).join(" · ")}
                  </p>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-xs font-bold tracking-wider uppercase text-[#111315] border-b border-stone-200 pb-1 mb-2">
                Certifications &amp; Honours
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 list-disc pl-5 text-[#1F2937]">
                {certifications.map((c) => (
                  <li key={c.id}>
                    {c.title} — {c.issuer} ({c.year}, {c.status})
                  </li>
                ))}
              </ul>
            </section>
          </article>
        ) : (
          /* VERSION B: VISUAL EDITORIAL CV */
          <article className="grid grid-cols-1 md:grid-cols-12">
            {/* Left Executive Sidebar (4 cols) */}
            <aside className="md:col-span-4 bg-[#111315] text-white p-7 space-y-6">
              <div className="flex items-center gap-4">
                <img
                  src={ASSETS.portraitSuit}
                  alt={fullName}
                  className="w-20 h-20 rounded-xl object-cover object-top border border-white/20 shrink-0"
                />
                <div>
                  <h1 className="font-display text-xl font-bold leading-tight">
                    {fullName}
                  </h1>
                  <p className="text-xs text-blue-300 mt-1">
                    {track === "frontend"
                      ? "Frontend Developer · Product Lead"
                      : "M.Tech IT · Emerging AI Engineer"}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-zinc-300 border-t border-white/15 pt-4">
                <div className="font-mono-nums text-[11px] uppercase tracking-wider text-zinc-400 mb-2">
                  Contact &amp; Links
                </div>
                <div>{location}</div>
                <div>{phone}</div>
                <div>
                  <a href={`mailto:${email}`} className="underline text-blue-300">
                    {email}
                  </a>
                </div>
                <div>
                  <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className="underline">
                    linkedin.com/in/davidokereke
                  </a>
                </div>
                <div>
                  <a href={links.github} target="_blank" rel="noopener noreferrer" className="underline">
                    github.com/Docziet
                  </a>
                </div>
                <div>
                  <a href={links.datamesolution} target="_blank" rel="noopener noreferrer" className="underline">
                    datamesolution.com
                  </a>
                </div>
              </div>

              {/* Education */}
              <div className="space-y-3 border-t border-white/15 pt-4">
                <div className="font-mono-nums text-[11px] uppercase tracking-wider text-zinc-400">
                  Education
                </div>
                {education.map((edu) => (
                  <div key={edu.id} className="space-y-0.5 text-xs">
                    <div className="font-semibold text-white">{edu.degree}</div>
                    <div className="text-zinc-300">{edu.institution}</div>
                    <div className="font-mono-nums text-[11px] text-blue-300">
                      {edu.period} · {edu.status}
                    </div>
                  </div>
                ))}
              </div>

              {/* Evidence-Based Skills Summary */}
              <div className="space-y-3 border-t border-white/15 pt-4">
                <div className="font-mono-nums text-[11px] uppercase tracking-wider text-zinc-400">
                  Core Competencies
                </div>
                {skillGroups.slice(0, 4).map((group) => (
                  <div key={group.id} className="space-y-1">
                    <div className="text-xs font-semibold text-white">{group.category}</div>
                    <p className="text-[11px] text-zinc-300 leading-relaxed">
                      {group.skills.map((s) => s.name).join(" · ")}
                    </p>
                  </div>
                ))}
              </div>

              {/* Honours */}
              <div className="space-y-2 border-t border-white/15 pt-4">
                <div className="font-mono-nums text-[11px] uppercase tracking-wider text-zinc-400">
                  Scholarships &amp; Honours
                </div>
                <ul className="space-y-1.5 text-[11px] text-zinc-300">
                  {achievements.slice(0, 4).map((a) => (
                    <li key={a.id || a.title}>
                      <span className="font-semibold text-white">{a.title}</span> ({a.period})
                    </li>
                  ))}
                </ul>
              </div>
            </aside>

            {/* Right Main Editorial Body (8 cols) */}
            <div className="md:col-span-8 p-7 sm:p-9 space-y-6 text-xs leading-relaxed">
              {/* Profile */}
              <section className="space-y-2">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#1D4ED8] border-b border-stone-200 pb-1">
                  Executive Profile
                </h2>
                <p className="text-[#374151] text-[13px]">{profileSummary}</p>
                <p className="italic text-[#525866] text-[11px] pt-1">
                  &ldquo;{workQuote.text}&rdquo; — {workQuote.reference}
                </p>
              </section>

              {/* Experience Timeline */}
              <section className="space-y-3">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#1D4ED8] border-b border-stone-200 pb-1">
                  Experience &amp; Instruction Timeline
                </h2>
                <div className="space-y-3.5">
                  {experiences.slice(0, 5).map((exp) => (
                    <div key={exp.id} className="space-y-1">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-semibold text-[13px] text-[#111315]">
                          {exp.role} · <span className="text-[#1D4ED8]">{exp.organization}</span>
                        </h3>
                        <span className="font-mono-nums text-[11px] text-[#525866]">
                          {exp.period}
                        </span>
                      </div>
                      <ul className="list-disc pl-4 space-y-0.5 text-[#374151]">
                        {exp.highlights.slice(0, 2).map((h) => (
                          <li key={h}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              {/* Selected Projects */}
              <section className="space-y-3">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#1D4ED8] border-b border-stone-200 pb-1">
                  Selected Product &amp; AI Builds
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {orderedProjects.slice(0, 4).map((p) => (
                    <div
                      key={p.id}
                      className="p-3 rounded-xl border border-stone-200 bg-[#FAF8F5] space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-bold text-[13px] text-[#111315]">
                          {p.title}
                        </span>
                        <span className="font-mono-nums text-[10px] font-semibold text-[#1D4ED8]">
                          {p.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#374151] leading-snug">{p.summary}</p>
                      <p className="font-mono-nums text-[10px] text-[#525866]">
                        {p.technologies.slice(0, 3).join(" · ")}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Certifications */}
              <section className="space-y-2">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#1D4ED8] border-b border-stone-200 pb-1">
                  Certifications &amp; Ongoing Study
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-[#374151]">
                  {certifications.map((c) => (
                    <div key={c.id}>
                      <span className="font-semibold text-[#111315]">{c.title}</span> — {c.issuer} (
                      {c.year} · {c.status})
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
