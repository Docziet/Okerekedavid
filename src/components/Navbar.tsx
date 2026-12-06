import { useState } from "react";
import { Compass, Menu, X } from "lucide-react";
import type { EditableProfileData } from "../types/portfolio";
import { ScrollProgressBar } from "./motion/MotionPrimitives";
import { BrandLogo } from "./brand/BrandLogo";

export type AppView = "portfolio" | "cv" | "atelier" | "pathfinder";

interface NavbarProps {
  activeView: AppView;
  theme?: "light" | "dark";
  profileData?: EditableProfileData;
  onNavigateView: (view: AppView, sectionId?: string) => void;
}

export default function Navbar({
  activeView,
  theme = "light",
  profileData,
  onNavigateView,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const vis = profileData?.sectionVisibility;
  const brandName = profileData?.shortName?.trim() || "Okereke David Chidozie";

  const handleLinkClick = (view: AppView, sectionId?: string) => {
    setMobileOpen(false);
    onNavigateView(view, sectionId);
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 dark:border-slate-800/80 bg-[#F4F6FB]/90 dark:bg-[#050914]/90 backdrop-blur-md">
      <div className="max-w-[1240px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Compact Vector DO Brand Lockup */}
        <button
          type="button"
          onClick={() => handleLinkClick("portfolio", "top")}
          aria-label={`${brandName} — Return to top`}
          className="inline-flex items-center whitespace-nowrap shrink-0 cursor-pointer rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
        >
          <BrandLogo variant="compact" theme={theme} animateReveal />
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 lg:gap-7 text-sm font-medium text-[#475569] dark:text-slate-400"
        >
          {vis?.projects !== false && (
            <button
              type="button"
              onClick={() => handleLinkClick("portfolio", "projects")}
              className="hover:text-[#0B1120] dark:hover:text-white hover:underline underline-offset-8 decoration-[#1D4ED8]/50 dark:decoration-blue-400/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Projects
            </button>
          )}
          {vis?.leadership !== false && (
            <button
              type="button"
              onClick={() => handleLinkClick("portfolio", "leadership")}
              className="hover:text-[#0B1120] dark:hover:text-white hover:underline underline-offset-8 decoration-[#1D4ED8]/50 dark:decoration-blue-400/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Leadership
            </button>
          )}
          {(vis?.research !== false || vis?.insights !== false) && (
            <button
              type="button"
              onClick={() => handleLinkClick("portfolio", "research")}
              className="hover:text-[#0B1120] dark:hover:text-white hover:underline underline-offset-8 decoration-[#1D4ED8]/50 dark:decoration-blue-400/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Research
            </button>
          )}
          {vis?.experience !== false && (
            <button
              type="button"
              onClick={() => handleLinkClick("portfolio", "experience")}
              className="hover:text-[#0B1120] dark:hover:text-white hover:underline underline-offset-8 decoration-[#1D4ED8]/50 dark:decoration-blue-400/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Experience
            </button>
          )}
          {(vis?.skills !== false || vis?.education !== false || vis?.certifications !== false) && (
            <button
              type="button"
              onClick={() => handleLinkClick("portfolio", "skills")}
              className="hover:text-[#0B1120] dark:hover:text-white hover:underline underline-offset-8 decoration-[#1D4ED8]/50 dark:decoration-blue-400/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Skills
            </button>
          )}
          {vis?.pathfinder !== false && (
            <button
              type="button"
              onClick={() => handleLinkClick("pathfinder")}
              className={`inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeView === "pathfinder"
                  ? "text-[#1D4ED8] dark:text-blue-400 font-semibold underline underline-offset-8 decoration-2"
                  : "hover:text-[#0B1120] dark:hover:text-white hover:underline underline-offset-8 decoration-[#1D4ED8]/50 dark:decoration-blue-400/60"
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-sky-400" />
              <span>Pathfinder AI</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => handleLinkClick("cv")}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === "cv"
                ? "text-[#1D4ED8] dark:text-blue-400 font-semibold underline underline-offset-8 decoration-2"
                : "hover:text-[#0B1120] dark:hover:text-white hover:underline underline-offset-8 decoration-[#1D4ED8]/50 dark:decoration-blue-400/60"
            }`}
          >
            Visual CV
          </button>
        </nav>

        {/* Zone 3: Single Primary Action + Tablet/Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick("portfolio", "contact")}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            Connect
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 dark:border-slate-800 text-[#0B1120] dark:text-white cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Scroll Reading Progress Bar on main portfolio view */}
      {activeView === "portfolio" && <ScrollProgressBar />}

      {/* Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-[#F4F6FB] dark:bg-[#050914] px-6 py-4 space-y-1.5">
          <button
            type="button"
            onClick={() => handleLinkClick("portfolio", "projects")}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#0B1120] dark:text-slate-200"
          >
            Projects &amp; Case Studies
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick("portfolio", "leadership")}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#0B1120] dark:text-slate-200"
          >
            Leadership &amp; Impact
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick("portfolio", "research")}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#0B1120] dark:text-slate-200"
          >
            Academic Research
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick("portfolio", "experience")}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#0B1120] dark:text-slate-200"
          >
            Experience
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick("portfolio", "skills")}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#0B1120] dark:text-slate-200"
          >
            Skills &amp; Credentials
          </button>
          {vis?.pathfinder !== false && (
            <button
              type="button"
              onClick={() => handleLinkClick("pathfinder")}
              className="flex items-center gap-2 w-full text-left py-2.5 text-sm font-semibold text-[#1D4ED8] dark:text-sky-400"
            >
              <Compass className="w-4 h-4" />
              <span>Pathfinder AI — Course &amp; Career Guide</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => handleLinkClick("cv")}
            className="block w-full text-left py-2.5 text-sm font-semibold text-[#1D4ED8] dark:text-blue-400"
          >
            Visual &amp; ATS CV
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick("portfolio", "contact")}
            className="mt-2 w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#1D4ED8] rounded-lg"
          >
            Connect
          </button>
        </div>
      )}
    </header>
  );
}
