import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Toaster } from "react-hot-toast";
import { usePortfolioStore } from "./hooks/usePortfolioStore";
import type { ProjectCaseStudy, ResearchItem } from "./types/portfolio";
import Navbar, { type AppView } from "./components/Navbar";
import Hero from "./components/Hero";
import AboutSection from "./components/AboutSection";
import ProjectsSection from "./components/ProjectsSection";
import LeadershipImpactSection from "./components/LeadershipImpactSection";
import ResearchSection from "./components/ResearchSection";
import ExperienceSection from "./components/ExperienceSection";
import SkillsEducationSection from "./components/SkillsEducationSection";
import StrategyRoadmapSection from "./components/StrategyRoadmapSection";
import PathfinderSpotlightSection from "./components/pathfinder/PathfinderSpotlightSection";
import PathfinderHub, {
  type PathfinderSubroute,
} from "./components/pathfinder/PathfinderHub";
import ContactSection from "./components/ContactSection";
import Footer from "./components/Footer";
import CVStudio from "./components/CVStudio";
import AdminStudio from "./components/AdminStudio";
import AskDavidWidget from "./components/AskDavidWidget";
import RecruiterModal from "./components/RecruiterModal";
import type { AdminEditTarget } from "./components/admin/adminTypes";
import { DEFAULT_EDITABLE_PROFILE } from "./data/portfolioData";

interface ParsedLocationRoute {
  view: AppView;
  pathfinderSubroute: PathfinderSubroute;
}

function parseLocationRoute(): ParsedLocationRoute {
  if (typeof window === "undefined") {
    return { view: "portfolio", pathfinderSubroute: "landing" };
  }
  const path = window.location.pathname.replace(/\/+$/, "").toLowerCase() || "/";
  const hash = window.location.hash.toLowerCase();

  if (path === "/admin" || hash === "#atelier" || hash === "#admin") {
    return { view: "atelier", pathfinderSubroute: "landing" };
  }
  if (path === "/cv" || hash === "#cv") {
    return { view: "cv", pathfinderSubroute: "landing" };
  }
  if (path === "/pathfinder/academic") {
    return { view: "pathfinder", pathfinderSubroute: "academic" };
  }
  if (path === "/pathfinder/technology") {
    return { view: "pathfinder", pathfinderSubroute: "technology" };
  }
  if (path === "/pathfinder/assessment") {
    return { view: "pathfinder", pathfinderSubroute: "assessment" };
  }
  if (path === "/pathfinder/results") {
    return { view: "pathfinder", pathfinderSubroute: "results" };
  }
  if (path === "/pathfinder/roadmap") {
    return { view: "pathfinder", pathfinderSubroute: "roadmap" };
  }
  if (path.startsWith("/pathfinder") || hash.startsWith("#pathfinder")) {
    return { view: "pathfinder", pathfinderSubroute: "landing" };
  }
  return { view: "portfolio", pathfinderSubroute: "landing" };
}

function buildPathForPathfinderSubroute(subroute: PathfinderSubroute): string {
  return subroute === "landing" ? "/pathfinder" : `/pathfinder/${subroute}`;
}

export default function App() {
  const store = usePortfolioStore();

  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("theme") === "dark" ? "dark" : "light";
    }
    return "light";
  });

  const initialRoute = parseLocationRoute();
  const [activeView, setActiveView] = useState<AppView>(initialRoute.view);
  const [pathfinderSubroute, setPathfinderSubroute] =
    useState<PathfinderSubroute>(initialRoute.pathfinderSubroute);

  const [selectedProject, setSelectedProject] =
    useState<ProjectCaseStudy | null>(null);
  const [selectedResearch, setSelectedResearch] = useState<ResearchItem | null>(
    null
  );
  const [recruiterOpen, setRecruiterOpen] = useState(false);
  const [askDavidOpen, setAskDavidOpen] = useState(false);
  const [adminEditTarget, setAdminEditTarget] =
    useState<AdminEditTarget | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    const syncRoute = () => {
      const parsed = parseLocationRoute();
      setActiveView(parsed.view);
      setPathfinderSubroute(parsed.pathfinderSubroute);
    };
    const handleKeyShortcut = (e: KeyboardEvent) => {
      if (e.altKey && e.shiftKey && e.key.toLowerCase() === "d") {
        e.preventDefault();
        setActiveView((prev) => {
          const next = prev === "atelier" ? "portfolio" : "atelier";
          window.history.pushState(
            null,
            "",
            next === "atelier" ? "/admin" : "/"
          );
          return next;
        });
      }
    };
    window.addEventListener("popstate", syncRoute);
    window.addEventListener("hashchange", syncRoute);
    window.addEventListener("keydown", handleKeyShortcut);
    return () => {
      window.removeEventListener("popstate", syncRoute);
      window.removeEventListener("hashchange", syncRoute);
      window.removeEventListener("keydown", handleKeyShortcut);
    };
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleNavigateView = (view: AppView, sectionId?: string) => {
    setActiveView(view);
    if (view === "cv") {
      if (window.location.pathname !== "/cv") {
        window.history.pushState(null, "", "/cv");
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (view === "atelier") {
      if (window.location.pathname !== "/admin") {
        window.history.pushState(null, "", "/admin");
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (view === "pathfinder") {
      setPathfinderSubroute("landing");
      if (window.location.pathname !== "/pathfinder") {
        window.history.pushState(null, "", "/pathfinder");
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (
      window.location.pathname !== "/" ||
      window.location.hash === "#cv" ||
      window.location.hash === "#atelier"
    ) {
      window.history.pushState(null, "", sectionId && sectionId !== "top" ? `/#${sectionId}` : "/");
    }

    if (sectionId) {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }, 80);
    }
  };

  const handleNavigatePathfinderSubroute = (subroute: PathfinderSubroute) => {
    setActiveView("pathfinder");
    setPathfinderSubroute(subroute);
    const targetPath = buildPathForPathfinderSubroute(subroute);
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, "", targetPath);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openAdminWithTarget = (target?: AdminEditTarget) => {
    setAdminEditTarget(target ? { ...target } : null);
    handleNavigateView("atelier");
  };

  const handleOpenProjectFromModal = (project: ProjectCaseStudy) => {
    handleNavigateView("portfolio");
    setSelectedProject(project);
  };

  const handleOpenResearchFromModal = (item: ResearchItem) => {
    handleNavigateView("portfolio");
    setSelectedResearch(item);
  };

  const vis = {
    ...DEFAULT_EDITABLE_PROFILE.sectionVisibility!,
    ...(store.editableProfile.sectionVisibility || {}),
  };

  const showSkillsGroup =
    vis.skills || vis.education || vis.certifications;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F4F6FB] dark:bg-[#050914] text-[#0B1120] dark:text-[#F1F5F9] transition-colors duration-200">
        <Toaster position="bottom-right" />
        <Navbar
          activeView={activeView}
          theme={theme}
          profileData={store.editableProfile}
          onNavigateView={handleNavigateView}
        />

        <AnimatePresence mode="wait">
          {activeView === "cv" ? (
            <motion.main
              key="view-cv"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <CVStudio
                profileData={store.editableProfile}
                projects={store.publicProjects}
                experiences={store.publicExperiences}
                skillGroups={store.publicSkillGroups}
                education={store.publicEducation}
                achievements={store.publicAchievements}
                certifications={store.publicCertifications}
                onBackToPortfolio={() => handleNavigateView("portfolio", "top")}
              />
            </motion.main>
          ) : activeView === "atelier" ? (
            <motion.main
              key="view-workspace"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <AdminStudio
                user={store.user}
                isAdmin={store.isAdmin}
                firestoreOnline={store.firestoreOnline}
                allProjects={store.allProjects}
                allCompactProjects={store.allCompactProjects}
                allLeadership={store.allLeadership}
                allResearch={store.allResearch}
                allCertifications={store.allCertifications}
                allInsights={store.allInsights}
                allExperiences={store.allExperiences}
                allSkillGroups={store.allSkillGroups}
                allEducation={store.allEducation}
                allAchievements={store.allAchievements}
                allTestimonials={store.allTestimonials}
                allRoadmap={store.allRoadmap}
                allDiscrepancies={store.allDiscrepancies}
                dbTombstones={store.dbTombstones}
                dbMessages={store.dbMessages}
                dbPathfinderEvents={store.dbPathfinderEvents}
                pathfinderCatalog={store.pathfinderCatalog}
                editableProfile={store.editableProfile}
                initialEditTarget={adminEditTarget}
                onSignIn={store.signInAdmin}
                onSignOut={store.signOutAdmin}
                getAdminIdToken={store.getAdminIdToken}
                onSaveProject={store.saveProject}
                onReorderProjects={store.reorderProjects}
                onDeleteProject={store.deleteProject}
                onSaveResearch={store.saveResearch}
                onDeleteResearch={store.deleteResearch}
                onSaveCertification={store.saveCertification}
                onDeleteCertification={store.deleteCertification}
                onSaveProfile={store.saveProfile}
                onSavePathfinderCatalog={store.savePathfinderCatalog}
                onSubmitTestMessage={store.submitContactMessage}
                onUpdateMessage={store.updateContactMessage}
                onDeleteMessage={store.deleteContactMessage}
                onSaveInsight={store.saveInsight}
                onDeleteInsight={store.deleteInsight}
                onSaveEntry={store.saveEntry}
                onDeleteEntry={store.deleteEntry}
                onReorderEntries={store.reorderEntries}
                onRestoreTombstone={store.restoreTombstone}
                onSeedCatalog={store.seedCatalogToFirestore}
                onExportBackup={store.exportPortfolioBackup}
                onImportBackup={store.importPortfolioBackup}
                onBackToPortfolio={() => handleNavigateView("portfolio", "top")}
              />
            </motion.main>
          ) : activeView === "pathfinder" ? (
            <motion.main
              key="view-pathfinder"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <PathfinderHub
                catalog={store.pathfinderCatalog}
                subroute={pathfinderSubroute}
                onNavigateSubroute={handleNavigatePathfinderSubroute}
                onRecordEvent={store.recordPathfinderEvent}
                onBackToPortfolio={() => handleNavigateView("portfolio", "top")}
              />
            </motion.main>
          ) : (
            <motion.main
              key="view-portfolio"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <Hero
                theme={theme}
                profileData={store.editableProfile}
                projects={store.publicProjects}
                isAdmin={store.isAdmin}
                onToggleTheme={toggleTheme}
                onOpenCV={() => handleNavigateView("cv")}
                onOpenRecruiter={() => setRecruiterOpen(true)}
                onOpenAskDavid={() => setAskDavidOpen(true)}
                onOpenAdmin={openAdminWithTarget}
              />

              {vis.about ? (
                <AboutSection
                  profileData={store.editableProfile}
                  testimonials={store.publicTestimonials}
                  isAdmin={store.isAdmin}
                  onOpenAdmin={openAdminWithTarget}
                  onDeleteTestimonial={(id) =>
                    store.deleteEntry("testimonial", id)
                  }
                />
              ) : (
                store.isAdmin && (
                  <HiddenSectionNotice
                    label="About & Testimonials"
                    onRestore={() =>
                      openAdminWithTarget({ tab: "overview", subTab: "visibility" })
                    }
                  />
                )
              )}

              {vis.projects ? (
                <ProjectsSection
                  projects={store.publicProjects}
                  compactProjects={store.publicCompactProjects}
                  selectedProject={selectedProject}
                  onSelectProject={setSelectedProject}
                  isAdmin={store.isAdmin}
                  onOpenAdmin={openAdminWithTarget}
                  onDeleteProject={store.deleteProject}
                  onDeleteCompactProject={(id) =>
                    store.deleteEntry("compact_project", id)
                  }
                />
              ) : (
                store.isAdmin && (
                  <HiddenSectionNotice
                    label="Projects & Case Studies"
                    onRestore={() =>
                      openAdminWithTarget({ tab: "overview", subTab: "visibility" })
                    }
                  />
                )
              )}

              {vis.leadership ? (
                <LeadershipImpactSection
                  items={store.publicLeadership}
                  isAdmin={store.isAdmin}
                  onOpenAdmin={openAdminWithTarget}
                  onDeleteItem={(id) =>
                    store.deleteEntry("leadership_impact", id)
                  }
                />
              ) : (
                store.isAdmin && (
                  <HiddenSectionNotice
                    label="Leadership, Community & Impact"
                    onRestore={() =>
                      openAdminWithTarget({ tab: "overview", subTab: "visibility" })
                    }
                  />
                )
              )}

              {(vis.research || vis.insights) ? (
                <ResearchSection
                  researchItems={store.publicResearch}
                  insights={store.publicInsights}
                  selectedResearch={selectedResearch}
                  onSelectResearch={setSelectedResearch}
                  showResearch={vis.research}
                  showInsights={vis.insights}
                  isAdmin={store.isAdmin}
                  onOpenAdmin={openAdminWithTarget}
                  onDeleteResearch={store.deleteResearch}
                  onDeleteInsight={store.deleteInsight}
                />
              ) : (
                store.isAdmin && (
                  <HiddenSectionNotice
                    label="Academic Research & Insights"
                    onRestore={() =>
                      openAdminWithTarget({ tab: "overview", subTab: "visibility" })
                    }
                  />
                )
              )}

              {vis.experience ? (
                <ExperienceSection
                  experiences={store.publicExperiences}
                  profileData={store.editableProfile}
                  isAdmin={store.isAdmin}
                  onOpenAdmin={openAdminWithTarget}
                  onDeleteExperience={(id) =>
                    store.deleteEntry("experience", id)
                  }
                />
              ) : (
                store.isAdmin && (
                  <HiddenSectionNotice
                    label="Experience & Teaching"
                    onRestore={() =>
                      openAdminWithTarget({ tab: "overview", subTab: "visibility" })
                    }
                  />
                )
              )}

              {showSkillsGroup ? (
                <SkillsEducationSection
                  skillGroups={store.publicSkillGroups}
                  education={store.publicEducation}
                  achievements={store.publicAchievements}
                  certifications={store.publicCertifications}
                  showSkills={vis.skills}
                  showEducation={vis.education}
                  showCertifications={vis.certifications}
                  isAdmin={store.isAdmin}
                  onOpenAdmin={openAdminWithTarget}
                  onDeleteSkillGroup={(id) =>
                    store.deleteEntry("skill_group", id)
                  }
                  onDeleteEducation={(id) => store.deleteEntry("education", id)}
                  onDeleteAchievement={(id) =>
                    store.deleteEntry("achievement", id)
                  }
                  onDeleteCertification={store.deleteCertification}
                />
              ) : (
                store.isAdmin && (
                  <HiddenSectionNotice
                    label="Skills, Education & Certifications"
                    onRestore={() =>
                      openAdminWithTarget({ tab: "overview", subTab: "visibility" })
                    }
                  />
                )
              )}

              {vis.strategy ? (
                <StrategyRoadmapSection
                  roadmap={store.publicRoadmap}
                  discrepancies={store.publicDiscrepancies}
                  isAdmin={store.isAdmin}
                  onOpenAdmin={openAdminWithTarget}
                  onDeleteRoadmap={(id) => store.deleteEntry("roadmap", id)}
                  onDeleteDiscrepancy={(id) => store.deleteEntry("audit", id)}
                />
              ) : (
                store.isAdmin && (
                  <HiddenSectionNotice
                    label="Career Strategy & Verification Audit"
                    onRestore={() =>
                      openAdminWithTarget({ tab: "overview", subTab: "visibility" })
                    }
                  />
                )
              )}

              {vis.pathfinder !== false ? (
                <PathfinderSpotlightSection
                  onLaunchPathfinder={(sub) =>
                    handleNavigatePathfinderSubroute(sub || "landing")
                  }
                />
              ) : (
                store.isAdmin && (
                  <HiddenSectionNotice
                    label="Pathfinder AI Spotlight"
                    onRestore={() =>
                      openAdminWithTarget({ tab: "overview", subTab: "visibility" })
                    }
                  />
                )
              )}

              {vis.contact ? (
                <ContactSection
                  profileData={store.editableProfile}
                  isAdmin={store.isAdmin}
                  unreadMessagesCount={
                    store.dbMessages.filter((m) => m.status === "new").length
                  }
                  onOpenCV={() => handleNavigateView("cv")}
                  onOpenAdmin={openAdminWithTarget}
                  onSubmitMessage={store.submitContactMessage}
                />
              ) : (
                store.isAdmin && (
                  <HiddenSectionNotice
                    label="Contact Section"
                    onRestore={() =>
                      openAdminWithTarget({ tab: "overview", subTab: "visibility" })
                    }
                  />
                )
              )}
            </motion.main>
          )}
        </AnimatePresence>

        <Footer
          profileData={store.editableProfile}
          onOpenCV={() => handleNavigateView("cv")}
        />

        <RecruiterModal
          open={recruiterOpen}
          onClose={() => setRecruiterOpen(false)}
          profileData={store.editableProfile}
          publicProjects={store.publicProjects}
          experiences={store.publicExperiences}
          education={store.publicEducation}
          onOpenCV={() => handleNavigateView("cv")}
          onOpenProject={handleOpenProjectFromModal}
        />

        {activeView !== "atelier" && (
          <AskDavidWidget
            open={askDavidOpen}
            onOpen={() => setAskDavidOpen(true)}
            onClose={() => setAskDavidOpen(false)}
            profileData={store.editableProfile}
            publicProjects={store.publicProjects}
            publicResearch={store.publicResearch}
            experiences={store.publicExperiences}
            education={store.publicEducation}
            onSelectProject={handleOpenProjectFromModal}
            onSelectResearch={handleOpenResearchFromModal}
          />
        )}
      </div>
    </MotionConfig>
  );
}

function HiddenSectionNotice({
  label,
  onRestore,
}: {
  label: string;
  onRestore: () => void;
}) {
  return (
    <div className="border-b border-slate-200 dark:border-slate-800 bg-amber-50/70 dark:bg-amber-950/20 py-3 px-6">
      <div className="max-w-[1240px] mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-amber-800 dark:text-amber-300">
        <span>
          <strong>Hidden Public Section:</strong> {label} is currently hidden from public visitors.
        </span>
        <button
          type="button"
          onClick={onRestore}
          className="px-2.5 py-1 rounded border border-amber-300 dark:border-amber-800 bg-white dark:bg-[#0B0F18] font-semibold cursor-pointer"
        >
          Manage Visibility
        </button>
      </div>
    </div>
  );
}
