// All the words on the home page live here, so updating the site means editing this file only.

export const site = {
  name: "Mohammed Aqeel Ahmed",
  role: "Full-stack developer, Hyderabad",
  email: "m.aqeelahmed@outlook.com",
  github: "https://github.com/aqeell7",
  linkedin: "https://www.linkedin.com/in/aqeel-ahmed-b97a97246",
  resume: "/Aqeel_Ahmed_FullStack_Dev.pdf",
  now: "Improving my two AI projects: better evals, tracing, and agents that ask a person before they act.",

  // Company logos: put the image in public/logos/ named after logoFile (e.g. dhanutek.png).
  // Until the file exists, the letter in "logo" is shown.
  experience: [
    { logo: "D", logoFile: "dhanutek", org: "Dhanutek Soft Solutions", role: "Associate Full Stack Developer", when: "Apr 2026 – Present" },
    { logo: "S", logoFile: "skorpios", org: "Skorpios Global", role: "Junior Full Stack Developer", when: "Jan 2024 – Mar 2026" },
  ],

  education: [
    { logo: "M", logoFile: "mlrit", org: "MLR Institute of Technology", role: "B.Tech, Mechanical Engineering", when: "2020 – 2023" },
    { logo: "V", logoFile: "vnrvjiet", org: "VNRVJIET", role: "Diploma, Mechanical Engineering", when: "2017 – 2020" },
  ],

  clientWork: [
    {
      title: "Sports facility booking & payments",
      sub: "Client platform · FastAPI, Postgres, Stripe",
      stat: "42 → 3",
      statLabel: "queries per call",
      points: [
        "Ported booking and payment modules from Node/Prisma to FastAPI on a platform with 50 tables and 288 routes.",
        "Cut court availability checks from 42 queries to 3, and added row locking to prevent double bookings.",
        "Stripe Checkout, 3D Secure and refunds, with idempotent webhooks preventing duplicate bookings.",
        "Tested with pytest and Vitest; shipped via Docker, GitHub Actions and Helm to Azure AKS.",
      ],
      stack: "FastAPI · PostgreSQL · Redis · Stripe · React · Azure AKS",
    },
    {
      title: "Multi-tenant HR & staffing SaaS",
      sub: "B2B SaaS · Next.js, MySQL, BullMQ",
      stat: "1",
      statLabel: "schema per company",
      points: [
        "Each company gets its own database schema and subdomain.",
        "New-company setup (database, migrations, roles) is automated with BullMQ.",
        "Role-based access, timesheets, leave approvals and invoicing, with the UI standardized on Material UI v7.",
      ],
      stack: "Next.js · Node.js · MySQL · Drizzle · Redis · BullMQ · Material UI",
    },
    {
      title: "AI interview screening platform",
      sub: "Hiring tools · LLM agents, LiteLLM",
      stat: "20–60 s",
      statLabel: "per resume",
      points: [
        "Async resume parsing fills a candidate profile in 20–60 seconds, with confidence scores.",
        "Job descriptions become scored interview questions, with human approval steps.",
        "LiteLLM with per-user budgets to control AI spend.",
      ],
      stack: "TypeScript · Python · FastAPI · LiteLLM",
    },
    {
      title: "Multi-organization onboarding portal",
      sub: "Community network · Power Pages, Dataverse",
      stat: "7",
      statLabel: "organization types",
      points: [
        "Role-gated onboarding with a separate form and access level for each organization type.",
        "Config-driven profile scoring, so staff can add fields without code.",
        "Installable mobile app (PWA) from the same codebase, with automated event invitations, job and message boards, and support tickets.",
      ],
      stack: "Power Pages · Dataverse · Power Automate",
    },
  ],

  projects: [
    {
      title: "Release-Note Agent",
      text: "Reads real GitHub commits through its own MCP server and writes release notes. A LangGraph version waits for human approval. Of four agent patterns I compared, ReAct cost 2.8× a plain loop.",
      tag: "Dec 2026 · GitHub ↗",
      href: "https://github.com/aqeell7/release-note-agent",
    },
    {
      title: "Doc Bot",
      text: 'A RAG chatbot with hybrid search (pgvector + full-text), clickable citations and an honest “I don’t know”. Reranking raised its score from 85% to 90% on 20 test questions, with Langfuse tracing.',
      tag: "Nov 2026 · GitHub ↗",
      href: "https://github.com/aqeell7/doc-bot",
    },
  ],
};
