import { site } from "@/config/site";
import { companyLogo } from "@/lib/company-logo";
import { SeaCanvas } from "@/components/home/SeaCanvas";
import { ThemeToggle } from "@/components/home/ThemeToggle";

const Grid = ({ w = 2 }: { w?: number }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} aria-hidden="true">
    <rect x="4" y="4" width="7" height="7" rx="1.5" />
    <rect x="13" y="4" width="7" height="7" rx="1.5" />
    <rect x="4" y="13" width="7" height="7" rx="1.5" />
    <rect x="13" y="13" width="7" height="7" rx="1.5" />
  </svg>
);
const Mail = ({ w = 2 }: { w?: number }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m4 7 8 6 8-6" />
  </svg>
);
const Doc = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M7 3h7l5 5v13H7z" />
    <path d="M14 3v5h5M10 13h6M10 17h6" />
  </svg>
);

// Rounded square beside each company: the real logo if the file exists, otherwise a letter.
const CompanyLogo = ({ file, letter }: { file: string; letter: string }) => {
  const src = companyLogo(file);
  return (
    <div className={src ? "logo has-img" : "logo"} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src ? <img src={src} alt="" width={40} height={40} /> : letter}
    </div>
  );
};

// Logo, name, role and dates. Used by both Experience and Education.
const TimelineRows = ({ rows }: { rows: typeof site.experience }) => (
  <>
    {rows.map((e) => (
      <div className="row" key={e.org}>
        <CompanyLogo file={e.logoFile} letter={e.logo} />
        <div className="who">
          <b>{e.org}</b>
          <span>{e.role}</span>
        </div>
        <div className="when">{e.when}</div>
      </div>
    ))}
  </>
);

// drawn as SVG because Windows shows the flag emoji as the letters "IN"
function IndiaFlag() {
  return (
    <svg className="flag" viewBox="0 0 90 60" role="img" aria-label="India">
      <rect width="90" height="60" fill="#fff" />
      <rect width="90" height="20" fill="#ff9933" />
      <rect y="40" width="90" height="20" fill="#138808" />
      <g fill="none" stroke="#000080">
        <circle cx="45" cy="30" r="8" strokeWidth="1.6" />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M45 22v16" strokeWidth="0.7" transform={`rotate(${i * 15} 45 30)`} />
        ))}
      </g>
      <circle cx="45" cy="30" r="1.8" fill="#000080" />
    </svg>
  );
}

export default function Home() {
  const links = [
    { href: `mailto:${site.email}`, icon: <Mail w={1.6} />, title: "Email", sub: site.email },
    {
      href: site.github,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" />
        </svg>
      ),
      title: "GitHub",
      sub: "github.com/aqeell7",
    },
    { href: site.linkedin, icon: "in", title: "LinkedIn", sub: "in/aqeel-ahmed" },
    { href: site.resume, icon: <Doc />, title: "Resume", sub: "PDF, one page" },
  ];

  return (
    <>
      <SeaCanvas
        kind="sky"
        className="sky"
        label="Dotted sea illustration with a lighthouse and sailboats: a sunny day with clouds and seagulls in light mode, a moonlit night with stars and a lighthouse beam in dark mode"
      />

      <main className="col">
        <div className="top">
          <div>
            <h1>{site.name}</h1>
            <p>
              {site.role.slice(0, site.role.lastIndexOf(" "))}{" "}
              <span className="keep">
                {site.role.split(" ").pop()}
                <IndiaFlag />
              </span>
            </p>
          </div>
          <div className="icons">
            <a className="ib" href={site.resume} aria-label="Download resume">
              <Doc />
            </a>
            <ThemeToggle />
          </div>
        </div>

        <div className="intro">
          <p>
            I trained as a mechanical engineer and now build software the same way: carefully, from the foundation up.
            I’m a full-stack developer at{" "}
            <span className="keep">
              <span className="chip">
                <b>D</b>Dhanutek
              </span>
              ,
            </span>{" "}
            building web products end to end, from databases and payments to the screens people use.
          </p>
          <p>
            I also build{" "}
            <span className="chip">
              <Grid />
              Power Platform
            </span>{" "}
            portals and, lately,{" "}
            <span className="keep">
              <span className="chip">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
                </svg>
                LLM features
              </span>
              .
            </span>{" "}
            Say hello by{" "}
            <a className="chip" href={`mailto:${site.email}`}>
              <Mail />
              email
            </a>{" "}
            or find me on{" "}
            <a className="chip" href={site.github}>
              GitHub
            </a>{" "}
            and{" "}
            <span className="keep">
              <a className="chip" href={site.linkedin}>
                LinkedIn
              </a>
              .
            </span>
          </p>
        </div>

        <div className="now">
          <span className="badge">
            <i className="pulse" aria-hidden="true" />
            Now
          </span>
          <p>{site.now}</p>
        </div>

        <h2>Experience</h2>
        <TimelineRows rows={site.experience} />

        <h2>Client work</h2>
        {site.clientWork.map((c) => (
          <details key={c.title}>
            <summary>
              <b>
                {c.title}
                <small>{c.sub}</small>
              </b>
              <span className="n">
                {c.stat}
                <i>{c.statLabel}</i>
              </span>
            </summary>
            <ul>
              {c.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
            <p className="stack">{c.stack}</p>
          </details>
        ))}

        <h2>Projects</h2>
        {site.projects.map((p) => (
          <div className="proj" key={p.title}>
            <div>
              <b>{p.href ? <a href={p.href}>{p.title}</a> : p.title}</b>
              <p>{p.text}</p>
            </div>
            {p.href ? (
              <a className="tag" href={p.href}>
                {p.tag}
              </a>
            ) : (
              <span className="tag on">{p.tag}</span>
            )}
          </div>
        ))}

        <h2>Education</h2>
        <TimelineRows rows={site.education} />

        <h2>Links</h2>
        <div className="links">
          {links.map((l) => (
            <a className="lk" href={l.href} key={l.title}>
              <div className="logo" aria-hidden="true">
                {l.icon}
              </div>
              <div className="who">
                <b>{l.title}</b>
                <span>{l.sub}</span>
              </div>
              <span className="ar">↗</span>
            </a>
          ))}
        </div>

        <footer>
          <span>Built with Next.js. The sea is drawn live, dot by dot.</span>
          <span>© {new Date().getFullYear()}</span>
        </footer>
      </main>

      <SeaCanvas
        kind="deep"
        className="deep"
        label="Dotted underwater scene: kelp sways on a sandy seabed while small fish and jellyfish swim past and bubbles rise"
      />
    </>
  );
}
