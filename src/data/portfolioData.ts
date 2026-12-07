import { PORTRAIT_ASSET_PATHS } from "../utils/portraitHelpers";

import type {
  AchievementItem,
  CertificationItem,
  CompactProject,
  DiscrepancyItem,
  EditableProfileData,
  EducationItem,
  ExperienceItem,
  LeadershipImpactItem,
  PortfolioInsight,
  ProjectCaseStudy,
  RecommendedProject,
  ResearchItem,
  SkillGroup,
  TestimonialItem,
} from "../types/portfolio";

export const ASSETS = { ...PORTRAIT_ASSET_PATHS };

export const DEFAULT_EDITABLE_PROFILE: EditableProfileData = {
  fullName: "Okereke David Chidozie",
  shortName: "Okereke David Chidozie",
  tagline:
    "Building meaningful digital experiences at the intersection of software, products, and intelligence.",
  subheadline:
    "Computer Science graduate (4.32/5.00), M.Tech IT researcher, Frontend & 3MTT Software Development Instructor, Founder of Datamesolution Technologies, and emerging AI Engineer.",
  bioPrimary:
    "My path in technology began by solving everyday friction rather than studying theory in isolation. While earning my B.Tech in Computer Science at the Federal University of Technology, Akure (graduating with a 4.32 / 5.00 CGPA, Second Class Upper, and four-time Dean's List recognition), I founded Datamesolution Technologies, growing it into a multi-service digital platform serving thousands of Nigerian users.",
  bioSecondary:
    "Across serving as Learner Support & Engagement Officer for a team supporting 700+ users at Brainbench (directly training 7 learners in UI/UX), training 50+ aspiring developers and managing 170+ 3MTT students at Kinplus Technologies, shipping live AI-assisted and infrastructure products (Jambyte, Datamesolution Finance, BizMIO, Dwellingly), and conducting M.Tech research on multi-agent AI and data systems, I build software grounded in human utility, data discipline, and service.",
  location: "Ado-Ekiti, Ekiti State, Nigeria",
  availability:
    "Open to Frontend & Software Engineering Internships · AI Engineering Internships & Collaborations · Technology Education Opportunities",
  email: "docziet@gmail.com",
  phone: "+234 906 618 9493",
  secondaryPhone: "+234 813 181 6086",
  aboutFigureCaption:
    "Fig. 02 — Leading Datamesolution Technologies while advancing frontend engineering and applied AI research.",
  aboutPositioningNote:
    "My immediate professional entry point is Frontend & Product Engineering—shipping clean, responsive React and TypeScript interfaces informed by Figma UX discipline. In parallel, I am building toward AI Engineering and predictive data systems through Jambyte, Datamesolution Finance, Python training, and M.Tech research.",
  links: {
    linkedin: "https://www.linkedin.com/in/davidokereke/",
    github: "https://github.com/Docziet",
    datamesolution: "https://datamesolution.com/",
    datamesolutionNew: "https://datamesolution.ng/",
    jambyte: "https://jambyte.vercel.app/",
    datamefinance: "https://datamefinance.ai.studio/",
    bizmio: "https://bizmio.ai.studio/",
    dwellingly: "https://dwellingly.ai.studio/",
    facebook: "https://www.facebook.com/D.okedav/",
    legacyPortfolio: "https://docziet.github.io/Personalsite",
  },
  careerTracks: [
    {
      id: "track-frontend",
      label: "Immediate Focus",
      title: "Frontend & Product Engineering",
      description:
        "Translating user-centered UI/UX designs into accessible, responsive web interfaces using HTML5, CSS3, JavaScript, React, TypeScript, and Tailwind CSS.",
    },
    {
      id: "track-ai",
      label: "Long-Term Direction",
      title: "AI Engineering & Predictive Systems",
      description:
        "Building grounded AI applications and data-driven decision tools with Python, Gemini/open-model APIs, and multi-agent architectures—demonstrated across Jambyte, Datamesolution Finance, and M.Tech research.",
    },
  ],
  faithQuotes: {
    work: {
      text: "And whatsoever ye do, do it heartily, as to the Lord, and not unto men.",
      reference: "Colossians 3:23 (KJV)",
    },
    teaching: {
      text: "...the same commit thou to faithful men, who shall be able to teach others also.",
      reference: "2 Timothy 2:2 (KJV)",
    },
    leadership: {
      text: "...whosoever will be great among you, shall be your minister.",
      reference: "Mark 10:43 (KJV)",
    },
  },
  verifiedMetrics: [
    {
      id: "metric-users",
      value: "13,840",
      label: "Platform Users (Dec 2026)",
      context: "Datamesolution · 5,000 (2023) → 10,000 (2025) → 13,840",
    },
    {
      id: "metric-downloads",
      value: "1,000+",
      label: "Play Store Downloads",
      context: "Datamesolution Android App (tracked separately from users)",
    },
    {
      id: "metric-learners",
      value: "170+",
      label: "3MTT Students Managed",
      context: "50+ devs trained at Kinplus · 7 UI/UX trained & 700+ team support at Brainbench",
    },
    {
      id: "metric-cgpa",
      value: "4.32 / 5.00",
      label: "B.Tech CGPA (2:1)",
      context: "FUTA Computer Science · 4× Dean's List & M.Tech IT Candidate",
    },
  ],
  portraitTransitionSeconds: 5,
  portraitImages: [
    {
      id: "executive",
      label: "Technologist",
      src: ASSETS.portraitSuit,
      caption: "Okereke David Chidozie · Software, Product & AI",
    },
    {
      id: "founder",
      label: "Founder",
      src: ASSETS.portraitDatame,
      caption: "Founder & CEO, Datamesolution Technologies",
    },
    {
      id: "heritage",
      label: "Heritage",
      src: ASSETS.portraitIgboSeated,
      caption: "Grounded in Nigerian roots & servant leadership",
    },
  ],
  sectionVisibility: {
    about: true,
    projects: true,
    leadership: true,
    research: true,
    insights: true,
    experience: true,
    skills: true,
    education: true,
    certifications: true,
    strategy: true,
    pathfinder: true,
    contact: true,
  },
  emailjsConfig: {
    enabled: true,
    serviceId: "service_ts7rc4u",
    templateId: "template_653hc3b",
    publicKey: "VJVosFd2BNJ_QR7P7",
  },
};

export const PROFILE = {
  ...DEFAULT_EDITABLE_PROFILE,
  shortName: DEFAULT_EDITABLE_PROFILE.shortName!,
  email: DEFAULT_EDITABLE_PROFILE.email!,
  phone: DEFAULT_EDITABLE_PROFILE.phone!,
  secondaryPhone: DEFAULT_EDITABLE_PROFILE.secondaryPhone!,
  links: DEFAULT_EDITABLE_PROFILE.links!,
  careerTracks: DEFAULT_EDITABLE_PROFILE.careerTracks!,
  faithQuotes: DEFAULT_EDITABLE_PROFILE.faithQuotes!,
  verifiedMetrics: DEFAULT_EDITABLE_PROFILE.verifiedMetrics!,
};

export const CASE_STUDIES: ProjectCaseStudy[] = [
  // ========================
  // A. LIVE PRODUCTS
  // ========================
  {
    id: "jambyte",
    title: "Jambyte",
    subtitle: "Live JAMB UTME Preparation & AI-Assisted Learning Platform",
    portfolioSection: "live",
    category: "EdTech",
    tags: ["AI and Intelligent Applications", "Software Development", "EdTech"],
    status: "Live",
    publishState: "published",
    featured: true,
    year: "2025 – Present",
    role: "Product Architect, UI/UX Designer & Developer",
    summary:
      "A live, deployed JAMB UTME preparation platform combining structured syllabus-based study, daily Computer-Based Testing (CBT) across Mathematics, Physics, Chemistry, and English, and AI-assisted study support.",
    liveUrl: "https://jambyte.vercel.app/",
    mockupType: "jambyte",
    isConceptualMockup: false,
    verificationTier: "Independently Verified",
    layoutStyle: "hero-split",
    gallery: [
      {
        id: "jambyte-hero",
        url: "/assets/aistudio/jambyte_97051305.png",
        caption: "Jambyte public landing page showcasing desktop and mobile UTME dashboard preview",
        altText: "Jambyte landing hero with desktop and mobile dashboard frames",
        kind: "cover",
        isFeatured: true,
        order: 0,
      },
      {
        id: "jambyte-workspace",
        url: "/assets/aistudio/jambyte__2__a5c73752.png",
        caption: "Interactive study workspace preview — Daily Dashboard, Practice & CBT, Mastery Analytics",
        altText: "Jambyte interactive study workspace switcher",
        kind: "desktop",
        isFeatured: false,
        order: 1,
      },
      {
        id: "jambyte-loop",
        url: "/assets/aistudio/jambyte__3__8cf4012f.png",
        caption: "Connected 5-step study loop: Plan, Learn, Practise, Fix Mistakes, Master",
        altText: "Jambyte 5-step connected learning loop",
        kind: "desktop",
        isFeatured: false,
        order: 2,
      },
      {
        id: "jambyte-practice",
        url: "/assets/aistudio/jambyte_practice_2cef353f.PNG",
        caption: "Live UTME practice & CBT selector: Solo study, multiplayer challenges, 1978–2026 past years & Mistake Review",
        altText: "Jambyte live CBT and multiplayer practice modes",
        kind: "dashboard",
        isFeatured: false,
        order: 3,
      },
      {
        id: "jambyte-analytics",
        url: "/assets/aistudio/jambyte__5__8d470224.png",
        caption: "Learning time breakdown, personalised revision recommendations & daily/weekly study streak targets",
        altText: "Jambyte learning time breakdown and personalized recommendations",
        kind: "dashboard",
        isFeatured: false,
        order: 4,
      },
      {
        id: "jambyte-mastery",
        url: "/assets/aistudio/Jambyte__6__0d109d5c.png",
        caption: "Progress score trends and multi-indicator readiness across 85 UTME syllabus topics",
        altText: "Jambyte progress trends chart and topic mastery breakdown",
        kind: "dashboard",
        isFeatured: false,
        order: 5,
      },
      {
        id: "jambyte-leaderboard",
        url: "/assets/aistudio/jambyte_leaderboard_a5871020.PNG",
        caption: "Privacy-safe global standings leaderboard across accuracy, active study & consistency",
        altText: "Jambyte global standings leaderboard",
        kind: "dashboard",
        isFeatured: false,
        order: 6,
      },
      {
        id: "jambyte-login",
        url: "/assets/aistudio/jambyte__4__c6570fc0.png",
        caption: "Authentication gate supporting Google Sign-In and email login",
        altText: "Jambyte sign-in screen",
        kind: "desktop",
        isFeatured: false,
        order: 7,
      },
    ],
    technologies: [
      "React & Web Frontend",
      "Vercel Deployment",
      "Gemini / Groq / OpenRouter Exploration",
      "CBT Exam Interface",
      "Responsive Study UI",
    ],
    links: [{ label: "Launch Live App", url: "https://jambyte.vercel.app/" }],
    overview:
      "Jambyte is a deployed educational technology platform built to help Nigerian UTME candidates move beyond fragmented past-question PDFs. Verified live screens show a daily study plan, UTME syllabus navigation, solo and multiplayer CBT practice (1978–2026 past years), a Mistake Review notebook, mastery readiness analytics across 85 topics, and a privacy-safe leaderboard.",
    problemStatement:
      "Students preparing for JAMB UTME often rely on static answer booklets or ungrounded AI chatbots that stray outside the Nigerian curriculum, offer zero topic-level diagnostics, and fail to simulate real CBT exam pacing.",
    targetUsers:
      "Nigerian secondary school graduates and UTME candidates preparing in Mathematics, Physics, Chemistry, and English.",
    motivation:
      "Having administered and troubleshot physical CBT systems and served as Learner Support & Engagement Officer on a team supporting 700+ users (while training 7 UI/UX learners) at Brainbench, I witnessed how exam unfamiliarity and unstructured revision hold back capable students.",
    designApproach:
      "Structured around low-friction daily revision: a 5-step connected loop (Plan, Learn, Practise, Fix Mistakes, Master), calm CBT pacing controls, authored syllabus lessons, and targeted review loops.",
    objectives: [
      "Align UTME revision directly to verified Nigerian syllabus topics across core STEM and English subjects.",
      "Replace scattered PDFs with timed solo CBT and multiplayer challenge pacing plus automatic mistake review.",
      "Keep AI explanations grounded within authored syllabus boundaries.",
    ],
    designDecisions: [
      "Separated Practice, Syllabus Lessons, Mistake Review, and Analytics into clear low-clutter study routes.",
      "Used privacy-safe pseudonymous scholar handles on global standings leaderboards.",
    ],
    architecture:
      "Deployed React web frontend on Vercel with authenticated student state, UTME topic mastery indexing across 85 syllabus topics, and AI tutoring experiments evaluated across Gemini, Groq, and OpenRouter.",
    solutions: [
      "Authored structured topic lessons supported by contextual AI explanations instead of generating unconstrained raw responses.",
      "Built timed CBT and past-year filtering (1978–2026) directly alongside Mistake Review tracking.",
    ],
    outcomes: [
      "Live and publicly accessible at jambyte.vercel.app with solo CBT, multiplayer challenges, mastery analytics, and global standings.",
    ],
    keyFeatures: {
      implemented: [
        "Live deployed web application at jambyte.vercel.app with Google & email authentication",
        "Daily dashboard, study-plan scheduling, syllabus tracker, and Mistake Review workflow",
        "Solo CBT practice, multiplayer challenge rooms, 1978–2026 past years, mastery analytics, and leaderboard",
      ],
      developing: [
        "Expanded AI tutor provider routing (Gemini, Groq, OpenRouter) and AI learning insight refinements",
        "Deeper topic coverage expansion across additional UTME subjects",
      ],
      planned: [
        "Offline-tolerant PWA study mode and expanded school cohort analytics",
      ],
    },
    challenges: [
      "Preventing LLM hallucinations on strict JAMB syllabus definitions and numerical problems.",
      "Managing free-tier AI latency and rate limits while keeping student revision responsive.",
    ],
    tradeoffs: [
      "Chose authored/structured syllabus lessons supported by an AI personal teacher instead of generating entire lessons dynamically on every request—prioritizing syllabus accuracy and reliability.",
    ],
    lessonsLearned: [
      "Deploying early on Vercel exposes real responsive layout edge cases across student mobile devices.",
      "Grounded curriculum structure must precede AI personalization.",
    ],
    futureImprovements: [
      "Continue expanding verified question banks and publish release-level performance metrics.",
    ],
  },
  {
    id: "datamesolution-finance",
    title: "Datamesolution Finance",
    subtitle: "Live Personal & Small Business Financial Management Platform",
    portfolioSection: "live",
    category: "FinTech",
    tags: ["AI and Intelligent Applications", "FinTech", "SaaS and Business Applications"],
    status: "Live",
    publishState: "published",
    featured: true,
    year: "2025 – Present",
    role: "Product Strategist, Designer & Developer",
    summary:
      "A live financial management web application helping individuals and Nigerian small businesses organize cash flow, multi-business workspaces, credit owed, borrowed money, aging debt distribution, and AI-assisted coaching.",
    liveUrl: "https://datamefinance.ai.studio/",
    mockupType: "finance",
    isConceptualMockup: false,
    verificationTier: "Independently Verified",
    layoutStyle: "editorial-gallery",
    gallery: [
      {
        id: "dmf-dashboard",
        url: "/assets/aistudio/datamefinance__2__c73ace88.png",
        caption: "Personal account dashboard displaying cash balance, income/expense flow, customer receivables & Ask AI Coach action",
        altText: "Datamesolution Finance personal account dashboard",
        kind: "cover",
        isFeatured: true,
        order: 0,
      },
      {
        id: "dmf-owed",
        url: "/assets/aistudio/datamefinance__3__8cabd237.png",
        caption: "Cross-workspace debt hub (My Money Owed) with net debt position, aging distribution & per-workspace breakdown",
        altText: "Datamesolution Finance My Money Owed debt tracking view",
        kind: "dashboard",
        isFeatured: false,
        order: 1,
      },
      {
        id: "dmf-business",
        url: "/assets/aistudio/datamefinance__4__8f53a2e0.png",
        caption: "Multi-business workspace hub with revenue/profit overview and internal workspace transfers",
        altText: "Datamesolution Finance Business Hub and internal transfers",
        kind: "dashboard",
        isFeatured: false,
        order: 2,
      },
      {
        id: "dmf-launch",
        url: "/assets/aistudio/datamefinance_59c9a7de.png",
        caption: "Datamesolution Finance branded PWA launch screen",
        altText: "Datamesolution Finance loading screen",
        kind: "desktop",
        isFeatured: false,
        order: 3,
      },
    ],
    technologies: [
      "Google AI Studio & Gemini",
      "PostgreSQL Exploration",
      "Paystack Exploration",
      "WhatsApp Integration",
      "TypeScript & React",
    ],
    links: [{ label: "Open Live App", url: "https://datamefinance.ai.studio/" }],
    overview:
      "Datamesolution Finance addresses a real gap observed among Datamesolution resellers and retail merchants: personal spending, business cash, customer credit, and borrowed funds frequently get mixed together without structured tracking.",
    problemStatement:
      "Generic expense trackers rarely model Nigerian informal-sector workflows—specifically separating personal vs. business workspaces, tracking customer receivables ('who owes me'), borrowed money ('who I owe'), aging distributions, and WhatsApp-ready collection messages.",
    targetUsers:
      "Small business owners, telecom/digital resellers, solo operators, and individuals seeking structured money discipline.",
    motivation:
      "Built directly out of lessons managing daily retail operations at Davimart Provisions and digital wallet ledgers at Datamesolution Technologies.",
    designApproach:
      "Organized around transparent personal and business workspaces, cross-workspace debt visibility, internal capital/drawings transfers that avoid inflating sales revenue, and an integrated AI Coach.",
    objectives: [
      "Separate personal spending cleanly from one or more operating small-business workspaces.",
      "Track both customer credit ('who owes me') and supplier/borrowed obligations ('who I owe') with aging analysis.",
    ],
    architecture:
      "TypeScript + React web application deployed at datamefinance.ai.studio with multi-workspace ledger isolation, deterministic balance calculations, and Gemini AI Coach exploration.",
    solutions: [
      "Modeled internal workspace transfers explicitly so owner capital injections or drawings never distort sales profit.",
      "Isolated deterministic arithmetic from natural-language AI coaching summaries.",
    ],
    outcomes: [
      "Live PWA-ready financial tool supporting multi-business switching, debt aging visibility, and WhatsApp reminder workflows.",
    ],
    keyFeatures: {
      implemented: [
        "Live PWA-ready application deployed at datamefinance.ai.studio with dark/light mode",
        "Personal Account & Multi-Business Hub dashboards with internal workspace transfers",
        "My Money Owed cross-workspace debt hub, aging distribution chart, budgets & savings views",
      ],
      developing: [
        "Expanded AI financial coach insights and smarter transaction categorization",
        "Deeper PostgreSQL persistence, Paystack workflow integrations, and automated WhatsApp reminders",
      ],
      planned: [
        "Scheduled automated collection nudges and exportable monthly SMB financial statements",
      ],
    },
    challenges: [
      "Preventing owner transfers between personal and business accounts from inflating reported business revenue.",
      "Separating deterministic financial math from natural-language AI coaching so balances stay strictly accurate.",
    ],
    tradeoffs: [
      "Kept ledger arithmetic deterministic while using Gemini strictly for categorization guidance, insight narration, and message drafting.",
    ],
    lessonsLearned: [
      "Financial tools gain daily adoption when they directly speed up real cash collection workflows and keep personal vs. business ledgers cleanly isolated.",
    ],
    futureImprovements: [
      "Document live Paystack and WhatsApp webhook milestones once finalized.",
    ],
  },
  {
    id: "bizmio",
    title: "BizMIO",
    subtitle: "Warm Editorial Ledger for Small Business Operations & Workflow Management",
    portfolioSection: "live",
    category: "SaaS and Business Applications",
    tags: ["SaaS and Business Applications", "Product Design", "Software Development"],
    status: "Live",
    publishState: "published",
    featured: true,
    year: "2025 – Present",
    role: "Product Lead & Interface Designer",
    summary:
      "A live small business management application (Business Management, Intelligence & Organisation) crafted with a Warm Editorial Ledger aesthetic—helping provision stores, POS agents, VTU desks, and boutiques track sales, cash drawer vs. bank split, running expenses, and WhatsApp customer updates.",
    liveUrl: "https://bizmio.ai.studio/",
    mockupType: "bizmio",
    isConceptualMockup: false,
    verificationTier: "Independently Verified",
    layoutStyle: "editorial-gallery",
    gallery: [
      {
        id: "bizmio-hero",
        url: "/assets/aistudio/bizmio_496e8e57.PNG",
        caption: "BizMIO landing hero & Example Shop Ledger View (Cash Drawer, Bank & POS)",
        altText: "BizMIO landing page with Warm Editorial Ledger example view",
        kind: "cover",
        isFeatured: true,
        order: 0,
      },
      {
        id: "bizmio-home",
        url: "/assets/aistudio/Bizmio2_d91f89c2.PNG",
        caption: "Owner workspace home for Davimart Provisions showing cash-vs-bank drawer control, 7-day sales & net profit",
        altText: "BizMIO owner home dashboard for Davimart Provisions",
        kind: "dashboard",
        isFeatured: false,
        order: 1,
      },
      {
        id: "bizmio-expenses",
        url: "/assets/aistudio/bizmio3_fe18d5a5.PNG",
        caption: "Running Expenses slip separating operating costs (fuel, electricity, wages) from stock purchases",
        altText: "BizMIO Running Expenses form and spend register",
        kind: "desktop",
        isFeatured: false,
        order: 2,
      },
      {
        id: "bizmio-whatsapp",
        url: "/assets/aistudio/bizmio4_fb37fb2e.PNG",
        caption: "Messaging & Alerts workspace with Direct WhatsApp Message composer and Sent Message Log",
        altText: "BizMIO WhatsApp messaging and delivery register",
        kind: "dashboard",
        isFeatured: false,
        order: 3,
      },
    ],
    technologies: [
      "React & Web Interface",
      "Warm Editorial Ledger Design System",
      "Plus Jakarta Sans & DM Sans",
      "Operational Information Architecture",
    ],
    visualIdentityNote:
      "Warm Editorial Ledger palette with forest-green visual anchors, Plus Jakarta Sans & DM Sans typography.",
    links: [{ label: "Open Live App", url: "https://bizmio.ai.studio/" }],
    overview:
      "BizMIO (Business Management, Intelligence & Organisation) gives Nigerian provision stores, POS agents, VTU desks, boutiques, pharmacies, and service shops a calm, jargon-free ledger to control daily sales, cash drawer counts, stock restocks, running expenses, business audits, and WhatsApp customer alerts.",
    problemStatement:
      "Small business owners often oscillate between chaotic paper notebooks and bloated enterprise accounting software filled with confusing accounting jargon.",
    targetUsers:
      "Provision store owners, POS agents, VTU desks, boutiques, pharmacies, and service shop operators.",
    motivation:
      "Translates hands-on retail operations at Davimart Provisions into an intuitive, zero-jargon daily ledger.",
    designApproach:
      "Established a Warm Editorial Ledger design direction anchored by forest-green action points, clear separation between stock purchases and running expenses, cash-vs-bank drawer reconciliation, and direct WhatsApp customer outreach.",
    objectives: [
      "Give local retail shop owners a calm, jargon-free daily ledger usable from day one.",
      "Separate inventory stock purchases from daily operating expenses like fuel and wages.",
    ],
    designDecisions: [
      "Adopted an editorial ledger hierarchy (Plus Jakarta Sans & DM Sans with forest-green functional anchors) instead of dense spreadsheets.",
      "Replaced accounting jargon with clear operator actions: 'Money You Have Now', 'Count Drawer', and 'Purchases & Stock'.",
    ],
    solutions: [
      "Built multi-shop workspace switching, cash-vs-bank split reconciliation, quick-increment expense slips, and direct WhatsApp customer logs.",
    ],
    outcomes: [
      "Live platform serving retail shop ledger prototyping (demonstrated with Davimart Provisions workflows) at bizmio.ai.studio.",
    ],
    keyFeatures: {
      implemented: [
        "Live deployed workspace accessible at bizmio.ai.studio with multi-shop switching",
        "Daily counter sales, cash-vs-bank drawer control, quick-increment expense slips & business audits",
        "Messaging & Alerts workspace with direct WhatsApp updates and sent message delivery register",
      ],
      developing: [
        "Public storefront browsing workflows and deeper multi-staff permission controls",
      ],
      planned: [
        "Team shift handoffs and downloadable periodic audit reports",
      ],
    },
    challenges: [
      "Helping non-accountants distinguish stock purchases from daily running expenses effortlessly.",
    ],
    tradeoffs: [
      "Prioritized approachable plain-English terminology ('Money You Have Now', 'Count Drawer', 'Purchases & Stock') over dense double-entry accounting tables.",
    ],
    lessonsLearned: [
      "Distinctive typography, restrained color anchors, and real-world shop terminology immediately build operator confidence.",
    ],
    futureImprovements: [
      "Continue expanding automated daily summary alerts and multi-store analytics.",
    ],
  },
  {
    id: "dwellingly",
    title: "Dwellingly",
    subtitle: "Nigerian Rental Infrastructure & Property Management Platform (Live · Under Active Development)",
    portfolioSection: "live",
    category: "SaaS and Business Applications",
    tags: ["FinTech", "SaaS and Business Applications", "Software Development", "Product Design"],
    status: "Live",
    publishState: "published",
    featured: true,
    year: "2026",
    role: "Creator, Product Architect & Developer",
    summary:
      "Formerly named KoraNest, Dwellingly is a live Nigerian rental infrastructure and property management platform—currently under active development—connecting landlords, tenants, property seekers, and residential communities with rent invoicing, Paystack & manual NIP transfer verification, and manager delegation.",
    liveUrl: "https://dwellingly.ai.studio/",
    mockupType: "dwellingly",
    isConceptualMockup: false,
    verificationTier: "User-Confirmed",
    layoutStyle: "editorial-gallery",
    gallery: [
      {
        id: "dwellingly-hero",
        url: "/assets/aistudio/Koranest1_d7bda0cb.PNG",
        caption: "Public landing hero ('Manage Properties. Connect Communities. Find Your Next Home.') — captured prior to KoraNest → Dwellingly rebrand",
        altText: "Dwellingly public landing page hero",
        kind: "cover",
        isFeatured: true,
        order: 0,
      },
      {
        id: "dwellingly-landlord-dash",
        url: "/assets/aistudio/koranest4_0167e3c9.PNG",
        caption: "Landlord Portfolio Overview tracking occupancy, expected/collected/outstanding rent & manual NIP transfer review queue (pre-rebrand UI)",
        altText: "Dwellingly landlord portfolio overview dashboard",
        kind: "dashboard",
        isFeatured: false,
        order: 1,
      },
      {
        id: "dwellingly-onboarding",
        url: "/assets/aistudio/koranest3_5c3763c8.PNG",
        caption: "Multi-role account creation for Landlords, Tenants, Property Seekers, and Property Managers (pre-rebrand UI)",
        altText: "Dwellingly multi-role account onboarding screen",
        kind: "desktop",
        isFeatured: false,
        order: 2,
      },
      {
        id: "dwellingly-mobile-landlord",
        url: "/assets/aistudio/Koranest2_13aff9df.PNG",
        caption: "Mobile landlord & agency flow highlighting Nigerian bank settlement and audited manager delegation (pre-rebrand UI)",
        altText: "Dwellingly mobile landlord interface",
        kind: "mobile",
        isFeatured: false,
        order: 3,
      },
    ],
    technologies: [
      "React & TypeScript",
      "Nigerian Rental & Ledger Workflows",
      "Paystack & Manual NIP Verification Flows",
      "Multi-Role Access Architecture",
      "AI-Assisted Property Information",
    ],
    disclaimerNote:
      "Live at dwellingly.ai.studio and actively under development. Screenshots above show the live interface captured under its former name (KoraNest) prior to the Dwellingly rebrand.",
    links: [{ label: "Visit dwellingly.ai.studio", url: "https://dwellingly.ai.studio/" }],
    overview:
      "Dwellingly (formerly KoraNest) is a live Nigerian rental infrastructure and property management platform designed to replace scattered WhatsApp threads and spreadsheets for landlords, tenants, property seekers, and residential communities. While live and usable at dwellingly.ai.studio, several workflows remain under active development.",
    problemStatement:
      "Nigerian rental management relies heavily on fragmented WhatsApp chats, unverified transfer screenshots, manual spreadsheet rent tracking, and informal caretaker delegation without audit trails.",
    targetUsers:
      "Nigerian landlords, real estate agencies, delegated property managers, tenants, property seekers, and residential neighbourhood associations.",
    motivation:
      "Bring structured operational accountability, verifiable rent reconciliation, and permanent occupancy records to everyday Nigerian housing.",
    designApproach:
      "Multi-role workspace architecture separating Marketplace Discovery, Landlord Portfolio & Rent Reconciliation, Tenant Schedules & Receipts, Audited Property Manager Delegation, and Verified Residential Communities.",
    objectives: [
      "Unify rental discovery, multi-building unit records, rent invoicing, and permanent occupancy histories.",
      "Support both automated Paystack payments and manual Nigerian NIP bank transfer verification cleanly.",
    ],
    architecture:
      "React & TypeScript multi-role SPA organized around isolated Landlord, Tenant, Property Seeker, and Delegated Property Manager permissions.",
    solutions: [
      "Designed explicit manual NIP transfer submission & landlord approval queues before official receipt generation.",
      "Structured delegated manager permissions and maintenance ledger expense tracking tied directly to building units.",
    ],
    outcomes: [
      "Live at dwellingly.ai.studio under active development following the KoraNest → Dwellingly rebrand.",
    ],
    keyFeatures: {
      implemented: [
        "Live deployed web platform at dwellingly.ai.studio with role-based onboarding (Landlord, Tenant, Property Seeker, Property Manager)",
        "Landlord portfolio overview: multi-building & unit tracking, expected/collected/outstanding rent ledgers, and expiring tenancy visibility",
        "Manual NIP bank transfer submission & statement review queue before issuing official receipts, plus maintenance request tracking",
      ],
      developing: [
        "Paystack online payment checkout integration alongside manual bank transfer reconciliation",
        "Full tenant rent schedules, downloadable receipt archives, and permanent tenancy/occupancy histories",
        "Granular property manager delegation permission controls and maintenance expense net-cashflow tracking",
      ],
      planned: [
        "Expanded verified LGA/residential community neighbourhood forums and AI-assisted property & rental information",
      ],
    },
    challenges: [
      "Designing payment reconciliation that handles both Nigerian manual NIP bank transfers and digital card/gateway settlement cleanly without false ledger credits.",
      "Coordinating permissions cleanly across landlords, delegated managers, and tenants.",
    ],
    tradeoffs: [
      "Built explicit manual transfer approval queues before ledger credit rather than assuming instant automated settlement for all Nigerian rent transfers.",
    ],
    lessonsLearned: [
      "Real-world Nigerian property software must model manual bank transfer verification and caretaker delegation first.",
    ],
    futureImprovements: [
      "Upload updated Dwellingly-branded screenshots once the domain rebrand rollout completes across all screens.",
    ],
    missingVerificationItems: [
      "Refresh screenshots after Dwellingly header branding replaces legacy KoraNest captures; confirm live Paystack and AI module readiness.",
    ],
  },

  // ========================
  // C. BUSINESS TECHNOLOGY & INFRASTRUCTURE
  // ========================
  {
    id: "datamesolution-evolution",
    title: "Datamesolution Technologies — Platform Evolution",
    subtitle:
      "Infrastructure & Reliability Evolution: datamesolution.com → datamesolution.ng",
    portfolioSection: "business-infra",
    category: "Business Technology",
    tags: ["FinTech", "Business Technology", "Software Development"],
    status: "Live",
    publishState: "published",
    featured: true,
    year: "August 2021 – Present",
    role: "Founder, CEO & Digital Product Lead",
    summary:
      "Real-world Nigerian digital services infrastructure reaching 13,840 users (as of December 2026) and 1,000+ separate Google Play Store downloads—evolving from datamesolution.com to datamesolution.ng with stronger transaction reliability, fallback thinking, structured data plans, and WhatsApp integration.",
    liveUrl: "https://datamesolution.ng/",
    secondaryUrl: "https://datamesolution.com/",
    mockupType: "datamesolution-evolution",
    isConceptualMockup: false,
    verificationTier: "User-Confirmed",
    layoutStyle: "editorial-gallery",
    gallery: [
      {
        id: "datame-ng-hero",
        url: "/assets/aistudio/datamesoluton.ng_e84d5d7b.png",
        caption: "v2 Public Storefront (datamesolution.ng) — Smarter VTU, airtime & bill workflows",
        altText: "Datamesolution.ng modern landing page showing airtime, data, and utility positioning",
        kind: "cover",
        isFeatured: true,
        order: 0,
      },
      {
        id: "datame-ng-app",
        url: "/assets/aistudio/datamesolution.ng_3fda1d58.png",
        caption: "v2 Web Application Dashboard (datamesolution.ng/app/) — Wallet ledger, KYC & services grid",
        altText: "Datamesolution.ng authenticated web app dashboard with wallet balance and service shortcuts",
        kind: "dashboard",
        isFeatured: false,
        order: 1,
      },
      {
        id: "datame-com-hero",
        url: "/assets/aistudio/datameslution.com_4af24f27.png",
        caption: "Original v1 Storefront (datamesolution.com) — Core VTU & reseller storefront",
        altText: "Datamesolution.com original public storefront landing screen",
        kind: "desktop",
        isFeatured: false,
        order: 2,
      },
      {
        id: "datame-com-dash",
        url: "/assets/aistudio/datamesoluton.com2_f8afb682.png",
        caption: "Original v1 Portal (datamesolution.com/profile/) — Early subscriber dashboard & wallet view",
        altText: "Datamesolution.com subscriber profile and service portal interface",
        kind: "before-after",
        isFeatured: false,
        order: 3,
      },
    ],
    technologies: [
      "Web Platforms (.com & .ng)",
      "Mobile Applications & Admin Systems",
      "Payment & Virtual Account Workflows",
      "Multi-Provider Fallback Concepts",
      "WhatsApp Bot & Educational PIN Flows",
    ],
    links: [
      { label: "New Platform (.ng)", url: "https://datamesolution.ng/" },
      { label: "Original Platform (.com)", url: "https://datamesolution.com/" },
    ],
    overview:
      "Managed continuously since August 2021, Datamesolution Technologies operates across web, mobile applications, and administrative reconciliation systems for Nigerian consumers and resellers. Growth milestones: reached 5,000 users in 2023, 10,000 users in 2025, and 13,840 tracked user records as of December 2026 (while marketing banners on datamesolution.ng reflect 15,000+), alongside 1,000+ Google Play Store downloads tracked separately.",
    problemStatement:
      "In high-volume VTU and digital utility commerce, single-provider dependency and silent transaction failures create customer frustration, manual reconciliation overhead, and lost trust.",
    targetUsers:
      "Nigerian everyday subscribers, students, and local digital service resellers purchasing data bundles, airtime, cable TV, electricity tokens, educational PINs, and recharge card printing.",
    motivation:
      "Transitioning from basic service delivery on datamesolution.com to stronger operational resilience, cleaner service categorization, and failure-aware transaction workflows on datamesolution.ng.",
    designApproach:
      "Treated software beyond surface UI: organized categorized data plans, streamlined token and educational PIN generation, integrated WhatsApp bot touchpoints, and structured transaction fallback thinking where supported across providers.",
    keyFeatures: {
      implemented: [
        "Original platform (datamesolution.com) maintained alongside newer datamesolution.ng",
        "13,840 reported users (as of December 2026; 5,000 in 2023 → 10,000 in 2025) and 1,000+ Play Store downloads (separate metric)",
        "Mobile data, airtime, cable TV, electricity tokens, educational PINs, bulk SMS & recharge card printing",
        "Virtual account funding, wallet ledger, referral/reseller tiers, and administrative tracking",
      ],
      developing: [
        "Transaction fallbacks, improved handling of failed/interrupted transactions, and multi-provider fallback mechanisms where supported",
        "WhatsApp bot integration, improved token/PIN generation, and better categorized data plans",
      ],
      planned: [
        "Automated anomaly detection and predictive operational monitoring across service endpoints",
      ],
    },
    challenges: [
      "Handling partial or timed-out upstream telecom responses without double-charging user wallets.",
      "Coordinating payment gateway webhooks, service providers, and customer support transparently.",
    ],
    tradeoffs: [
      "Maintained the proven datamesolution.com platform live for existing customers while rolling out architectural and UX improvements on datamesolution.ng.",
    ],
    lessonsLearned: [
      "Operational resilience, clear failure states, and business continuity matter as much as frontend polish.",
      "Observing recurring platform bottlenecks sparked my M.Tech interest in predictive anomaly detection for critical systems.",
    ],
    futureImprovements: [
      "Continue documenting automated failover routing and anomaly metrics from live operations.",
    ],
    missingVerificationItems: [
      "Confirm which specific multi-provider fallback routes are live in production vs. staged.",
    ],
  },

  // ========================
  // B. PRODUCTS UNDER DEVELOPMENT
  // ========================
  {
    id: "mentorgrid",
    title: "MentorGrid",
    subtitle: "AI-Assisted Frontend & Software Engineering Learning Workspace",
    portfolioSection: "under-development",
    category: "EdTech",
    tags: ["EdTech", "Software Development", "Product Design"],
    status: "In Development",
    publishState: "published",
    featured: false,
    year: "2026 – Present",
    role: "Creator, Curriculum Designer & Frontend Developer",
    summary:
      "An interactive, PWA-capable learning workspace currently under active development—organizing multi-course pathways (Frontend Web Engineer, Full-Stack & Applied AI Builder, Programming & Data Foundations) with an 84-lesson daily dashboard and a 100-mark Weekly Practical Projects Studio.",
    mockupType: "mentorgrid",
    isConceptualMockup: false,
    verificationTier: "User-Confirmed",
    layoutStyle: "editorial-gallery",
    gallery: [
      {
        id: "mentorgrid-dashboard",
        url: "/assets/aistudio/mentorgrid1_8b892731.PNG",
        caption: "MentorGrid Daily Dashboard — Personalized Learning Workspace, Course Progress & Multi-Course Paths",
        altText: "MentorGrid Daily Dashboard showing AI-Assisted Frontend Development progress, 84 lessons across 48 modules, and three structured learning paths",
        kind: "cover",
        isFeatured: true,
        order: 0,
      },
      {
        id: "mentorgrid-weekly-projects",
        url: "/assets/aistudio/mentorgrid_ed541077.PNG",
        caption: "Weekly Practical Projects Studio — Engineering Build Submission & 100-Mark Rubric Readiness",
        altText: "MentorGrid Weekly Practical Projects Studio displaying rubric readiness gauge, GitHub repository and Vercel deployment submission form, and grading panel",
        kind: "dashboard",
        isFeatured: false,
        order: 1,
      },
    ],
    technologies: ["React & TypeScript", "Tailwind CSS", "PWA Installable App", "Curriculum Architecture"],
    links: [],
    overview:
      "MentorGrid turns classroom mentoring experience into a structured, self-paced engineering studio—pairing a personalized Daily Dashboard (84 lessons across 48 modules) with multi-course career tracks and a Weekly Practical Projects Studio graded against a 100-mark rubric.",
    problemStatement:
      "New developers often jump between fragmented video tutorials without structured milestones, rubric criteria, or practical project submission workflows.",
    targetUsers:
      "Beginner frontend learners, bootcamp interns, and 3MTT cohort participants building real engineering habits.",
    motivation:
      "Informed directly by training 50+ aspiring developers and managing 170+ 3MTT students at Kinplus Technologies.",
    designApproach:
      "Dark-mode focused learning studio with Light/Dark/Auto themes, structured sidebar navigation (Courses Catalogue, Daily Dashboard, Course Curriculum, Active Lesson, Progress & Mastery, Weekly Projects), and installable PWA support.",
    keyFeatures: {
      implemented: [
        "Personalized Daily Dashboard tracking lesson/module completion across 84 lessons & 48 modules",
        "Structured learning paths: Frontend Web Engineer (140h), Full-Stack & Applied AI Builder (180h), Programming & Data Foundations (96h)",
        "Weekly Practical Projects Studio with 100-mark rubric readiness tracking and GitHub/Vercel submission fields",
      ],
      developing: [
        "Interactive Active Lesson studio content and automated rubric validation checks",
        "Public deployment and cohort mentor review dashboard",
      ],
      planned: ["Public beta launch for Kinplus and 3MTT learners"],
    },
    challenges: ["Sequencing 48 modules so beginners build confidence before tackling full-stack and AI workflows."],
    tradeoffs: ["Prioritized structured rubric-based project submissions over passive multiple-choice quizzes."],
    lessonsLearned: ["Clear weekly deliverables and transparent rubrics remove ambiguity about 'what to build next'."],
    futureImprovements: ["Publish live demo URL and attach GitHub repository link once public beta launches."],
  },

  // ========================
  // D. UX/UI DESIGN & PROTOTYPE PROJECTS
  // ========================
  {
    id: "dreamfund",
    title: "DreamFund",
    subtitle: "Student & Cause Crowdfunding UX Research, IA & Approval Flow Case Study",
    portfolioSection: "ux-prototype",
    category: "UX/UI Prototypes",
    tags: ["Product Design", "UX/UI Prototypes", "FinTech"],
    status: "Prototype",
    publishState: "published",
    featured: false,
    year: "2025",
    role: "Product & UX/UI Designer",
    summary:
      "A student & cause crowdfunding UX case study covering user personas, empathy mapping, user journey mapping, information architecture, and admin campaign verification flows in FigJam.",
    mockupType: "ux-dreamfund",
    isConceptualMockup: false,
    verificationTier: "User-Confirmed",
    layoutStyle: "editorial-gallery",
    gallery: [
      {
        id: "dreamfund-ia",
        url: "/assets/aistudio/dreamfund_51706e63.png",
        caption: "DreamFund Information Architecture — Campaign Explore, Fundraiser Dashboard & Organization Sponsorship",
        altText: "FigJam Information Architecture diagram showing DreamFund user roles and navigation structure",
        kind: "cover",
        isFeatured: true,
        order: 0,
      },
      {
        id: "dreamfund-flow",
        url: "/assets/aistudio/dreamfund2_bd4b51a5.png",
        caption: "End-to-End Campaign Submission & Admin Approval User Flow",
        altText: "DreamFund user flow and admin verification approval diagram in FigJam",
        kind: "architecture",
        isFeatured: false,
        order: 1,
      },
      {
        id: "dreamfund-journey",
        url: "/assets/aistudio/dreamfund3_fba9225a.png",
        caption: "Student Fundraiser Journey Map (Tammy) — Discovery, Verification & Campaign Sharing",
        altText: "DreamFund student fundraiser journey map across awareness, verification, and funding stages",
        kind: "before-after",
        isFeatured: false,
        order: 2,
      },
      {
        id: "dreamfund-persona",
        url: "/assets/aistudio/dreamfund4_25502c12.png",
        caption: "Persona Synthesis & Empathy Map (Uche Johnson) — Trust & Donor Transparency",
        altText: "DreamFund persona profile and empathy map in FigJam UX research board",
        kind: "before-after",
        isFeatured: false,
        order: 3,
      },
    ],
    technologies: ["Figma", "FigJam UX Research", "Information Architecture", "User Journey Mapping", "Approval Flows"],
    links: [],
    overview:
      "DreamFund is a structured product design and UX research case study built around credible student and cause crowdfunding—separating campaign discovery, fundraiser dashboards, organization bulk sponsorship, and admin verification.",
    problemStatement:
      "Student fundraisers and grassroots donors struggle with fragmented verification and low transparency around whether crowdfunding campaigns are legitimate.",
    targetUsers: "University students raising tuition/project funds, individual donors, and institutional sponsors.",
    motivation:
      "Applied human-centered UX research methods (empathy maps, personas, journey mapping, and multi-role IA) from product design training to solve trust friction in crowdfunding.",
    designApproach:
      "Mapped the complete FigJam UX architecture before visual UI execution—defining clear fundraiser onboarding, verification checkpoints, donor flows, and admin moderation queues.",
    uxDetails: {
      designChallenge:
        "Balance low-friction campaign creation for students with strict admin approval safeguards that earn donor and sponsor confidence.",
      designObjectives: [
        "Define clear separation between Individual Donor, Student Fundraiser, Organization Sponsor, and Admin moderation flows",
        "Map end-to-end verification pain points through the Tammy student journey map",
        "Ground visual hierarchy in real persona fears around trust and payout transparency",
      ],
      userJourney:
        "Discovery & Registration → Identity/Document Verification → Campaign Approval → Public Share & Donation Tracking → Payout Disbursement.",
      wireframesNote:
        "Captured complete Information Architecture, Admin Approval User Flow, Journey Map, and Empathy Map artifacts in FigJam.",
      desktopMobileNote:
        "Structured role-based flows for web sponsorship dashboards and mobile campaign sharing.",
      designDecisions: [
        "Introduced explicit admin approval checkpoints between draft submission and public campaign listing to protect donor trust.",
      ],
    },
    keyFeatures: {
      implemented: [
        "FigJam Information Architecture, User & Admin Approval Flows, Student Journey Map & Empathy Map",
      ],
      developing: ["High-fidelity Figma interactive UI screens"],
      planned: ["Publish interactive Figma prototype link"],
    },
    challenges: ["Designing verification gates that prevent fraud without discouraging genuine student fundraisers."],
    tradeoffs: ["Prioritized research alignment and role architecture prior to high-fidelity visual screens."],
    lessonsLearned: ["Clear admin approval flows directly determine donor willingness to contribute."],
    futureImprovements: ["Attach high-fidelity Figma UI screens and shareable prototype URL when ready."],
    missingVerificationItems: ["Add public Figma prototype link and high-fidelity UI screens if exported."],
  },
  {
    id: "piggyvest-redesign",
    title: "PiggyVest Landing Page Redesign",
    subtitle: "Unofficial FinTech Concept & Conversion-Focused Exploration",
    portfolioSection: "ux-prototype",
    category: "UX/UI Prototypes",
    tags: ["Product Design", "UX/UI Prototypes", "FinTech"],
    status: "Prototype",
    publishState: "published",
    featured: false,
    year: "2025",
    role: "UI/UX Designer",
    summary:
      "An unofficial landing page redesign exploration examining how Nigerian digital savings products can communicate trust, security, and savings plans with sharper conversion hierarchy.",
    mockupType: "ux-piggyvest",
    isConceptualMockup: false,
    verificationTier: "User-Confirmed",
    layoutStyle: "editorial-gallery",
    gallery: [
      {
        id: "piggyvest-hero",
        url: "/assets/aistudio/piggyvest2_8e483a67.png",
        caption: "PiggyVest Hero Redesign Artboard — 'The Better Way to Save & Invest' in Figma",
        altText: "Figma artboard showing unofficial PiggyVest hero redesign with clear CTA hierarchy",
        kind: "cover",
        isFeatured: true,
        order: 0,
      },
      {
        id: "piggyvest-saver",
        url: "/assets/aistudio/piggyvest1_71b87ed6.png",
        caption: "Editorial Social Proof Section — 'Meet Our Saver of the Month' component frame",
        altText: "Figma frame of PiggyVest Saver of the Month editorial showcase",
        kind: "desktop",
        isFeatured: false,
        order: 1,
      },
    ],
    technologies: ["Figma", "Conversion UX", "FinTech Communication", "Responsive Web Design"],
    disclaimerNote:
      "Unofficial Concept / Independent Design Exploration — not an official PiggyVest project.",
    links: [],
    overview:
      "An independent FinTech UX exploration rethinking hero value communication, savings product storytelling, and trust reinforcement on PiggyVest's public landing experience.",
    problemStatement:
      "FinTech landing pages often accumulate competing product banners over time, diluting the first-time user's understanding of where to start.",
    targetUsers: "First-time Nigerian digital savers and investors evaluating platform trustworthiness.",
    motivation:
      "Analyze and refine real-world Nigerian FinTech communication, visual hierarchy, and conversion flow.",
    designApproach:
      "Clear above-the-fold positioning, structured savings-tier storytelling, and restrained trust cues.",
    uxDetails: {
      designChallenge:
        "Communicate multiple savings/investment features while preserving a single dominant focal CTA.",
      designObjectives: [
        "Clarify above-the-fold value proposition and primary CTA",
        "Improve scannability of core savings plans",
        "Elevate security and social proof positioning",
      ],
      userJourney: "Hero Promise → Savings Plan Exploration → Trust & Security Proof → Account CTA.",
      wireframesNote: "Focused on before-and-after hierarchy comparison.",
      desktopMobileNote: "Evaluated both 1440px desktop composition and mobile CTA reachability.",
      designDecisions: [
        "Consolidated competing visual cards into a paced editorial rhythm with clearer typographic contrast.",
      ],
    },
    keyFeatures: {
      implemented: ["Unofficial redesign hero and social-proof Figma artboards attached"],
      developing: ["Full multi-viewport prototype polish"],
      planned: ["Add public Figma prototype link when shared"],
    },
    challenges: ["Respecting recognizable brand energy while simplifying visual density."],
    tradeoffs: ["Prioritized clarity for new savers over showcasing every secondary product at once."],
    lessonsLearned: ["Conversion design depends heavily on removing cognitive friction above the fold."],
    futureImprovements: ["Publish public Figma prototype link alongside captured artboards."],
    missingVerificationItems: ["Optional: attach public Figma prototype URL when shared."],
  },
  {
    id: "kuda-redesign",
    title: "Kuda Microfinance Bank Landing Redesign",
    subtitle: "Unofficial FinTech Hero & Navigation Exploration (Techcrush Assignment)",
    portfolioSection: "ux-prototype",
    category: "UX/UI Prototypes",
    tags: ["Product Design", "UX/UI Prototypes", "FinTech"],
    status: "Prototype",
    publishState: "published",
    featured: false,
    year: "2025",
    role: "UI/UX Designer",
    summary:
      "An unofficial Figma landing page concept reimagining Kuda Microfinance Bank's navigation architecture, hero value proposition ('Get more with Kuda.'), and above-the-fold onboarding CTA.",
    mockupType: "ux-kuda",
    isConceptualMockup: false,
    verificationTier: "User-Confirmed",
    layoutStyle: "hero-split",
    gallery: [
      {
        id: "kuda-hero",
        url: "/assets/aistudio/kuda_landing_page_redesign_81bc7d01.png",
        caption: "Kuda Landing Page Hero & Header Redesign — Figma Artboard (Techcrush Assignment)",
        altText: "Figma artboard of unofficial Kuda Microfinance Bank hero landing page redesign",
        kind: "cover",
        isFeatured: true,
        order: 0,
      },
    ],
    technologies: ["Figma", "Navigation Architecture", "Hero Typography", "FinTech UI"],
    disclaimerNote:
      "Unofficial Concept / Independent Design Exploration — created as a Techcrush Figma assignment; not affiliated with Kuda Microfinance Bank.",
    links: [],
    overview:
      "Created as an applied FinTech interface exercise, this redesign explores how a modern Nigerian digital bank can balance crisp typography, structured product navigation, and a calm above-the-fold onboarding call to action.",
    problemStatement:
      "Digital banking landing screens must communicate regulatory credibility and product breadth without overwhelming prospective retail customers.",
    targetUsers: "Mobile-first Nigerian banking customers exploring digital accounts and everyday transfers.",
    motivation: "Practicing Figma component discipline and high-contrast visual hierarchy on a familiar FinTech product.",
    designApproach:
      "Minimal top navigation bar paired with a high-contrast headline, clear licensing reassurance, and direct account creation action.",
    uxDetails: {
      designChallenge: "Organize Personal, Business, and Company links without cluttering the primary hero.",
      designObjectives: [
        "Anchor the viewport on a concise single-sentence value proposition",
        "Maintain generous whitespace around device previews and brand accents",
      ],
      userJourney: "Hero Promise → Regulatory Reassurance → Join Kuda CTA.",
      wireframesNote: "Built in Figma with reusable navigation and button variants.",
      desktopMobileNote: "1440px desktop hero artboard captured from Figma workspace.",
      designDecisions: ["Paired clean purple brand accents with disciplined spacing and uncluttered header actions."],
    },
    keyFeatures: {
      implemented: ["Desktop hero & navigation bar Figma artboard captured"],
      developing: ["Responsive mobile breakpoint expansion"],
      planned: ["Publish interactive Figma prototype link if shared publicly"],
    },
    challenges: ["Balancing visual personality with calm banking legibility."],
    tradeoffs: ["Scoped to the flagship hero and header architecture for assignment delivery."],
    lessonsLearned: ["Restraint in header navigation immediately improves first-impression scanability."],
    futureImprovements: ["Add mobile breakpoint screens and optional public Figma prototype URL."],
  },
];

export const COMPACT_PROJECTS: CompactProject[] = [
  {
    id: "self-healing",
    title: "Self-Healing Project",
    category: "Master's Thesis (Ongoing) · Resilient & Predictive Systems",
    status: "In Development",
    description:
      "Ongoing Master's thesis research and engineering work focused on self-healing system resilience, predictive fault detection, and automated recovery workflows.",
    stackNote: "Ongoing M.Tech Thesis Exploration · Detailed Documentation Pending Completion",
  },
];

export const RESEARCH_ITEMS: ResearchItem[] = [
  {
    id: "lassa-fever-mobile-alert",
    title: "Mobile Alert System for Disseminating Lassa Fever Outbreak Information",
    category: "Public Health Informatics & Mobile Systems",
    classification: "B.Tech Group Project",
    academicInstitution: "Federal University of Technology, Akure (FUTA)",
    department: "Computer Science, School of Computing",
    qualification: "Bachelor of Technology (B.Tech) in Computer Science",
    authors: "Okereke David Chidozie (Project Coordinator & Project Writer) & Group Co-Authors",
    myContribution:
      "Project coordinator and project writer (user-confirmed). Group project co-author.",
    completionDate: "December 2023",
    status: "Research Completed",
    publishState: "published",
    isPrivate: false,
    verificationTier: "User-Confirmed",
    abstract:
      "The project proposes a mobile alert system for disseminating Lassa fever outbreak information and supporting outbreak prediction. It explores the use of machine learning, a structured database, and a notification web service to distribute verified alerts through SMS, email, in-app notifications, and push notifications to the general public and health authorities.",
    plainSummary:
      "Proposed a multi-channel mobile alert architecture and outbreak-prediction exploration using machine learning and notification web services to deliver Lassa fever updates via SMS, email, in-app, and push channels.",
    researchProblem:
      "During public health outbreaks, fragmented or slow official communication forces communities to rely on informal rumours and delays coordinated response from health authorities.",
    objectives: [
      "Propose a mobile alert system architecture for disseminating verified Lassa fever outbreak information",
      "Explore machine learning concepts to support outbreak prediction alongside a central database",
      "Design multi-channel notification delivery via SMS, email, in-app, and push notifications for the general public and health authorities",
    ],
    methodology:
      "System architecture design combining a central database, machine learning prediction exploration, and a notification web service across mobile and messaging channels.",
    tools: [
      "Mobile Alert Architecture",
      "Machine Learning (Exploratory)",
      "Notification Web Service (SMS, Email, Push, In-App)",
      "Database Systems",
    ],
    keyFindings: [
      "Structured multi-channel notification design addresses alert delivery delays across both internet-connected and SMS-reliant audiences.",
      "System proposed for public health awareness and prediction support; not claimed as clinically validated or publicly deployed pending full-report confirmation.",
    ],
    contribution:
      "Coordinated the group effort and served as project writer, delivering a structured academic design study that motivated subsequent postgraduate interest in predictive data systems.",
    driveUrl: "",
    missingFlag: "Attach verified Google Drive link for the full B.Tech project report.",
  },
  {
    id: "agentic-crop-management-mtech",
    title:
      "Development of a Multi-Agent System Framework for Precision Crop Management and Resource Optimization in Southwestern Nigeria",
    category: "Agentic AI & Precision Agriculture",
    classification: "M.Tech Research Project",
    academicInstitution: "Federal University of Technology, Akure (FUTA)",
    department: "Information Technology, School of Computing",
    qualification: "Master of Technology (M.Tech) in Information Technology",
    authors: "Okereke David Chidozie and Gboyega Adeolu Ademola",
    supervisor: "Dr. Akinbo Racheal",
    myContribution:
      "Built the research and technical implementation; co-author Gboyega Adeolu Ademola reviewed and assisted with funding (user-confirmed).",
    completionDate: "June 2026",
    status: "In Progress",
    publishState: "published",
    isPrivate: false,
    verificationTier: "Extracted from Research Document",
    abstract:
      "The study proposes and evaluates a Multi-Agent System framework for precision crop management and resource optimization tailored to Southwestern Nigeria. Using Design Science Research methodology, Python, SPADE, FIPA standards, and a Blackboard communication model, four cooperating agents (Soil Monitoring Agent, Weather Prediction Agent, Decision-Orchestration Agent, and Actuator Control Agent) coordinate agronomic resource decisions. Per the supplied research abstract (pending check against full thesis document), reported experimental figures indicate a 23.4% reduction in water usage, 19.7% reduction in fertilizer consumption, and 14.2% increase in maize yield index.",
    plainSummary:
      "M.Tech thesis co-authored under Dr. Akinbo Racheal designing a 4-agent Python/SPADE/FIPA Blackboard framework (Soil Monitoring, Weather Prediction, Decision-Orchestration, Actuator Control) for precision agriculture in Southwestern Nigeria.",
    researchProblem:
      "Agricultural resource management in Southwestern Nigeria faces inefficient water and fertilizer allocation due to fragmented soil, climate, and agronomic decision signals.",
    objectives: [
      "Architect four cooperating agents (Soil Monitoring, Weather Prediction, Decision-Orchestration, Actuator Control) using SPADE and FIPA standards",
      "Coordinate inter-agent reasoning via a shared Blackboard communication model",
      "Evaluate resource optimization under Design Science Research methodology tailored to Southwestern Nigeria",
    ],
    methodology:
      "Design Science Research methodology implementing a Python multi-agent framework using SPADE, FIPA agent standards, and a Blackboard communication architecture.",
    tools: [
      "Python",
      "SPADE",
      "FIPA Standards",
      "Blackboard Communication Model",
      "Design Science Research",
    ],
    keyFindings: [
      "Cooperating 4-agent architecture: Soil Monitoring Agent, Weather Prediction Agent, Decision-Orchestration Agent, and Actuator Control Agent.",
      "Per supplied abstract (verify against full thesis document before promoting as headline statistics): 23.4% reduction in water usage, 19.7% reduction in fertilizer consumption, and 14.2% increase in maize yield index.",
    ],
    contribution:
      "Led research design and technical implementation under the supervision of Dr. Akinbo Racheal, demonstrating applied agentic AI engineering for regional agricultural sustainability.",
    driveUrl: "",
    missingFlag: "Attach Google Drive thesis link and cross-check abstract experimental figures against the full research document.",
  },
  {
    id: "database-performance-tuning-term-paper",
    title:
      "A Framework for Database Performance Tuning and Query Optimization in Nigerian Enterprise Systems",
    category: "Database Systems & Enterprise Architecture",
    classification: "M.Tech Term Paper (Secondary Research)",
    academicInstitution: "Federal University of Technology, Akure (FUTA)",
    department: "Information Technology",
    qualification: "Master of Technology (M.Tech) in Information Technology",
    authors: "Okereke David Chidozie",
    myContribution: "Sole author — secondary research and conceptual framework design.",
    completionDate: "2 March 2026",
    status: "Research Completed",
    publishState: "published",
    isPrivate: false,
    verificationTier: "Extracted from Research Document",
    abstract:
      "This term paper proposes a conceptual framework for database performance tuning and query optimization in high-traffic Nigerian enterprise systems. Based on secondary research, it examines physical schema design, indexing strategies, cost-based query transformation, logical query restructuring, and buffer cache management.",
    plainSummary:
      "Conceptual M.Tech term paper synthesizing physical schema design, indexing strategies, cost-based query transformation, logical restructuring, and buffer cache management for high-traffic Nigerian enterprise databases.",
    researchProblem:
      "High-traffic enterprise platforms in Nigeria face latency bottlenecks and resource contention when database schemas, indexes, and query execution plans are poorly tuned.",
    objectives: [
      "Synthesize physical schema design and indexing strategies for high-throughput workloads",
      "Examine cost-based query transformation, logical query restructuring, and buffer cache management",
      "Propose a structured conceptual optimization framework for Nigerian enterprise systems",
    ],
    methodology:
      "Secondary literature synthesis and conceptual systems framework design (no live enterprise deployment or measured production benchmarks claimed).",
    tools: [
      "Physical Schema Design",
      "Indexing Strategies",
      "Cost-Based Query Transformation",
      "Buffer Cache Management",
    ],
    keyFindings: [
      "Structured multi-layer optimization checklist spanning logical query restructuring through physical storage and memory buffer tuning.",
      "Classified strictly as a conceptual term paper based on secondary research rather than a deployed production solution.",
    ],
    contribution:
      "Provides a grounded architectural reference connecting operational database bottlenecks with systematic tuning practices.",
    driveUrl: "",
    missingFlag: "Attach Google Drive link for the term paper PDF.",
  },
  {
    id: "iot-air-pollution-monitoring-futa",
    title: "IoT-Based Air Pollution Monitoring System",
    category: "Internet of Things (IoT) & Environmental Sensing",
    classification: "M.Tech Term Paper (Proposed System / Design Study)",
    academicInstitution: "Federal University of Technology, Akure (FUTA)",
    department: "Information Technology",
    courseCode: "IFT 807",
    qualification: "Master of Technology (M.Tech) in Information Technology",
    authors: "Okereke David Chidozie",
    lecturer: "Dr Oyelade",
    myContribution: "Sole author — proposed three-layer IoT system design study.",
    completionDate: "14 February 2026",
    status: "Research Completed",
    publishState: "published",
    isPrivate: false,
    verificationTier: "Extracted from Research Document",
    abstract:
      "Completed for IFT 807 under Dr Oyelade, this paper explores a proposed IoT-based air pollution monitoring system for FUTA campus. It describes a three-layer architecture covering sensing, communication, and application layers using low-cost gas and particle sensors, microcontrollers, wireless communication, cloud monitoring, and real-time alert mechanisms.",
    plainSummary:
      "Proposed three-layer IoT architecture (sensing, communication, application) using low-cost gas/particulate sensors, microcontrollers, wireless telemetry, and cloud alerts for FUTA campus air quality monitoring.",
    researchProblem:
      "University campuses lack localized, continuous air quality visibility using affordable sensor hardware and automated cloud alerting.",
    objectives: [
      "Design a three-layer IoT architecture (sensing, communication, application) suited for campus monitoring",
      "Specify low-cost gas/particle sensor and microcontroller integration with wireless cloud telemetry",
      "Outline threshold-based environmental alerts without claiming physical campus-wide deployment",
    ],
    methodology:
      "Conceptual IoT architecture and system design study (proposed design; does not imply a complete campus-wide sensor network has already been deployed).",
    tools: [
      "Three-Layer IoT Architecture",
      "Gas & Particle Sensors",
      "Microcontrollers",
      "Wireless Telemetry & Cloud Alerts",
    ],
    keyFindings: [
      "Demonstrates how low-cost sensor nodes can map cleanly to a modular sensing–communication–application cloud pipeline.",
      "Classified strictly as a proposed system/design study rather than a deployed campus sensor network.",
    ],
    contribution:
      "Documents practical IoT systems architecture fundamentals under IFT 807 coursework.",
    driveUrl: "",
    missingFlag: "Attach Google Drive link for the IFT 807 paper.",
  },
  {
    id: "infrastructure-population-predictive-draft",
    title: "Predictive Anomaly Detection & Population/Infrastructure Data Systems",
    category: "Data Science & Infrastructure Resilience (Research Draft)",
    classification: "Draft Research Exploration",
    academicInstitution: "Postgraduate Research Exploration",
    completionDate: "Draft / Planned",
    status: "Draft",
    publishState: "draft",
    isPrivate: true,
    verificationTier: "Awaiting Evidence",
    abstract:
      "Research direction articulated in Statement of Purpose exploring statistical modeling, sensor/operational telemetry analysis, and anomaly detection for Nigerian infrastructure resilience and population-scale decision systems.",
    plainSummary:
      "Draft research track investigating predictive modeling and early anomaly detection for energy, urban, and population data systems.",
    researchProblem:
      "Many strategic Nigerian infrastructure systems rely on reactive maintenance and assumptions rather than predictive anomaly detection.",
    objectives: [
      "Explore statistical and machine learning anomaly detection over operational records",
      "Build clear visual diagnostics supporting earlier preventive intervention",
    ],
    methodology: "Exploratory statistical analysis, anomaly detection modeling, and data visualization.",
    tools: ["Python", "Statistical Analysis", "Machine Learning Foundations"],
    keyFindings: ["Draft entry kept private until exact thesis/paper title and Drive link are supplied."],
    contribution: "Draft research agenda.",
    driveUrl: "",
    missingFlag: "Draft/Private: Supply exact title and set to Published when ready.",
  },
];

export const DEFAULT_INSIGHTS: PortfolioInsight[] = [
  {
    id: "sop-data-driven-systems",
    title: "From Software Delivery to Predictive, Data-Driven Systems",
    kind: "Article",
    publishState: "published",
    summary:
      "Reflections from my Statement of Purpose on moving from building a Lassa fever alert app and operating Datamesolution toward AI and predictive decision-making.",
    body: "Across my undergraduate project building a Mobile Alert System for Lassa fever outbreaks, managing transaction trends at Datamesolution Technologies, and supporting digital training at Brainbench Academy, one lesson stood out repeatedly: software interfaces alone are not enough when operational decisions rely on guesswork instead of data. That realization—paired with training in Python, Data Analytics, and Machine Learning—drives my transition from frontend and product engineering toward intelligent, data-driven systems.",
    tags: ["AI Engineering", "Data Systems", "Career Journey"],
    createdAt: "2026-04-01",
    updatedAt: "2026-04-01",
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: "kinplus",
    organization: "Kinplus Technologies",
    role: "Frontend Development Instructor | 3MTT Software Dev. Instructor (NJFP)",
    period: "April 2026 – Present",
    location: "Ado-Ekiti, Nigeria · On-Site",
    track: "Teaching & Mentorship",
    summary:
      "Teaching, mentoring, and managing practical software development cohorts for aspiring developers, interns, and 3MTT students.",
    highlights: [
      "Trained 50+ aspiring developers and interns in HTML5, CSS3, JavaScript, responsive web design, and frontend workflows.",
      "Managed and coordinated 170+ 3MTT students—supporting progress check-ins, live code reviews, and cohort milestones.",
      "Promoted user-centered UI/UX design thinking and collaborative engineering habits across cohort teams.",
    ],
  },
  {
    id: "datamesolution-exp",
    organization: "Datamesolution Technologies",
    role: "Founder, CEO & Digital Product Lead",
    period: "August 2021 – Present",
    location: "Nigeria · Remote / Founder-Led",
    track: "Professional",
    summary:
      "Leading business strategy, digital product design, and multi-platform operations across datamesolution.com and datamesolution.ng.",
    highlights: [
      "Built and scaled a multi-service digital platform serving 13,840 users (reported December 2026; milestones: 5,000 in 2023 and 10,000 in 2025), alongside 1,000+ separate Google Play Store downloads.",
      "Spearheaded platform evolution (datamesolution.ng) focusing on transaction reliability, failure handling, categorized data plans, and WhatsApp bot workflows.",
      "Coordinated external developers and API providers while translating operational bottlenecks into clean product requirements.",
    ],
  },
  {
    id: "brainbench",
    organization: "Brainbench Technology / Brainbench Academy",
    role: "Learner Support & Engagement Officer | UI/UX Instructor & CBT Support (NYSC)",
    period: "Aug 2024 – Dec 2025",
    location: "Ado-Ekiti, Nigeria · On-Site",
    track: "Teaching & Mentorship",
    summary:
      "Served as Learner Support & Engagement Officer as part of the team supporting 700+ program users during NYSC, directly trained 7 learners in UI/UX, and supported CBT infrastructure.",
    highlights: [
      "Served primarily as Learner Support & Engagement Officer alongside the Brainbench team supporting 700+ users under a World Bank-supported digital skills initiative.",
      "Directly trained 7 learners in practical UI/UX design fundamentals and supported curriculum clarity.",
      "Configured, secured, and troubleshot hardware, local networks, and CBT software systems for seamless examination operations.",
    ],
  },
  {
    id: "talent-nation",
    organization: "Talent Nation / Learn2Earn",
    role: "AI Engineering Fellow",
    period: "2026 (Cohort Dates Pending Confirmation)",
    location: "Remote",
    track: "Professional",
    summary:
      "Advancing applied AI engineering capabilities through hands-on product sprints, structured LLM workflows, and challenge builds.",
    highlights: [
      "Explored and prototyped ActionAI during the Talent Nation AI Rebuild Challenge—converting raw conversations into structured tasks and deadlines.",
      "Practicing end-to-end AI application design, prompt engineering, and API integration.",
    ],
  },
  {
    id: "rightmind",
    organization: "RightMInd Africa",
    role: "Lead Graphics Designer (Volunteer)",
    period: "June 2025 – Dec 2025",
    location: "Remote · Volunteer",
    track: "Leadership & Volunteering",
    summary:
      "Led visual rebranding and design communications for youth seminars and community impact programs.",
    highlights: [
      "Directed brand visual refresh including logo direction, typography hierarchy, and reusable design templates.",
      "Designed seminar and outreach visuals contributing to 200% growth in community engagement and awareness (per CV records).",
    ],
  },
  {
    id: "christ-school",
    organization: "Christ School, Ado-Ekiti",
    role: "ICT Instructor (Volunteer)",
    period: "Oct 2024 – Dec 2024",
    location: "Ado-Ekiti, Nigeria · Volunteer",
    track: "Teaching & Mentorship",
    summary:
      "Taught secondary students foundational ICT and digital literacy through practical, project-based classroom exercises.",
    highlights: [
      "Introduced students to digital productivity tools, safe computing, and structured problem-solving.",
    ],
  },
  {
    id: "toltem",
    organization: "TOLTEM LIMITED",
    role: "Software Development Intern (Industrial Training)",
    period: "Sept 2022 – Feb 2023",
    location: "Ado-Ekiti / Akure · Hybrid",
    track: "Professional",
    summary:
      "Undergraduate SIWES industrial training focused on foundational web engineering and digital marketing execution.",
    highlights: [
      "Built foundational skills in website development with HTML, CSS, and JavaScript.",
      "Gained hands-on experience supporting digital marketing campaigns and web asset updates.",
    ],
  },
  {
    id: "davimart-exp",
    organization: "Davimart Provisions",
    role: "Store Manager & Operations Support",
    period: "2015 – 2025",
    location: "Ekiti State, Nigeria",
    track: "Professional",
    summary:
      "Managed retail operations, inventory control, pricing, and community customer service for an everyday provisions business.",
    highlights: [
      "Oversaw daily stock reconciliation, supplier coordination, and customer-first retail operations in Ekiti State.",
    ],
  },
  {
    id: "wccrm-leadership",
    organization: "WCCRM FUTA & Ekiti · NYSC OBS Media · Church Media Team",
    role: "Academic Coordinator · Treasurer · Secretary · IT & Media Volunteer",
    period: "2018 – Present",
    location: "Akure & Ado-Ekiti, Nigeria",
    track: "Leadership & Volunteering",
    summary:
      "Sustained community, academic, and technical stewardship across university fellowships, NYSC media studio, and church ICT operations.",
    highlights: [
      "Academic Coordinator, WCCRM Ekiti (Present); Treasurer, WCCRM FUTA (2023–2024); Secretary, WCCRM FUTA (2019–2022).",
      "NYSC OBS Media Studio IT & Multimedia Support Volunteer (Ekiti State, 2024)—supported live streams and studio IT troubleshooting.",
      "Church ICT & Media Team Volunteer (2018–Present)—sound systems, live broadcasting, website updates, and training junior volunteers.",
    ],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "software-dev",
    category: "Software & Frontend Development",
    subtitle: "Core immediate career track — translating designs into clean, responsive interfaces",
    skills: [
      {
        name: "HTML5, CSS3 & Responsive Design",
        evidenceLevel: "Production & Applied",
        evidenceNote: "Taught to 50+ Kinplus learners, 170+ 3MTT managed & applied across live web apps",
      },
      {
        name: "JavaScript (ES6+) & TypeScript",
        evidenceLevel: "Working Knowledge",
        evidenceNote: "Applied in Jambyte, Datamesolution Finance & portfolio interfaces",
      },
      {
        name: "React & Tailwind CSS",
        evidenceLevel: "Working Knowledge",
        evidenceNote: "Component architecture, state management & editorial design systems",
      },
      {
        name: "Python Programming",
        evidenceLevel: "Working Knowledge",
        evidenceNote: "Cisco & Coursera certified; used for FastAPI & M.Tech AI research",
      },
      {
        name: "Git, GitHub & VS Code",
        evidenceLevel: "Working Knowledge",
        evidenceNote: "Version control workflows and repository collaboration",
      },
    ],
  },
  {
    id: "product-design",
    category: "UI/UX & Digital Product Design",
    subtitle: "Human-centered systems thinking from research to interactive prototypes",
    skills: [
      {
        name: "UI/UX Design & Wireframing",
        evidenceLevel: "Production & Applied",
        evidenceNote: "Axia Africa certified; trained 7 UI/UX learners at Brainbench & applied in BizMIO, DreamFund",
      },
      {
        name: "Figma & Interactive Prototyping",
        evidenceLevel: "Production & Applied",
        evidenceNote: "High-fidelity interfaces, component libraries & landing page systems",
      },
      {
        name: "User Research & Design Thinking",
        evidenceLevel: "Production & Applied",
        evidenceNote: "Customer discovery, usability evaluation & flow simplification",
      },
      {
        name: "Visual Branding (Canva, Photoshop)",
        evidenceLevel: "Production & Applied",
        evidenceNote: "Led rebrand at RightMInd Africa (+200% engagement growth)",
      },
    ],
  },
  {
    id: "ai-tech",
    category: "AI & Emerging Systems",
    subtitle: "Long-term engineering specialization — grounded, useful intelligence",
    skills: [
      {
        name: "Google AI Studio & Gemini API",
        evidenceLevel: "Working Knowledge",
        evidenceNote: "Integrated into live products & portfolio intelligence workflows",
      },
      {
        name: "Prompt Engineering & Structured Outputs",
        evidenceLevel: "Working Knowledge",
        evidenceNote: "Applied in ActionAI extraction, Jambyte tutoring & Finance coaching",
      },
      {
        name: "Data Analytics & ML Foundations",
        evidenceLevel: "Active Study & Research",
        evidenceNote: "Coursera Data Science, ALX/AWS & Udacity certified; M.Tech thesis",
      },
      {
        name: "LLM API Exploration (Groq, OpenRouter)",
        evidenceLevel: "Active Study & Research",
        evidenceNote: "Evaluating latency, fallback routing & open-model tradeoffs",
      },
    ],
  },
  {
    id: "product-business",
    category: "Product Strategy & Business Operations",
    subtitle: "Connecting user problems, transaction reliability, and unit economics",
    skills: [
      {
        name: "Digital Product Management & Strategy",
        evidenceLevel: "Production & Applied",
        evidenceNote: "4+ years leading Datamesolution Technologies (.com & .ng)",
      },
      {
        name: "Payment & Provider Failure Handling",
        evidenceLevel: "Production & Applied",
        evidenceNote: "Virtual accounts, ledger reconciliation & fallback workflow planning",
      },
      {
        name: "Data Reporting (Microsoft Excel & Google Workspace)",
        evidenceLevel: "Production & Applied",
        evidenceNote: "Transaction analysis, cohort tracking & operational reporting",
      },
      {
        name: "CBT Systems & Network Troubleshooting",
        evidenceLevel: "Production & Applied",
        evidenceNote: "Maintained exam networks & hardware at Brainbench (2024–2025)",
      },
    ],
  },
  {
    id: "leadership-edu",
    category: "Teaching, Leadership & Communication",
    subtitle: "Empowering learners and stewarding teams with clarity and integrity",
    skills: [
      {
        name: "Technical Instruction & Curriculum Delivery",
        evidenceLevel: "Production & Applied",
        evidenceNote: "50+ trained & 170+ 3MTT managed (Kinplus) · 700+ user support & 7 UI/UX trained (Brainbench)",
      },
      {
        name: "Mentoring & Code/Design Review",
        evidenceLevel: "Production & Applied",
        evidenceNote: "Guiding beginners from zero markup to functional projects",
      },
      {
        name: "Team & Community Stewardship",
        evidenceLevel: "Production & Applied",
        evidenceNote: "WCCRM Secretary, Treasurer & Academic Coordinator roles",
      },
      {
        name: "Languages",
        evidenceLevel: "Production & Applied",
        evidenceNote: "English (Fluent) · Igbo (Native) · Yoruba (Intermediate) · French (Beginner)",
      },
    ],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: "mtech-futa",
    degree: "Master of Technology (M.Tech), Information Technology",
    institution: "Federal University of Technology, Akure (FUTA), Nigeria",
    period: "2025/2026 Academic Session – Present",
    status: "Coursework Completed · Research / Thesis Stage",
    details: [
      "Focus Areas: Artificial Intelligence, Data Systems, Internet of Things (IoT), Software Systems, Digital Innovation.",
      "M.Tech Research (June 2026): Development of a Multi-Agent System Framework for Precision Crop Management and Resource Optimization in Southwestern Nigeria — supervised by Dr. Akinbo Racheal.",
    ],
  },
  {
    id: "btech-futa",
    degree: "Bachelor of Technology (B.Tech), Computer Science",
    institution: "Federal University of Technology, Akure (FUTA), Nigeria",
    period: "2019 – 2024",
    status: "Graduated · Second Class Upper Honours (2:1) · CGPA: 4.32 / 5.00",
    details: [
      "Final Year Project: Mobile Alert System for Disseminating Lassa Fever Outbreak Information.",
      "MTN Foundation ICT Scholarship Recipient (2020–2024) for academic excellence and leadership.",
      "Federal Government Scholarship Board Award (2022–2023).",
      "Dean's List Recognition on four (4) occasions.",
    ],
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: "datacamp-ai-fundamentals",
    title: "AI Fundamentals (Fundamentals Certification)",
    issuer: "DataCamp",
    year: "Dec 2026",
    status: "Completed",
    domain: "AI & Data",
    imageUrl: "/assets/aistudio/AI_Fundamentals_-_datacamp_cb6ded1b.PNG",
    publishState: "published",
    description:
      "Certificate #AIF0021714973765 (Issued Dec 6, 2026) — Generative AI, LLM concepts, AI applications, and responsible AI foundations.",
  },
  {
    id: "cpn-frontend-nsq",
    title: "National Skills Qualification (NSQ) Level 3 in Frontend Web Development",
    issuer: "Computer Professionals (Registration Council of Nigeria) [CPN]",
    year: "Jun 2026",
    status: "Completed",
    domain: "Software & Web",
    imageUrl: "/assets/aistudio/CPN_-_frontend_414c2050.PNG",
    credentialUrl: "https://nsq.cpn.gov.ng/verify",
    publishState: "published",
    description:
      "Certificate Ref CPN/NSQ/24230607 (Issued June 3, 2026) — National vocational qualification in frontend web engineering verified via CPN.",
  },
  {
    id: "cyberaid-ai-llm",
    title: "Introduction to AI and LLM",
    issuer: "Cyberaid Labs",
    year: "2025 – 2026",
    status: "Completed",
    domain: "AI & Data",
    imageUrl: "",
    publishState: "published",
    description:
      "Foundational large language model concepts, prompt design, and applied AI workflows (certificate scan pending upload).",
  },
  {
    id: "axia-ux",
    title: "Product Design",
    issuer: "Axia Africa (School of Product)",
    year: "Aug 2025",
    status: "Completed",
    domain: "Design & Product",
    imageUrl: "/assets/aistudio/Product_Design_-_Axia_Africa_b50afa31.pdf",
    publishState: "published",
    description:
      "Certificate ID AX65635592 (Issued Aug 29, 2025) — End-to-end user research, wireframing, Figma prototyping, and usability testing.",
  },
  {
    id: "udacity-aws-genai",
    title: "Introducing Generative AI with AWS",
    issuer: "Udacity (Part of Accenture)",
    year: "Jul 2025",
    status: "Completed",
    domain: "AI & Data",
    imageUrl: "/assets/aistudio/Intro_to_Generative_AI_with_AWS_9c44ea0e.pdf",
    credentialUrl: "https://www.udacity.com/certificate/e/091ee4ee-3dfd-11f0-ba61-8fd71e721ce4",
    publishState: "published",
    description:
      "Completed July 4, 2025 — Foundation models, generative AI architecture patterns, and applied AWS GenAI workflows.",
  },
  {
    id: "alx-aice",
    title: "AI Career Essentials (AiCE)",
    issuer: "ALX Africa",
    year: "Jul 2024",
    status: "Completed",
    domain: "AI & Data",
    imageUrl:
      "/assets/aistudio/66-alx-aice-ai-career-essentials-certificate-david-chidozie_bc76b3e8.png",
    credentialUrl: "https://intranet.alxswe.com/certificates/ZeH8BEXFL9",
    publishState: "published",
    description:
      "Issued July 7, 2024 — Practical AI tooling, prompt engineering workflows, and applied workplace productivity.",
  },
  {
    id: "alx-virtual-assistant",
    title: "Virtual Assistant",
    issuer: "ALX Africa",
    year: "Nov 2024",
    status: "Completed",
    domain: "Design & Product",
    imageUrl:
      "/assets/aistudio/72-virtual-assistant-certificate-david-chidozie_1cb1bc04.png",
    credentialUrl: "https://savanna.alxafrica.com/certificates/3cSJHPTZys",
    publishState: "published",
    description:
      "Issued Nov 26, 2024 — Digital operations coordination, stakeholder communication, scheduling systems, and documentation.",
  },
  {
    id: "alx-prof-foundations",
    title: "Professional Foundations",
    issuer: "ALX Africa",
    year: "Sep 2024",
    status: "Completed",
    domain: "Design & Product",
    imageUrl:
      "/assets/aistudio/52-professional-foundations-certificate-david-okereke_ef41ed37.png",
    credentialUrl: "https://savanna.alxafrica.com/certificates/JGCZmfSP2c",
    publishState: "published",
    description:
      "Issued Sept 17, 2024 — Structured problem solving, technical communication, and collaborative product habits.",
  },
  {
    id: "aspire-leaders-2026",
    title: "2026 Aspire Leaders Program",
    issuer: "Aspire Institute",
    year: "Apr 2026",
    status: "Completed",
    domain: "Design & Product",
    imageUrl: "/assets/aistudio/Aspire-Certificate_dd977838.pdf",
    publishState: "published",
    description:
      "Completed April 2026 — 40-hour global leadership development fellowship built around civic impact and executive communication.",
  },
  {
    id: "futa-spgs-2026",
    title: "SPGS 2026 Freshers' Training Programme",
    issuer: "FUTA School of Postgraduate Studies",
    year: "Jan 2026",
    status: "Completed",
    domain: "Systems & Security",
    imageUrl: "/assets/aistudio/2026_SPGS_Training_Certificate__merged__378_50bef0a1.pdf",
    publishState: "published",
    description:
      "Ref FUTA/SPGS/26/378 (Jan 29–30, 2026) — Entrepreneurship and Self-Reliance: Pathways to National Growth.",
  },
  {
    id: "coursera-google-python",
    title: "Crash Course on Python",
    issuer: "Google · Coursera",
    year: "Apr 2023",
    status: "Completed",
    domain: "Software & Web",
    imageUrl: "/assets/aistudio/Coursera_Python_Certificate_1_61b3c505.pdf",
    credentialUrl: "https://coursera.org/verify/BVZRGGKHUUBS",
    publishState: "published",
    description:
      "Issued April 15, 2023 — Python scripting fundamentals, data structures, functions, and automation logic.",
  },
  {
    id: "coursera-google-digital-marketing",
    title: "Foundations of Digital Marketing and E-commerce",
    issuer: "Google · Coursera",
    year: "Apr 2023",
    status: "Completed",
    domain: "Design & Product",
    imageUrl: "/assets/aistudio/Coursera_Digital_Marketing_Certificate_297cc877.pdf",
    credentialUrl: "https://coursera.org/verify/USTS7J7U9Q8L",
    publishState: "published",
    description:
      "Issued April 10, 2023 — Customer acquisition funnels, digital commerce strategy, and conversion analytics.",
  },
  {
    id: "cisco-python-essentials",
    title: "Python Essentials 1",
    issuer: "Cisco Networking Academy & Python Institute",
    year: "Jan 2023",
    status: "Completed",
    domain: "Software & Web",
    imageUrl:
      "/assets/aistudio/Python_Essentials_1_certificate_docziet-gmail-com_be66ac41-8606-44bb-85b6-a16c59b0b368_2d25cc13.pdf",
    publishState: "published",
    description:
      "Issued Jan 31, 2023 (ID be66ac41-8606-44bb-85b6-a16c59b0b368) — Core Python syntax, control flow, and algorithmic foundations.",
  },
  {
    id: "cisco-intro-iot",
    title: "Introduction to IoT and Digital Transformation",
    issuer: "Cisco Networking Academy",
    year: "Jan 2023",
    status: "Completed",
    domain: "Systems & Security",
    imageUrl:
      "/assets/aistudio/Introduction_to_IoT_certificate_docziet-gmail-com_7028f8da-c0b8-4fa5-bf72-be0191db4de4_e63e0df6.pdf",
    publishState: "published",
    description:
      "Issued Jan 31, 2023 (ID 7028f8da-c0b8-4fa5-bf72-be0191db4de4) — Sensor networks, connectivity, and digital transformation systems.",
  },
  {
    id: "mtn-wootlab-web",
    title: "Web Design",
    issuer: "MTN · Microsoft · Wootlab Foundation",
    year: "Sep 2023",
    status: "Completed",
    domain: "Software & Web",
    imageUrl: "/assets/aistudio/Certificate_WEBMTN_b83319d8.pdf",
    publishState: "published",
    description:
      "Issued Sept 13, 2023 (Score 76.5%) — Practical responsive web layout, page structure, and frontend craft.",
  },
  {
    id: "mtn-ict-business",
    title: "MTN Foundation ICT and Business Skills Training 2023",
    issuer: "MTN Foundation (MTNF)",
    year: "2023",
    status: "Completed",
    domain: "Design & Product",
    imageUrl: "/assets/aistudio/MTN_Business_Skills_and_ICT_Certification_ea252828.pdf",
    publishState: "published",
    description:
      "Digital business operations, entrepreneurship fundamentals, and SME technology adoption.",
  },
  {
    id: "udemy-photoshop",
    title: "Essential Photoshop Course for Beginner To Advanced",
    issuer: "Udemy",
    year: "Jul 2024",
    status: "Completed",
    domain: "Design & Product",
    imageUrl: "/assets/aistudio/Photoshop_3hrs_3b5ce7ad.pdf",
    credentialUrl: "https://ude.my/UC-35de9a29-8f72-4484-83ca-fa4baa125063",
    publishState: "published",
    description:
      "Issued July 25, 2024 — Visual compositing, typography, brand graphics editing, and digital marketing assets.",
  },
  {
    id: "google-ux-cert",
    title: "Google UX Design Professional Certificate",
    issuer: "Google / Coursera",
    year: "Ongoing",
    status: "In Progress",
    domain: "Design & Product",
    publishState: "published",
    description: "Multi-course UX specialization covering research, wireframing, and high-fidelity prototypes.",
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: "ach-mtn-scholar",
    title: "MTN Foundation ICT Scholar",
    period: "2020 – 2024",
    detail: "Competitive national merit scholarship awarded for top academic standing in Computer Science.",
  },
  {
    id: "ach-fgsb-award",
    title: "Federal Government Scholarship Award",
    period: "2022 – 2023",
    detail: "Federal Scholarship Board (FSB) award recognizing outstanding undergraduate academic performance.",
  },
  {
    id: "ach-deans-list",
    title: "4× Dean's List Recognition",
    period: "FUTA Undergraduate",
    detail: "Sustained academic distinction across four semesters toward a 4.32/5.00 CGPA.",
  },
  {
    id: "ach-tech-expo",
    title: "Nigeria Tech Expo — Top 10 Team (FUTA)",
    period: "2023",
    detail: "Recognized among the top 10 participating student technology teams at FUTA in 2023.",
  },
  {
    id: "ach-unity-bank",
    title: "Unity Bank Corpreneurship Challenge Participant",
    period: "NYSC 2024",
    detail: "Selected participant pitching structured digital-commerce entrepreneurship.",
  },
  {
    id: "ach-world-bank",
    title: "World Bank-Supported Digital Training Contributor",
    period: "2024 – 2025",
    detail: "Served as Learner Support & Engagement Officer with a Brainbench team supporting 700+ users, and directly trained 7 learners in UI/UX.",
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "test-olosunde-vincent",
    name: "Olosunde Vincent",
    role: "Design Collaborator & Partner",
    organization: "Creative Partner",
    avatar: "/avatars/timi.jpg",
    quote:
      "David's structured content and clarity made my design workflow noticeably smoother, boosting both productivity and consistency across deliverables.",
    context: "Verified testimonial carried from previous portfolio",
  },
  {
    id: "test-micheal",
    name: "Micheal",
    role: "Digital Literacy Trainee",
    organization: "Training Cohort",
    avatar: "/avatars/micheal.jpg",
    quote:
      "David's patient, hands-on teaching style broke down digital tools in a way that left me genuinely confident applying them on my own.",
    context: "Verified learner feedback carried from previous portfolio",
  },
  {
    id: "test-marvellous",
    name: "Marvellous A.",
    role: "Campus Stakeholder",
    organization: "Institutional User",
    avatar: "/avatars/marvellous.jpeg",
    quote:
      "Datamesolution gave students reliable access to affordable data and utility services when standard channels were costly and fragmented.",
    context: "Qualitative stakeholder feedback carried from previous portfolio",
  },
];

export const DISCREPANCIES_AUDIT: DiscrepancyItem[] = [
  {
    id: "audit-dwellingly",
    topic: "Dwellingly (formerly KoraNest) Product Identity & Live Domain",
    tier: "User-Confirmed",
    sourcesFound: "User-confirmed rename to Dwellingly (https://dwellingly.ai.studio) + 4 live UI screenshots.",
    currentDisplay: "Published as Live (Active Development) with multi-role rental & ledger features.",
    actionNeeded: "Upload updated Dwellingly-branded header screenshots once rebrand screens are captured.",
  },
  {
    id: "audit-live-screens",
    topic: "Verified Product & UX Galleries (29 Attached Screenshots)",
    tier: "Independently Verified",
    sourcesFound: "Real UI & Figma/FigJam captures mapped across all 9 published case studies (Jambyte, Datamesolution .com & .ng, Finance, BizMIO, Dwellingly, MentorGrid, DreamFund, PiggyVest, and Kuda).",
    currentDisplay: "Every published case study displays verified screenshots with zoomable lightbox inspection; Self-Healing Project remains published as ongoing M.Tech thesis research.",
    actionNeeded: "Attach public GitHub repositories and interactive Figma URLs as projects reach release.",
  },
  {
    id: "audit-datame-metrics",
    topic: "Datamesolution Technologies Growth & Tech Expo 2023",
    tier: "User-Confirmed",
    sourcesFound: "User-confirmed: 13,840 tracked users (Dec 2026; 5,000 in 2023 → 10,000 in 2025) and 1,000+ Play Store downloads, plus .com and .ng UI screenshots.",
    currentDisplay: "Displayed separately on homepage stats, experience, and CV alongside live v1/v2 UI captures.",
    actionNeeded: "Confirm which specific multi-provider fallback routes are live in production vs. staged.",
  },
  {
    id: "audit-mas-research",
    topic: "M.Tech MAS Framework Abstract Metrics & 4 Academic Research Papers",
    tier: "Extracted from Research Document",
    sourcesFound: "4 verified academic records added (Lassa Fever Dec 2023, MAS June 2026, DB Optimization Mar 2026, IoT Air Pollution Feb 2026).",
    currentDisplay: "MAS figures (23.4% water, 19.7% fertilizer, 14.2% yield) explicitly attributed to supplied abstract; term papers marked as proposed/secondary.",
    actionNeeded: "Verify MAS experimental figures against full thesis PDF and paste Google Drive links for all 4 papers.",
  },
  {
    id: "audit-certificates",
    topic: "Certifications Visual & PDF Proof (16 Verified Files + Cyberaid Pending)",
    tier: "Independently Verified",
    sourcesFound: "16 verified PNG & PDF certificates attached (DataCamp AI Fundamentals, CPN NSQ Level 3 Frontend Web Dev, ALX, Axia, Udacity AWS GenAI, Google/Coursera, Cisco, MTN, Aspire, Udemy, FUTA SPGS).",
    currentDisplay: "Rendered with image zoom & embedded PDF preview modals.",
    actionNeeded: "Upload Cyberaid Labs (Intro to AI & LLM) scan and Google UX Certificate upon completion.",
  },
  {
    id: "audit-drive-links",
    topic: "Google Drive Research Links, GitHub Repos & Draft Population Study",
    tier: "Awaiting Evidence",
    sourcesFound: "Google Drive fields blank for the 4 published research items; public GitHub links pending; Population study kept Draft/Private.",
    currentDisplay: "No fabricated URLs; buttons activate automatically once verified links are added.",
    actionNeeded: "Paste verified Google Drive PDF URLs in Research and public GitHub repository URLs in Projects.",
  },
];

export const RECOMMENDED_ROADMAP: RecommendedProject[] = [
  {
    id: "road-links",
    title: "1. Attach Google Drive Research Links & Public GitHub Repos",
    priority: "Immediate Priority",
    whyItMatters:
      "All 9 portfolio case studies now carry verified screenshots. Adding public GitHub repositories and Google Drive paper links makes every build and academic study directly inspectable.",
    skillsDemonstrated: ["Technical Writing", "Research Rigor", "Clean Code"],
    careerTarget: "AI Engineering",
  },
  {
    id: "road-self-healing",
    title: "2. Complete & Document the Self-Healing Master's Thesis",
    priority: "Immediate Priority",
    whyItMatters:
      "Turning your ongoing Self-Healing Master's thesis into an architecture breakdown with evaluation metrics bridges real Datamesolution reliability lessons with postgraduate AI engineering.",
    skillsDemonstrated: ["Predictive Fault Detection", "System Resilience", "M.Tech Research"],
    careerTarget: "AI Engineering",
  },
  {
    id: "road-rag",
    title: "3. Python + FastAPI Document / Syllabus RAG Service",
    priority: "Next Milestone",
    whyItMatters:
      "Directly strengthens AI Engineering readiness by pairing Jambyte and MentorGrid curriculum workflows with real Python retrieval pipelines.",
    skillsDemonstrated: ["Python & FastAPI", "RAG Grounding", "Evaluation"],
    careerTarget: "AI Engineering",
  },
  {
    id: "road-anomaly",
    title: "4. Predictive Anomaly Detection Prototype (Infrastructure Telemetry)",
    priority: "Capstone",
    whyItMatters:
      "Directly validates the postgraduate research vision outlined in your Statement of Purpose.",
    skillsDemonstrated: ["Statistical Modeling", "Time-Series Anomaly Detection", "Data Viz"],
    careerTarget: "AI Engineering",
  },
];

export const LEADERSHIP_IMPACT_ITEMS: LeadershipImpactItem[] = [
  {
    id: "lead-kinplus-3mtt",
    title: "Frontend & 3MTT Software Development Cohort Training",
    category: "Tech Education & Training",
    organization: "Kinplus Technologies (NJFP · 3MTT)",
    period: "April 2026 – Present",
    location: "Ado-Ekiti, Nigeria · On-Site",
    roleType: "Instructor",
    shortDescription:
      "Training aspiring developers and interns while managing 170+ 3MTT software development students.",
    contribution:
      "Trained 50+ aspiring developers and interns in HTML5, CSS3, JavaScript, responsive web design, and UI/UX workflows, while managing and coordinating 170+ 3MTT students through cohort milestones and code reviews.",
    impactNote: "50+ developers trained · 170+ 3MTT students managed",
    media: [],
    featured: true,
    publishState: "published",
    order: 0,
  },
  {
    id: "lead-brainbench-worldbank",
    title: "World Bank-Supported Learner Support & UI/UX Training",
    category: "Mentorship & Facilitation",
    organization: "Brainbench Academy / Brainbench Technology (NYSC)",
    period: "Aug 2024 – Dec 2025",
    location: "Ado-Ekiti, Nigeria · On-Site",
    roleType: "Facilitator",
    shortDescription:
      "Learner Support & Engagement Officer on a team supporting 700+ program users, directly training 7 UI/UX learners and maintaining CBT infrastructure.",
    contribution:
      "Served as Learner Support & Engagement Officer alongside the Brainbench team supporting 700+ users under a World Bank-supported initiative, directly trained 7 learners in UI/UX design, and troubleshot CBT exam networks.",
    impactNote: "700+ users supported (team) · 7 UI/UX learners directly trained",
    media: [],
    featured: true,
    publishState: "published",
    order: 1,
  },
  {
    id: "lead-wccrm-stewardship",
    title: "WCCRM Academic & Executive Student Stewardship",
    category: "Leadership & Coordination",
    organization: "WCCRM Ekiti & WCCRM FUTA",
    period: "2019 – Present",
    location: "Akure & Ado-Ekiti, Nigeria",
    roleType: "Coordinator",
    shortDescription:
      "Sustained academic coordination and administrative stewardship across campus and state-level communities.",
    contribution:
      "Serving as Academic Coordinator at WCCRM Ekiti (Present), building on prior executive stewardship at WCCRM FUTA as Treasurer (2023–2024) and Secretary (2019–2022).",
    impactNote: "5+ years across Academic Coordinator, Treasurer & Secretary roles",
    media: [],
    featured: true,
    publishState: "published",
    order: 2,
  },
  {
    id: "lead-rightmind-rebrand",
    title: "RightMInd Africa Youth Outreach & Visual Rebrand",
    category: "Community Service",
    organization: "RightMInd Africa",
    period: "June 2025 – Dec 2025",
    location: "Remote · Volunteer",
    roleType: "Team Lead",
    shortDescription:
      "Led visual rebranding, typography templates, and seminar outreach communications as Lead Graphics Designer.",
    contribution:
      "Directed logo refresh, visual hierarchy, and seminar outreach materials that contributed to 200% growth in community engagement and awareness (per CV records).",
    impactNote: "200% reported community engagement growth",
    media: [],
    featured: false,
    publishState: "published",
    order: 3,
  },
  {
    id: "lead-christ-school-ict",
    title: "Secondary School ICT Literacy Volunteering",
    category: "Tech Education & Training",
    organization: "Christ School, Ado-Ekiti",
    period: "Oct 2024 – Dec 2024",
    location: "Ado-Ekiti, Nigeria · Volunteer",
    roleType: "Instructor",
    shortDescription:
      "Volunteer classroom instruction introducing secondary school students to foundational ICT and practical problem-solving.",
    contribution:
      "Introduced secondary school students to digital productivity tools, safe computing habits, and structured digital exercises during NYSC community outreach.",
    impactNote: "Direct grassroots secondary school ICT instruction",
    media: [],
    featured: false,
    publishState: "published",
    order: 4,
  },
  {
    id: "lead-nysc-media-ict",
    title: "NYSC OBS Media Studio & Church ICT Broadcast Operations",
    category: "Community Service",
    organization: "NYSC OBS Studio Ekiti & Church Media Team",
    period: "2018 – Present",
    location: "Akure & Ado-Ekiti, Nigeria",
    roleType: "Volunteer",
    shortDescription:
      "Live broadcast technical engineering, studio IT troubleshooting, and junior volunteer training.",
    contribution:
      "Supported NYSC OBS Media Studio live streams and IT infrastructure (Ekiti, 2024), alongside continuous Church ICT & Media Team live broadcasting, web updates, and junior volunteer mentorship (2018–Present).",
    impactNote: "7+ years in community broadcast & volunteer training",
    media: [],
    featured: false,
    publishState: "published",
    order: 5,
  },
  {
    id: "lead-tech-expo-corpreneurship",
    title: "Nigeria Tech Expo (FUTA Top 10) & Unity Bank Corpreneurship",
    category: "Speaking & Tech Programs",
    organization: "Nigeria Tech Expo · Unity Bank NYSC Program",
    period: "2023 – 2024",
    location: "Akure & Ado-Ekiti, Nigeria",
    roleType: "Participant",
    shortDescription:
      "Competitive technology showcase and NYSC entrepreneurship pitching across product innovation tracks.",
    contribution:
      "Represented a Top 10 participating student technology team at FUTA during Nigeria Tech Expo (2023) and pitched digital-commerce workflows at the Unity Bank Corpreneurship Challenge (NYSC 2024).",
    impactNote: "Top 10 FUTA Tech Team (2023) · NYSC Entrepreneurship Pitch (2024)",
    media: [],
    featured: false,
    publishState: "published",
    order: 6,
  },
];

