import { useState } from "react";
import { motion } from "framer-motion";
import { Cpu, Database, Globe, Layers, ShieldCheck, Smartphone } from "lucide-react";
import type { VisualMockupType } from "../types/portfolio";

interface AgentNode {
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  role: string;
  detail: string;
}

const SPADE_NODES: AgentNode[] = [
  {
    id: "sensors",
    label: "Environmental Agents",
    sublabel: "Soil · Weather · Climate",
    x: 42,
    y: 44,
    role: "FIPA Data Collection Layer",
    detail:
      "Collects localized Southwestern Nigeria rainfall, temperature, and soil fertility signals for downstream crop reasoning.",
  },
  {
    id: "coordinator",
    label: "SPADE Coordinator",
    sublabel: "FIPA-ACL Message Bus",
    x: 205,
    y: 105,
    role: "Agentic Negotiation Hub",
    detail:
      "Coordinates XMPP/FIPA-ACL message passing across specialized agronomic, soil, and advisory agents.",
  },
  {
    id: "yield-ml",
    label: "Crop Decision Agent",
    sublabel: "Predictive Rules & ML",
    x: 42,
    y: 168,
    role: "Predictive Crop Reasoning",
    detail:
      "Synthesizes multi-factor field variables into interpretable planting and soil optimization guidance.",
  },
  {
    id: "alert-service",
    label: "Dissemination Layer",
    sublabel: "Advisory · Alert Channel",
    x: 368,
    y: 105,
    role: "Human Decision Interface",
    detail:
      "Delivers actionable recommendations clearly—paralleling earlier FUTA B.Tech multi-channel alert service design.",
  },
];

export function ResearchAgentDiagram() {
  const [activeId, setActiveId] = useState<string>("coordinator");
  const activeNode =
    SPADE_NODES.find((n) => n.id === activeId) || SPADE_NODES[1];

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1222] p-5 space-y-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 text-xs font-mono-nums font-semibold text-[#1D4ED8] dark:text-blue-400">
          <Cpu className="w-4 h-4" />
          <span>Interactive Architecture · Agent &amp; Alert Flow</span>
        </div>
        <span className="text-[11px] font-mono-nums text-[#475569] dark:text-slate-400">
          Click any node to inspect
        </span>
      </div>

      {/* Interactive SVG Topology */}
      <div className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-[#F4F6FB] dark:bg-[#070D19] bg-tech-dots p-3">
        <svg
          viewBox="0 0 510 230"
          className="w-full h-auto"
          role="img"
          aria-label="Interactive multi-agent research architecture diagram"
        >
          <defs>
            <linearGradient id="masFlowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#0284C7" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#7C3AED" stopOpacity="0.9" />
            </linearGradient>
          </defs>

          {/* Animated Connection Paths */}
          <motion.path
            d="M 152 66 C 185 66, 185 110, 212 118"
            fill="none"
            stroke="url(#masFlowGrad)"
            strokeWidth="1.8"
            strokeDasharray="5 5"
            initial={{ pathLength: 0.4, opacity: 0.55 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.1 }}
          />
          <motion.path
            d="M 152 190 C 185 190, 185 135, 212 128"
            fill="none"
            stroke="url(#masFlowGrad)"
            strokeWidth="1.8"
            strokeDasharray="5 5"
            initial={{ pathLength: 0.4, opacity: 0.55 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, delay: 0.15 }}
          />
          <motion.path
            d="M 332 122 L 372 122"
            fill="none"
            stroke="url(#masFlowGrad)"
            strokeWidth="2"
            initial={{ pathLength: 0.4, opacity: 0.55 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.25 }}
          />

          {SPADE_NODES.map((node) => {
            const selected = node.id === activeId;
            return (
              <g
                key={node.id}
                onClick={() => setActiveId(node.id)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveId(node.id);
                  }
                }}
                aria-label={`Inspect ${node.label}`}
              >
                <rect
                  x={node.x}
                  y={node.y}
                  width="124"
                  height="52"
                  rx="10"
                  className={
                    selected
                      ? "fill-[#1D4ED8] stroke-[#60A5FA]"
                      : "fill-white dark:fill-[#0F172A] stroke-slate-300 dark:stroke-slate-700"
                  }
                  strokeWidth={selected ? "1.8" : "1.1"}
                />
                <text
                  x={node.x + 62}
                  y={node.y + 23}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="700"
                  className={
                    selected
                      ? "fill-white"
                      : "fill-[#0B1120] dark:fill-slate-100"
                  }
                >
                  {node.label}
                </text>
                <text
                  x={node.x + 62}
                  y={node.y + 39}
                  textAnchor="middle"
                  fontSize="8.5"
                  className={
                    selected
                      ? "fill-blue-100"
                      : "fill-[#475569] dark:fill-slate-400"
                  }
                >
                  {node.sublabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Node Inspector Details */}
      <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6FB]/70 dark:bg-[#080E1A] space-y-1 text-xs">
        <div className="font-mono-nums font-semibold text-[#1D4ED8] dark:text-blue-400">
          {activeNode.label} · {activeNode.role}
        </div>
        <p className="text-[#475569] dark:text-slate-300 leading-relaxed">
          {activeNode.detail}
        </p>
      </div>
    </div>
  );
}

interface SystemLayer {
  title: string;
  spec: string;
  icon: "ui" | "api" | "data" | "guard";
}

function getArchitectureLayers(type: VisualMockupType): SystemLayer[] {
  switch (type) {
    case "jambyte":
      return [
        { title: "Student Client", spec: "Next.js / React UTME Practice & Timed CBT", icon: "ui" },
        { title: "Syllabus & Mastery Engine", spec: "Topic Coverage & Weak-Area Tracking", icon: "api" },
        { title: "AI Explanation Layer", spec: "Contextual Study Hints & Concept Breakdown", icon: "data" },
      ];
    case "datamesolution-evolution":
      return [
        { title: "Web & Android Clients", spec: "13,840 Users · VTU Storefront & Play Store App", icon: "ui" },
        { title: "Resilient Routing Gateway", spec: "Primary Provider -> Automated Fallback Switching", icon: "guard" },
        { title: "Wallet & Ledger Core", spec: "Atomic Debit Locks, Auto-Refunds & Receipts", icon: "data" },
      ];
    case "dwellingly":
      return [
        { title: "Multi-Role Portal", spec: "Landlord · Tenant · Seeker · Manager Delegation", icon: "ui" },
        { title: "Payments & Reconciliation", spec: "Paystack Webhooks + Manual NIP Verification", icon: "guard" },
        { title: "Permanent Unit Ledger", spec: "Building Units, Occupancy History & Forums", icon: "data" },
      ];
    case "bizmio":
      return [
        { title: "Warm Ledger Interface", spec: "Offline-Aware Counter Sales & Stock Flow", icon: "ui" },
        { title: "Double-Entry Sync", spec: "Cash Drawer vs Bank Account Separation", icon: "api" },
        { title: "SMB Reporting & Alerts", spec: "Profit Audits & WhatsApp Customer Reminders", icon: "data" },
      ];
    case "finance":
      return [
        { title: "Personal Finance Client", spec: "Income, Expense & Debt Owed/Borrowed Ledgers", icon: "ui" },
        { title: "Gemini Categorization", spec: "AI Transaction Parsing & Pattern Insights", icon: "api" },
        { title: "Human-in-the-Loop Alerts", spec: "Editable WhatsApp Reminders Before Send", icon: "guard" },
      ];
    default:
      return [
        { title: "Presentation Layer", spec: "Responsive Desktop & Mobile Design System", icon: "ui" },
        { title: "Workflow & Logic", spec: "Predictable State & Validated User Flows", icon: "api" },
        { title: "Data & Intelligence", spec: "Structured Persistence & Guarded AI", icon: "data" },
      ];
  }
}

export function ProjectArchitectureDiagram({
  mockupType,
}: {
  mockupType: VisualMockupType;
}) {
  const layers = getArchitectureLayers(mockupType);

  const renderIcon = (icon: SystemLayer["icon"]) => {
    if (icon === "ui") return <Smartphone className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400" />;
    if (icon === "guard") return <ShieldCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />;
    if (icon === "data") return <Database className="w-4 h-4 text-violet-700 dark:text-violet-400" />;
    return <Globe className="w-4 h-4 text-sky-700 dark:text-sky-400" />;
  };

  return (
    <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0C111B] space-y-3">
      <div className="inline-flex items-center gap-1.5 text-xs font-mono-nums font-semibold text-[#1D4ED8] dark:text-blue-400">
        <Layers className="w-3.5 h-3.5" />
        <span>System Flow Blueprint</span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
        {layers.map((layer, idx) => (
          <div
            key={layer.title}
            className="relative p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F4F6FB]/75 dark:bg-[#070D19] space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2">
              {renderIcon(layer.icon)}
              <span className="font-mono-nums text-[10px] text-[#475569] dark:text-slate-400">
                Layer 0{idx + 1}
              </span>
            </div>
            <div className="font-display font-bold text-xs text-[#0B1120] dark:text-white">
              {layer.title}
            </div>
            <p className="text-[11px] text-[#475569] dark:text-slate-400 leading-relaxed">
              {layer.spec}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
