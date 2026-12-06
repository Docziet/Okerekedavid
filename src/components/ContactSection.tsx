import { useRef, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import emailjs from "@emailjs/browser";
import toast from "react-hot-toast";
import { Copy, Check, Mail, ArrowUpRight, Phone, MapPin, Inbox } from "lucide-react";
import { DEFAULT_EDITABLE_PROFILE, PROFILE } from "../data/portfolioData";
import type { EditableProfileData } from "../types/portfolio";
import { sanitizeSafeHref } from "../lib/urlSafety";
import type { AdminEditTarget } from "./admin/adminTypes";
import { SectionAdminBar } from "./InlineAdminBar";
import CreativeBackground from "./CreativeBackground";
import { MagneticWrap } from "./motion/MotionPrimitives";

interface ContactSectionProps {
  profileData?: EditableProfileData;
  isAdmin?: boolean;
  unreadMessagesCount?: number;
  onOpenCV: () => void;
  onOpenAdmin?: (target: AdminEditTarget) => void;
  onSubmitMessage?: (input: {
    senderName: string;
    senderEmail: string;
    subject?: string;
    message: string;
    emailForwardStatus: "sent" | "failed" | "skipped";
    emailForwardError?: string;
  }) => Promise<string>;
}

const COOLDOWN_MS = 10_000;

function extractEmailJsError(err: unknown): string {
  if (!err) return "EmailJS failed";
  if (typeof err === "object" && err !== null) {
    const rec = err as { status?: number; text?: string; message?: string };
    if (rec.status || rec.text) {
      return `HTTP ${rec.status ?? "?"}: ${rec.text || rec.message || "Error"}`;
    }
    if (rec.message) return rec.message;
  }
  return String(err);
}

export default function ContactSection({
  profileData,
  isAdmin = false,
  unreadMessagesCount = 0,
  onOpenCV,
  onOpenAdmin,
  onSubmitMessage,
}: ContactSectionProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const lastSubmitAtRef = useRef<number>(0);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [statusNote, setStatusNote] = useState("");
  const [copied, setCopied] = useState(false);

  const email = profileData?.email || PROFILE.email;
  const phone = profileData?.phone || PROFILE.phone;
  const location = profileData?.location || PROFILE.location;
  const links = { ...PROFILE.links, ...(profileData?.links || {}) };
  const emailjsConfig = {
    ...DEFAULT_EDITABLE_PROFILE.emailjsConfig!,
    ...(profileData?.emailjsConfig || {}),
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      toast.success("Email copied to clipboard");
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Could not copy email");
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formRef.current || sending) return;

    const formData = new FormData(formRef.current);
    const honeypot = String(formData.get("company_website") || "").trim();
    if (honeypot) {
      formRef.current.reset();
      setStatus("success");
      setStatusNote("Message received.");
      return;
    }

    const now = Date.now();
    if (now - lastSubmitAtRef.current < COOLDOWN_MS) {
      toast.error("Please wait a few seconds before sending another message.");
      return;
    }

    const senderName = String(formData.get("user_name") || "").trim();
    const senderEmail = String(formData.get("user_email") || "").trim();
    const subject = String(formData.get("subject") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (senderName.length < 1 || senderName.length > 120) {
      toast.error("Please enter your name (up to 120 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (message.length < 5) {
      toast.error("Please write at least 5 characters in your message.");
      return;
    }

    setSending(true);
    setStatus("idle");
    setStatusNote("");

    let emailForwardStatus: "sent" | "failed" | "skipped" = "skipped";
    let emailForwardError = "";

    if (
      emailjsConfig.enabled &&
      emailjsConfig.serviceId &&
      emailjsConfig.templateId &&
      emailjsConfig.publicKey
    ) {
      try {
        await emailjs.send(
          emailjsConfig.serviceId,
          emailjsConfig.templateId,
          {
            user_name: senderName,
            user_email: senderEmail,
            subject: subject || "New Portfolio Inquiry",
            message,
            to_email: email,
          },
          emailjsConfig.publicKey
        );
        emailForwardStatus = "sent";
      } catch (err) {
        emailForwardStatus = "failed";
        emailForwardError = extractEmailJsError(err).slice(0, 300);
      }
    }

    let savedToInbox = false;
    if (onSubmitMessage) {
      try {
        await onSubmitMessage({
          senderName,
          senderEmail,
          subject,
          message,
          emailForwardStatus,
          emailForwardError,
        });
        savedToInbox = true;
      } catch {
        savedToInbox = false;
      }
    }

    lastSubmitAtRef.current = Date.now();

    if (savedToInbox || emailForwardStatus === "sent") {
      setStatus("success");
      setStatusNote(
        emailForwardStatus === "sent"
          ? "Message sent & saved to David's inbox."
          : "Message saved directly to David's portfolio inbox."
      );
      toast.success("Message delivered — thank you for reaching out!");
      formRef.current.reset();
    } else {
      setStatus("error");
      setStatusNote(`Delivery unavailable — please email ${email} directly.`);
      toast.error(`Delivery unavailable. Please email ${email} directly.`);
    }

    setSending(false);
  };

  const socialProfiles = [
    { label: "LinkedIn", url: sanitizeSafeHref(links.linkedin) },
    { label: "GitHub", url: sanitizeSafeHref(links.github) },
    { label: "Datamesolution", url: sanitizeSafeHref(links.datamesolution) },
    { label: "Facebook", url: sanitizeSafeHref(links.facebook) },
  ].filter((item): item is { label: string; url: string } => Boolean(item.url));

  return (
    <section
      id="contact"
      className="relative py-24 lg:py-28 bg-[#081020] dark:bg-[#050914] text-slate-100 overflow-hidden"
    >
      <CreativeBackground variant="closing-stage" />

      <div className="relative max-w-[1240px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Closing Stage Editorial Column (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <p className="font-mono-nums text-xs font-semibold tracking-wider text-sky-400 uppercase">
                  08. Contact &amp; Availability
                </p>
                {isAdmin && onOpenAdmin && (
                  <div className="flex flex-wrap items-center gap-2">
                    <SectionAdminBar
                      label="Atelier: Contact"
                      onEdit={() => onOpenAdmin({ tab: "profile", subTab: "contact-links" })}
                    />
                    <button
                      type="button"
                      onClick={() => onOpenAdmin({ tab: "messages" })}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-md border border-blue-400/35 bg-blue-500/15 text-sky-300 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Inbox className="w-3 h-3" />
                      <span>
                        Open Inbox{unreadMessagesCount > 0 ? ` (${unreadMessagesCount} new)` : ""}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              <h2
                className="font-display text-2xl md:text-[2.1rem] font-bold tracking-tight text-white leading-[1.15]"
                style={{ textWrap: "balance" }}
              >
                Let&apos;s build{" "}
                <span className="bg-gradient-to-r from-sky-300 via-blue-300 to-violet-300 bg-clip-text text-transparent">
                  thoughtful systems
                </span>{" "}
                together.
              </h2>

              <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
                Available for Frontend Development / Software Engineering internships, product design
                collaborations, technology education, and applied AI engineering initiatives.
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-white/10 text-sm">
              <div className="flex items-center justify-between gap-3 py-1.5">
                <a
                  href={`mailto:${email}`}
                  className="inline-flex items-center gap-2.5 font-medium text-white hover:text-sky-300 transition-colors"
                >
                  <Mail className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>{email}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-white/15 bg-white/[0.05] text-slate-200 hover:bg-white/[0.1] hover:text-white cursor-pointer transition-colors"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>

              <div className="flex items-center gap-2.5 py-1 text-slate-300">
                <Phone className="w-4 h-4 text-sky-400 shrink-0" />
                <a
                  href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                  className="hover:underline font-mono-nums hover:text-white"
                >
                  {phone}
                </a>
              </div>

              <div className="flex items-center gap-2.5 py-1 text-slate-300">
                <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
                <span>{location}</span>
              </div>
            </div>

            {/* Verified External Profiles */}
            <div className="pt-4 border-t border-white/10 space-y-3">
              <div className="text-xs font-mono-nums font-semibold text-slate-400 uppercase tracking-wider">
                Verified Profiles &amp; Live Work
              </div>
              <div className="flex flex-wrap gap-2.5">
                {socialProfiles.map((item) => (
                  <a
                    key={item.label}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-white/15 bg-white/[0.04] text-slate-100 hover:border-sky-400/60 hover:bg-white/[0.08] transition-colors"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-sky-300" />
                  </a>
                ))}
                <button
                  type="button"
                  onClick={onOpenCV}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-white text-[#081020] hover:bg-sky-100 transition-colors cursor-pointer"
                >
                  <span>Download Visual / ATS CV</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Contact Form (7 cols) — Crisp Elevated Surface */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              className="p-6 md:p-8 rounded-2xl border border-white/15 bg-white dark:bg-[#0B1325] text-[#0B1120] dark:text-slate-100 space-y-5 shadow-2xl"
            >
              {/* Hidden honeypot against automated spam */}
              <input
                type="text"
                name="company_website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="user_name"
                    className="block text-xs font-semibold text-[#0B1120] dark:text-slate-200"
                  >
                    Full Name
                  </label>
                  <input
                    id="user_name"
                    type="text"
                    name="user_name"
                    required
                    maxLength={120}
                    placeholder="Your name or organization"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-[#0B1120] dark:text-white focus:outline-2 focus:outline-[#1D4ED8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="user_email"
                    className="block text-xs font-semibold text-[#0B1120] dark:text-slate-200"
                  >
                    Email Address
                  </label>
                  <input
                    id="user_email"
                    type="email"
                    name="user_email"
                    required
                    maxLength={160}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-[#0B1120] dark:text-white focus:outline-2 focus:outline-[#1D4ED8]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="subject"
                  className="block text-xs font-semibold text-[#0B1120] dark:text-slate-200"
                >
                  Subject <span className="font-normal text-[#475569] dark:text-slate-400">(Optional)</span>
                </label>
                <input
                  id="subject"
                  type="text"
                  name="subject"
                  maxLength={180}
                  placeholder="Internship inquiry, freelance project, collaboration..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-[#0B1120] dark:text-white focus:outline-2 focus:outline-[#1D4ED8]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="message"
                  className="block text-xs font-semibold text-[#0B1120] dark:text-slate-200"
                >
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  minLength={5}
                  maxLength={4000}
                  rows={5}
                  placeholder="Share details about an internship opportunity, product build, or collaboration..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F4F6FB] dark:bg-[#050914] text-[#0B1120] dark:text-white focus:outline-2 focus:outline-[#1D4ED8]"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <MagneticWrap>
                  <button
                    type="submit"
                    disabled={sending}
                    className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 rounded-xl transition-colors cursor-pointer min-h-[44px] shadow-md shadow-blue-900/15"
                  >
                    {sending ? "Sending Message..." : "Send Message"}
                  </button>
                </MagneticWrap>

                {status === "success" && (
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {statusNote || "Message sent successfully."}
                  </p>
                )}
                {status === "error" && (
                  <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
                    {statusNote || `Delivery failed — email ${email} directly.`}
                  </p>
                )}
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
