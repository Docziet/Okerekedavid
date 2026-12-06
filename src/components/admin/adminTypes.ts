export { default as ConfirmDeleteButton } from "./ConfirmDeleteButton";

export type AdminTab =
  | "overview"
  | "messages"
  | "profile"
  | "projects"
  | "leadership"
  | "media"
  | "research"
  | "career"
  | "certifications"
  | "pathfinder"
  | "ai-assistant";

export interface AdminEditTarget {
  tab: AdminTab;
  subTab?: string;
  itemId?: string;
}

export const INPUT_CLS =
  "w-full px-3 py-2 text-xs rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FAF8F5] dark:bg-[#0D1015] text-[#111315] dark:text-zinc-100 focus:outline-none focus:border-[#1D4ED8]";

export const CARD_CLS =
  "rounded-2xl border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141A]";
