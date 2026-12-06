import { PROFILE } from "../data/portfolioData";
import type { EditableProfileData } from "../types/portfolio";
import { sanitizeSafeHref } from "../lib/urlSafety";
import { BrandLogo } from "./brand/BrandLogo";
import { BRAND_TOKENS } from "../styles/brandTokens";

interface FooterProps {
  profileData?: EditableProfileData;
  onOpenCV: () => void;
}

export default function Footer({
  profileData,
  onOpenCV,
}: FooterProps) {
  const shortName = profileData?.shortName?.trim() || PROFILE.shortName;
  const links = { ...PROFILE.links, ...(profileData?.links || {}) };
  const linkedin = sanitizeSafeHref(links.linkedin);
  const github = sanitizeSafeHref(links.github);
  const datamesolution = sanitizeSafeHref(links.datamesolution);

  return (
    <footer className="no-print relative border-t border-white/10 bg-[#050914] pt-12 pb-22 lg:pb-12 text-slate-400 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[2px] opacity-80"
        style={{ background: BRAND_TOKENS.gradients.accentUnderline }}
      />

      <div className="max-w-[1240px] mx-auto px-6 lg:pr-56 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-7 border-b border-white/10">
          <BrandLogo variant="primary" tone="dark" showPhrase={true} />

          <div className="md:text-right space-y-1">
            <p className="font-display text-sm font-semibold italic text-white">
              {BRAND_TOKENS.identity.statement}
            </p>
            <p className="text-[11px] text-slate-400">
              {BRAND_TOKENS.identity.pillars.join(" · ")}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <p>
            &copy; {new Date().getFullYear()} {shortName} Crafted in Nigeria.
          </p>

          <div className="flex flex-wrap items-center gap-5">
            {linkedin && (
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                LinkedIn
              </a>
            )}
            {github && (
              <a
                href={github}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                GitHub
              </a>
            )}
            {datamesolution && (
              <a
                href={datamesolution}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Datamesolution
              </a>
            )}
            <button
              type="button"
              onClick={onOpenCV}
              className="font-semibold text-sky-400 hover:underline cursor-pointer"
            >
              Visual &amp; ATS CV
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
