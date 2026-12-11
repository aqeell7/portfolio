// All the words on the home page live here, so updating the site means editing this file only.

export const site = {
  name: "Mohammed Aqeel Ahmed",
  role: "Full-stack developer, Hyderabad",
  email: "m.aqeelahmed@outlook.com",
  github: "https://github.com/aqeell7",
  linkedin: "https://www.linkedin.com/in/aqeel-ahmed-b97a97246",
  resume: "/Aqeel_Ahmed_Resume.pdf",
  now: "Building a release-note agent to go deep on AI agents: tool use, ReAct loops and MCP.",

  experience: [
    { logo: "D", org: "Dhanutek Soft Solutions", role: "Associate MERN Stack Developer", when: "Apr 2026 – Present" },
    { logo: "grid", org: "Freelance", role: "Power Platform Developer", when: "Jun 2025 – Mar 2026" },
    { logo: "M", org: "MLR Institute of Technology", role: "B.Tech, Mechanical Engineering", when: "2020 – 2023" },
  ],

  clientWork: [
    {
      title: "Reservation & payments platform",
      sub: "Client platform · FastAPI, Postgres, Stripe",
      stat: "42 → 3",
      statLabel: "queries per call",
      points: [
        "Rebuilt a legacy Node backend as two async FastAPI services: 50 tables, 288 routes.",
        "No double bookings: per-resource row locks plus a unique slot constraint.",
        "Stripe across 5 payment paths with idempotent webhooks; 3,000+ tests.",
      ],
      stack: "FastAPI · PostgreSQL · Redis · Stripe · React · Azure AKS",
    },
    {
      title: "Multi-tenant workforce SaaS",
      sub: "B2B SaaS · Next.js, MySQL, BullMQ",
      stat: "72",
      statLabel: "tables per tenant",
      points: [
        "Each company gets its own database schema and subdomain.",
        "A background job creates the schema, runs migrations and seeds 117 permissions.",
      ],
      stack: "Next.js 15 · MySQL · Drizzle · Redis · BullMQ",
    },
    {
      title: "AI-assisted recruiting",
      sub: "Hiring tools · LLM agents, LiteLLM",
      stat: "20–60 s",
      statLabel: "per resume",
      points: [
        "Resumes become structured profiles with sources and confidence.",
        "Job descriptions become reviewed interview kits; the agent writes nothing without approval.",
      ],
      stack: "LLM agents · LiteLLM · structured outputs",
    },
    {
      title: "Multi-organization onboarding portal",
      sub: "Freelance · Power Pages, Dataverse",
      stat: "7",
      statLabel: "organization types",
      points: [
        "Role-gated onboarding with a separate form and access level for each organization type.",
        "Config-driven profile scoring (81 rules) that staff extend without code.",
      ],
      stack: "Power Pages · Dataverse · Power Automate",
    },
  ],

  projects: [
    {
      title: "Release-Note Agent",
      text: "Reads code changes and writes release notes. I built the agent loop from scratch, then ReAct, and measured both: ReAct cost 2.8× more.",
      tag: "In progress",
      href: "",
    },
    {
      title: "Doc Bot",
      text: 'A RAG chatbot with hybrid search (pgvector + full-text), clickable citations and an honest "I don\'t know". About $0.0006 per question.',
      tag: "GitHub ↗",
      href: "https://github.com/aqeell7/doc-bot",
    },
  ],
};
