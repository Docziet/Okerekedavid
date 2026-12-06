import { useState } from "react";
import emailjs from "@emailjs/browser";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Copy,
  Inbox,
  Loader2,
  Mail,
  MailCheck,
  Reply,
  Save,
  Search,
  Send,
  Settings,
} from "lucide-react";
import { DEFAULT_EDITABLE_PROFILE } from "../../data/portfolioData";
import type {
  ContactMessageItem,
  ContactMessageStatus,
  EditableProfileData,
  EmailJsConfig,
} from "../../types/portfolio";
import { CARD_CLS, ConfirmDeleteButton, INPUT_CLS } from "./adminTypes";

interface MessagesInboxTabProps {
  messages: ContactMessageItem[];
  editableProfile: EditableProfileData;
  busy: boolean;
  setBusy: (busy: boolean) => void;
  onUpdateMessage: (
    messageId: string,
    status: ContactMessageStatus,
    adminNotes?: string
  ) => Promise<void>;
  onDeleteMessage: (messageId: string) => Promise<void>;
  onSubmitTestMessage: (input: {
    senderName: string;
    senderEmail: string;
    subject?: string;
    message: string;
    emailForwardStatus: "sent" | "failed" | "skipped";
    emailForwardError?: string;
  }) => Promise<string>;
  onSaveProfile: (profile: EditableProfileData) => Promise<void>;
}

const STATUS_BADGE: Record<ContactMessageStatus, string> = {
  new: "bg-blue-50 dark:bg-blue-950/40 text-[#1D4ED8] dark:text-blue-400 border-blue-200 dark:border-blue-900",
  read: "bg-stone-100 dark:bg-zinc-900 text-[#525866] dark:text-zinc-300 border-stone-200 dark:border-zinc-800",
  replied:
    "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900",
  archived:
    "bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-900",
};

function formatDateTime(iso?: string): string {
  if (!iso) return "Just now";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function extractEmailJsError(err: unknown): string {
  if (!err) return "Unknown EmailJS error";
  if (typeof err === "object" && err !== null) {
    const rec = err as { status?: number; text?: string; message?: string };
    if (rec.status || rec.text) {
      return `HTTP ${rec.status ?? "?"}: ${rec.text || rec.message || "Request rejected"}`;
    }
    if (rec.message) return rec.message;
  }
  return String(err);
}

export default function MessagesInboxTab({
  messages,
  editableProfile,
  busy,
  setBusy,
  onUpdateMessage,
  onDeleteMessage,
  onSubmitTestMessage,
  onSaveProfile,
}: MessagesInboxTabProps) {
  const [filter, setFilter] = useState<"all" | ContactMessageStatus>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [showEmailSettings, setShowEmailSettings] = useState(false);

  const initialEmailConfig: EmailJsConfig = {
    ...DEFAULT_EDITABLE_PROFILE.emailjsConfig!,
    ...(editableProfile.emailjsConfig || {}),
  };
  const [emailConfig, setEmailConfig] = useState<EmailJsConfig>(initialEmailConfig);

  const [testingEmailJs, setTestingEmailJs] = useState(false);
  const [diagnosticResult, setDiagnosticResult] = useState<{
    ok: boolean;
    summary: string;
    detail?: string;
    checkedAt: string;
  } | null>(null);

  const counts = {
    all: messages.length,
    new: messages.filter((m) => m.status === "new").length,
    read: messages.filter((m) => m.status === "read").length,
    replied: messages.filter((m) => m.status === "replied").length,
    archived: messages.filter((m) => m.status === "archived").length,
  };

  const filteredMessages = messages.filter((msg) => {
    if (filter !== "all" && msg.status !== filter) return false;
    if (!searchTerm.trim()) return true;
    const hay = `${msg.senderName} ${msg.senderEmail} ${msg.subject || ""} ${msg.message}`.toLowerCase();
    return hay.includes(searchTerm.trim().toLowerCase());
  });

  const handleTestEmailJsOnly = async () => {
    if (!emailConfig.enabled) {
      setDiagnosticResult({
        ok: false,
        summary: "EmailJS forwarding is currently disabled in settings.",
        detail: "Messages still save directly into this Firestore Inbox. Enable EmailJS below if you also want email alerts.",
        checkedAt: new Date().toLocaleTimeString(),
      });
      return;
    }

    try {
      setTestingEmailJs(true);
      await emailjs.send(
        emailConfig.serviceId.trim(),
        emailConfig.templateId.trim(),
        {
          user_name: "Portfolio Inbox Diagnostic",
          user_email: editableProfile.email || "docziet@gmail.com",
          subject: "Contact Form Delivery Check",
          message: "Live diagnostic test from Private Atelier Messages Inbox.",
          to_email: editableProfile.email || "docziet@gmail.com",
        },
        emailConfig.publicKey.trim()
      );
      setDiagnosticResult({
        ok: true,
        summary: "EmailJS responded 200 OK — instant email alerts are working!",
        detail: `Service ${emailConfig.serviceId} delivered the test payload cleanly.`,
        checkedAt: new Date().toLocaleTimeString(),
      });
      toast.success("EmailJS connection verified (200 OK).");
    } catch (err) {
      const msg = extractEmailJsError(err);
      setDiagnosticResult({
        ok: false,
        summary: "EmailJS forwarding failed (visitors' messages will STILL be saved here in Firestore Inbox).",
        detail: `${msg}. Fix: log into dashboard.emailjs.com, reconnect your Gmail OAuth token for ${emailConfig.serviceId}, or enter updated IDs below.`,
        checkedAt: new Date().toLocaleTimeString(),
      });
      toast.error("EmailJS returned an error — see diagnostic details.");
    } finally {
      setTestingEmailJs(false);
    }
  };

  const handleRunFullPipelineTest = async () => {
    try {
      setTestingEmailJs(true);
      let emailStatus: "sent" | "failed" | "skipped" = "skipped";
      let emailError = "";

      if (emailConfig.enabled && emailConfig.serviceId && emailConfig.templateId && emailConfig.publicKey) {
        try {
          await emailjs.send(
            emailConfig.serviceId.trim(),
            emailConfig.templateId.trim(),
            {
              user_name: "End-to-End Test Visitor",
              user_email: editableProfile.email || "docziet@gmail.com",
              subject: "Portfolio End-to-End Contact Test",
              message: "Automated end-to-end check verifying both Firestore Inbox persistence and EmailJS forwarding.",
              to_email: editableProfile.email || "docziet@gmail.com",
            },
            emailConfig.publicKey.trim()
          );
          emailStatus = "sent";
        } catch (err) {
          emailStatus = "failed";
          emailError = extractEmailJsError(err);
        }
      }

      const id = await onSubmitTestMessage({
        senderName: "End-to-End Test Visitor",
        senderEmail: editableProfile.email || "docziet@gmail.com",
        subject: "Portfolio End-to-End Contact Test",
        message: "Automated end-to-end check verifying both Firestore Inbox persistence and EmailJS forwarding.",
        emailForwardStatus: emailStatus,
        emailForwardError: emailError,
      });

      setDiagnosticResult({
        ok: emailStatus === "sent",
        summary:
          emailStatus === "sent"
            ? `Full test passed: saved to Firestore (${id}) AND EmailJS delivered 200 OK.`
            : `Saved to Firestore Inbox (${id}), but EmailJS forwarding ${emailStatus === "skipped" ? "is skipped" : "failed"}.`,
        detail: emailError || "You can delete this test message below once verified.",
        checkedAt: new Date().toLocaleTimeString(),
      });
      toast.success("Test inquiry saved to your Messages Inbox.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Pipeline test failed.");
    } finally {
      setTestingEmailJs(false);
    }
  };

  const handleSaveEmailConfig = async () => {
    try {
      setBusy(true);
      await onSaveProfile({
        ...editableProfile,
        emailjsConfig: {
          enabled: emailConfig.enabled,
          serviceId: emailConfig.serviceId.trim(),
          templateId: emailConfig.templateId.trim(),
          publicKey: emailConfig.publicKey.trim(),
        },
      });
      toast.success("Saved email forwarding settings.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save email settings.");
    } finally {
      setBusy(false);
    }
  };

  const handleCopyEmail = async (addr: string) => {
    try {
      await navigator.clipboard.writeText(addr);
      toast.success(`Copied ${addr}`);
    } catch {
      toast.error("Could not copy email address.");
    }
  };

  return (
    <div className="space-y-5 text-xs">
      {/* Top Diagnostic & Setup Card */}
      <div className={`${CARD_CLS} p-6 space-y-4`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 font-mono-nums font-semibold text-[#1D4ED8] dark:text-blue-400">
              <Inbox className="w-3.5 h-3.5" />
              <span>Built-In Messages Inbox + Email Forwarding</span>
            </div>
            <h2 className="font-display font-bold text-base text-[#111315] dark:text-white">
              Visitor Inquiries &amp; Delivery Diagnostics
            </h2>
            <p className="text-[#525866] dark:text-zinc-400 max-w-2xl leading-relaxed">
              Every submission from the public &ldquo;Message Me&rdquo; form is saved directly into this private Firestore inbox—even if EmailJS is disconnected—so no recruiter or client inquiry is ever lost.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={testingEmailJs || busy}
              onClick={handleTestEmailJsOnly}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold border border-stone-300 dark:border-zinc-700 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              {testingEmailJs ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <MailCheck className="w-3.5 h-3.5 text-[#1D4ED8] dark:text-blue-400" />
              )}
              <span>Test EmailJS Connection</span>
            </button>
            <button
              type="button"
              disabled={testingEmailJs || busy}
              onClick={handleRunFullPipelineTest}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Test Inbox Entry</span>
            </button>
            <button
              type="button"
              onClick={() => setShowEmailSettings((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 font-semibold border border-stone-300 dark:border-zinc-700 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>{showEmailSettings ? "Hide EmailJS Config" : "EmailJS Config"}</span>
            </button>
          </div>
        </div>

        {diagnosticResult && (
          <div
            className={`p-4 rounded-xl border space-y-1 ${
              diagnosticResult.ok
                ? "bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900 text-emerald-900 dark:text-emerald-200"
                : "bg-amber-50/80 dark:bg-amber-950/25 border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200"
            }`}
          >
            <div className="flex items-center justify-between gap-2 font-semibold">
              <span className="inline-flex items-center gap-1.5">
                {diagnosticResult.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                )}
                <span>{diagnosticResult.summary}</span>
              </span>
              <span className="font-mono-nums text-[11px] opacity-75">
                {diagnosticResult.checkedAt}
              </span>
            </div>
            {diagnosticResult.detail && (
              <p className="text-[11px] leading-relaxed opacity-90 pl-5">
                {diagnosticResult.detail}
              </p>
            )}
          </div>
        )}

        {showEmailSettings && (
          <div className="p-4 rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#FAF8F5] dark:bg-[#0D1015] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-sm text-[#111315] dark:text-white">
                  EmailJS Forwarding Settings
                </h3>
                <p className="text-[#525866] dark:text-zinc-400">
                  Update your EmailJS IDs here if you reconnect Gmail or create a new EmailJS template (no code changes needed).
                </p>
              </div>
              <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={emailConfig.enabled}
                  onChange={(e) =>
                    setEmailConfig({ ...emailConfig, enabled: e.target.checked })
                  }
                  className="rounded border-stone-300"
                />
                <span>Enable EmailJS Forwarding</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="space-y-1">
                <span className="font-semibold">Service ID</span>
                <input
                  type="text"
                  value={emailConfig.serviceId}
                  onChange={(e) =>
                    setEmailConfig({ ...emailConfig, serviceId: e.target.value })
                  }
                  placeholder="service_..."
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Template ID</span>
                <input
                  type="text"
                  value={emailConfig.templateId}
                  onChange={(e) =>
                    setEmailConfig({ ...emailConfig, templateId: e.target.value })
                  }
                  placeholder="template_..."
                  className={INPUT_CLS}
                />
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Public Key</span>
                <input
                  type="text"
                  value={emailConfig.publicKey}
                  onChange={(e) =>
                    setEmailConfig({ ...emailConfig, publicKey: e.target.value })
                  }
                  placeholder="Public key"
                  className={INPUT_CLS}
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[11px] text-[#525866] dark:text-zinc-400">
                Template params sent: <code>user_name</code>, <code>user_email</code>, <code>subject</code>, <code>message</code>, <code>to_email</code>.
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={handleSaveEmailConfig}
                className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Email Settings</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Inbox Filter & List */}
      <div className={`${CARD_CLS} p-6 space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-200 dark:border-zinc-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {(["all", "new", "read", "replied", "archived"] as const).map((statusKey) => (
              <button
                key={statusKey}
                type="button"
                onClick={() => setFilter(statusKey)}
                className={`px-3 py-1.5 rounded-lg border font-semibold capitalize cursor-pointer whitespace-nowrap shrink-0 ${
                  filter === statusKey
                    ? "bg-[#1D4ED8] border-[#1D4ED8] text-white"
                    : "border-stone-200 dark:border-zinc-800 bg-[#FAF8F5] dark:bg-[#0D1015] text-[#525866] dark:text-zinc-300"
                }`}
              >
                {statusKey} ({counts[statusKey]})
              </button>
            ))}
          </div>

          <div className="relative min-w-[220px] flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-[#525866] dark:text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search sender, email, or message..."
              className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-stone-200 dark:border-zinc-800 bg-[#FAF8F5] dark:bg-[#0D1015] text-[#111315] dark:text-zinc-100 focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>
        </div>

        {filteredMessages.length === 0 ? (
          <div className="py-12 text-center space-y-2 text-[#525866] dark:text-zinc-400">
            <Mail className="w-7 h-7 mx-auto opacity-50" />
            <p className="font-semibold text-[#111315] dark:text-white">
              {messages.length === 0
                ? "No messages received yet."
                : "No messages match this filter."}
            </p>
            <p>
              Use &ldquo;Send Test Inbox Entry&rdquo; above or submit the public Contact form to verify a live entry.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredMessages.map((msg) => {
              const notesValue =
                noteDrafts[msg.id] !== undefined ? noteDrafts[msg.id] : msg.adminNotes || "";
              const mailtoSubject = encodeURIComponent(
                msg.subject ? `Re: ${msg.subject}` : "Re: Your message on David Okereke's portfolio"
              );
              const mailtoBody = encodeURIComponent(
                `\n\n--- Original Message from ${msg.senderName} ---\n${msg.message}`
              );

              return (
                <article
                  key={msg.id}
                  className="p-5 rounded-xl border border-stone-200 dark:border-zinc-800 bg-[#FAF8F5] dark:bg-[#0D1015] space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display font-bold text-sm text-[#111315] dark:text-white">
                          {msg.senderName}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded border text-[11px] font-semibold uppercase ${STATUS_BADGE[msg.status]}`}
                        >
                          {msg.status}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded border text-[11px] font-mono-nums ${
                            msg.emailForwardStatus === "sent"
                              ? "border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400"
                              : "border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141A] text-[#525866] dark:text-zinc-400"
                          }`}
                        >
                          {msg.emailForwardStatus === "sent"
                            ? "EmailJS Forwarded"
                            : msg.emailForwardStatus === "failed"
                              ? "Inbox Saved (EmailJS Failed)"
                              : "Inbox Only"}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#525866] dark:text-zinc-400">
                        <a
                          href={`mailto:${msg.senderEmail}?subject=${mailtoSubject}`}
                          className="font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline"
                        >
                          {msg.senderEmail}
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopyEmail(msg.senderEmail)}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141A] cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </button>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-nums">{formatDateTime(msg.createdAt)}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={`mailto:${msg.senderEmail}?subject=${mailtoSubject}&body=${mailtoBody}`}
                        onClick={() => {
                          if (msg.status === "new" || msg.status === "read") {
                            void onUpdateMessage(msg.id, "replied", notesValue);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0"
                      >
                        <Reply className="w-3.5 h-3.5" />
                        <span>Reply via Email</span>
                      </a>

                      <select
                        value={msg.status}
                        disabled={busy}
                        aria-label={`Status for message from ${msg.senderName}`}
                        onChange={async (e) => {
                          const nextStatus = e.target.value as ContactMessageStatus;
                          try {
                            setBusy(true);
                            await onUpdateMessage(msg.id, nextStatus, notesValue);
                            toast.success(`Marked as ${nextStatus}.`);
                          } catch (err) {
                            toast.error(
                              err instanceof Error ? err.message : "Failed to update status."
                            );
                          } finally {
                            setBusy(false);
                          }
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141A] font-semibold"
                      >
                        <option value="new">New</option>
                        <option value="read">Read</option>
                        <option value="replied">Replied</option>
                        <option value="archived">Archived</option>
                      </select>

                      {msg.status !== "archived" && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            try {
                              setBusy(true);
                              await onUpdateMessage(msg.id, "archived", notesValue);
                              toast.success("Archived message.");
                            } catch (err) {
                              toast.error(
                                err instanceof Error ? err.message : "Failed to archive."
                              );
                            } finally {
                              setBusy(false);
                            }
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 font-semibold border border-stone-300 dark:border-zinc-700 bg-white dark:bg-[#11141A] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                        >
                          <Archive className="w-3.5 h-3.5" />
                          <span>Archive</span>
                        </button>
                      )}

                      <ConfirmDeleteButton
                        disabled={busy}
                        onConfirm={async () => {
                          try {
                            setBusy(true);
                            await onDeleteMessage(msg.id);
                            toast.success("Deleted message.");
                          } catch (err) {
                            toast.error(
                              err instanceof Error ? err.message : "Failed to delete."
                            );
                          } finally {
                            setBusy(false);
                          }
                        }}
                      />
                    </div>
                  </div>

                  {msg.subject && (
                    <div className="text-xs font-semibold text-[#111315] dark:text-white">
                      Subject: {msg.subject}
                    </div>
                  )}

                  <div className="p-3.5 rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141A] text-sm text-[#111315] dark:text-zinc-200 whitespace-pre-line leading-relaxed">
                    {msg.message}
                  </div>

                  {msg.emailForwardError && (
                    <div className="text-[11px] text-amber-800 dark:text-amber-300 font-mono-nums">
                      EmailJS diagnostic: {msg.emailForwardError}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={notesValue}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({ ...prev, [msg.id]: e.target.value }))
                      }
                      placeholder="Private follow-up notes (never visible publicly)..."
                      className="flex-1 min-w-[220px] px-3 py-1.5 text-xs rounded-lg border border-stone-200 dark:border-zinc-800 bg-white dark:bg-[#11141A]"
                    />
                    <button
                      type="button"
                      disabled={busy}
                      onClick={async () => {
                        try {
                          setBusy(true);
                          await onUpdateMessage(
                            msg.id,
                            msg.status === "new" ? "read" : msg.status,
                            notesValue
                          );
                          toast.success("Saved admin notes.");
                        } catch (err) {
                          toast.error(
                            err instanceof Error ? err.message : "Failed to save notes."
                          );
                        } finally {
                          setBusy(false);
                        }
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold border border-stone-300 dark:border-zinc-700 bg-white dark:bg-[#11141A] rounded-lg cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Notes</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
