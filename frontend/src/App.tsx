import { FormEvent, useEffect, useMemo, useState } from "react";
import { api, Project, Skill, Stat } from "./api";

const fallbackStats: Stat[] = [
  { id: 1, label: "Projects_Executed", value: "12+", icon: "database" },
  { id: 2, label: "Layout_Efficiency", value: "98%", icon: "memory" },
  { id: 3, label: "Core_Modules", value: "04", icon: "terminal" },
  { id: 4, label: "Frontend_Focus", value: "MAX", icon: "verified" }
];

const fallbackProjects: Project[] = [
  {
    id: 1,
    slug: "core-portfolio-v3",
    title: "CORE_PORTFOLIO_V3",
    codename: "PORTFOLIO_FRONTEND_ENABLED",
    description:
      "A dark industrial portfolio shell with responsive navigation, project manifest, skills lab, and contact terminal.",
    imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=80",
    status: "STABLE",
    tags: ["React", "TypeScript", "Fastify", "SQLite"],
    featured: true
  },
  {
    id: 2,
    slug: "ui-chassis",
    title: "UI_CHASSIS",
    codename: "COMPONENT_SYSTEM",
    description: "Component systems for headers, sidebars, hero panels, cards, terminals, and status readouts.",
    imageUrl: "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=900&q=80",
    status: "ACTIVE",
    tags: ["Responsive UI", "Design System", "Frontend"],
    featured: false
  },
  {
    id: 3,
    slug: "neural-terminal",
    title: "NEURAL_TERMINAL",
    codename: "COMM_INTERFACE",
    description: "Contact interface with focused input states, amber status signals, and command-style labels.",
    imageUrl: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=80",
    status: "STABLE",
    tags: ["Forms", "Validation", "API"],
    featured: false
  }
];

const fallbackSkills: Skill[] = [
  {
    id: 1,
    name: "React / TypeScript",
    category: "ARCHITECTURE_VIRTUAL",
    description: "Component-driven interfaces with typed state, data loading, and production-ready structure.",
    level: 92,
    status: "ACTIVE",
    icon: "deployed_code"
  },
  {
    id: 2,
    name: "Tailwind CSS",
    category: "ARCHITECTURE_VIRTUAL",
    description: "Responsive visual systems, utility-first styling, custom tokens, and stable layouts.",
    level: 88,
    status: "ACTIVE",
    icon: "texture"
  },
  {
    id: 3,
    name: "Fastify API",
    category: "ARCHITECTURE_VIRTUAL",
    description: "Typed backend routes, input validation, rate limiting, and SQLite persistence.",
    level: 84,
    status: "ACTIVE",
    icon: "terminal"
  }
];

const navItems = [
  ["SYSTEM", "system", "analytics"],
  ["ASSETS", "assets", "precision_manufacturing"],
  ["LOGS", "logs", "sensors"],
  ["NETWORK", "network", "inventory_2"]
] as const;

export function App() {
  const [stats, setStats] = useState(fallbackStats);
  const [projects, setProjects] = useState(fallbackProjects);
  const [skills, setSkills] = useState(fallbackSkills);
  const [activeSection, setActiveSection] = useState("system");
  const [navOpen, setNavOpen] = useState(false);
  const [signal, setSignal] = useState("UPLINK_READY");

  const featuredProject = projects.find((project) => project.featured) ?? projects[0];
  const secondaryProjects = useMemo(() => projects.filter((project) => project.id !== featuredProject?.id), [projects, featuredProject]);

  useEffect(() => {
    Promise.allSettled([api.stats(), api.projects(), api.skills()]).then(([statsResult, projectsResult, skillsResult]) => {
      if (statsResult.status === "fulfilled") setStats(statsResult.value);
      if (projectsResult.status === "fulfilled") setProjects(projectsResult.value);
      if (skillsResult.status === "fulfilled") setSkills(skillsResult.value);
    });
  }, []);

  useEffect(() => {
    const sections = [...document.querySelectorAll("main section[id]")];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  async function submitContact(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    setSignal("TRANSMITTING_SIGNAL...");

    try {
      const result = await api.contact({
        name: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
        message: String(formData.get("message") ?? "")
      });
      form.reset();
      setSignal(`SIGNAL_RECEIVED // ID: ${String(result.id).padStart(4, "0")}`);
    } catch {
      setSignal("SIGNAL_REJECTED // CHECK_INPUT_OR_SERVER");
    }
  }

  return (
    <>
      <div className="grid-bg fixed inset-0 z-0 opacity-40" />
      <Header activeSection={activeSection} navOpen={navOpen} setNavOpen={setNavOpen} />
      <SideNav activeSection={activeSection} navOpen={navOpen} setNavOpen={setNavOpen} />

      <main className="relative z-10 min-h-screen bg-surface pt-16 md:ml-64">
        <Hero />
        <Stats stats={stats} />
        <Projects featuredProject={featuredProject} secondaryProjects={secondaryProjects} />
        <Skills skills={skills} />
        <Network signal={signal} submitContact={submitContact} />
      </main>

      <Footer />
      <button
        className="brushed-metal fixed bottom-8 right-8 z-50 flex h-16 w-16 items-center justify-center text-on-primary shadow-2xl transition hover:scale-110 active:scale-95"
        type="button"
        onClick={() => document.querySelector("#network")?.scrollIntoView({ behavior: "smooth" })}
        aria-label="Open contact terminal"
      >
        <span className="material-symbols-outlined text-3xl">mail</span>
      </button>
    </>
  );
}

function Header({
  activeSection,
  navOpen,
  setNavOpen
}: {
  activeSection: string;
  navOpen: boolean;
  setNavOpen: (value: boolean) => void;
}) {
  return (
    <header className="fixed top-0 z-50 flex h-16 w-full items-center justify-between border-b-4 border-[#0e0e0f] bg-surface px-4 md:px-8">
      <a href="#system" className="font-headline text-xl font-black uppercase tracking-tighter text-primary md:text-2xl">
        ENGINEER_CORE_v1.0
      </a>
      <nav className="hidden items-center gap-8 font-headline text-sm uppercase tracking-widest md:flex">
        {navItems.map(([label, id]) => (
          <a key={id} className={`top-link ${activeSection === id ? "active" : ""}`} href={`#${id}`}>
            {label}
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-3 text-primary">
        <div className="hidden items-center gap-2 border-b-2 border-outline-variant bg-surface-container-lowest px-3 py-1 lg:flex">
          <span className="material-symbols-outlined text-sm">search</span>
          <input className="w-32 border-none bg-transparent p-0 font-headline text-[10px] uppercase text-primary placeholder:text-outline focus:ring-0" placeholder="TERMINAL_SEARCH..." type="text" />
        </div>
        <button className="material-symbols-outlined p-2 hover:bg-surface-container-high" type="button">settings</button>
        <button className="material-symbols-outlined p-2 hover:bg-surface-container-high" type="button">power_settings_new</button>
        <button className="material-symbols-outlined p-2 hover:bg-surface-container-high md:hidden" type="button" onClick={() => setNavOpen(!navOpen)}>
          {navOpen ? "close" : "menu"}
        </button>
      </div>
    </header>
  );
}

function SideNav({
  activeSection,
  navOpen,
  setNavOpen
}: {
  activeSection: string;
  navOpen: boolean;
  setNavOpen: (value: boolean) => void;
}) {
  return (
    <aside className={`side-nav fixed left-0 top-16 z-40 h-[calc(100vh-64px)] w-64 flex-col border-r border-surface-container-high bg-surface-container-lowest shadow-[40px_0_40px_-10px_rgba(14,14,15,0.6)] ${navOpen ? "open" : ""}`}>
      <div className="border-b border-surface-container-high bg-surface p-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 overflow-hidden border border-primary bg-surface-container-highest">
            <img className="h-full w-full object-cover grayscale contrast-125 brightness-75" alt="Operator workstation" src="https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?auto=format&fit=crop&w=240&q=80" />
          </div>
          <div>
            <div className="font-headline text-sm font-bold uppercase text-primary">OPERATOR_01</div>
            <div className="flex items-center gap-1 font-headline text-[10px] text-primary">
              <span className="h-1.5 w-1.5 animate-pulse bg-primary" />
              STATUS: OPTIMAL
            </div>
          </div>
        </div>
      </div>
      <nav className="flex-1 py-4 font-headline text-xs uppercase">
        {navItems.map(([label, id, icon]) => (
          <a key={id} className={`side-link ${activeSection === id ? "active" : ""}`} href={`#${id}`} onClick={() => setNavOpen(false)}>
            <span className="material-symbols-outlined">{icon}</span>
            {label === "SYSTEM" ? "DIAGNOSTICS" : label === "ASSETS" ? "SCHEMATICS" : label === "LOGS" ? "TELEMETRY" : "ARCHIVE"}
          </a>
        ))}
      </nav>
      <div className="p-6">
        <a href="#network" className="block bg-gradient-to-br from-primary to-primary-container py-3 text-center font-headline text-xs font-bold uppercase text-on-primary hover:brightness-110">
          INITIATE_SEQUENCE
        </a>
      </div>
    </aside>
  );
}

function Hero() {
  return (
    <section id="system" className="relative flex min-h-[880px] items-center overflow-hidden border-b-8 border-surface-container-lowest px-6 md:px-12 lg:px-16">
      <div className="absolute inset-0 opacity-20">
        <img className="h-full w-full object-cover" alt="Engineering blueprint" src="https://images.unsplash.com/photo-1518709268805-4e9042af2176?auto=format&fit=crop&w=1800&q=80" />
        <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/70 to-transparent" />
      </div>
      <div className="relative z-10 grid w-full grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-center lg:col-span-5">
          <div className="mb-6 w-fit bg-primary px-3 py-1 font-headline text-[10px] font-bold uppercase text-on-primary">SYSTEM_ARCHITECT_LVL_4</div>
          <h1 className="mb-4 font-headline text-6xl font-black uppercase leading-none md:text-8xl">
            FORGED <br />
            <span className="stencil-text text-primary">IN CODE</span>
          </h1>
          <p className="mb-10 max-w-md border-l-2 border-primary pl-6 text-lg text-on-surface-variant">
            Bridging visual design and digital reality. I build high-fidelity web interfaces, interactive systems, and portfolio-grade frontend experiences.
          </p>
          <div className="flex flex-wrap gap-4">
            <a href="#assets" className="flex items-center gap-2 bg-primary px-8 py-4 font-headline text-sm font-black uppercase text-on-primary hover:bg-primary-container">
              VIEW_PROJECTS <span className="material-symbols-outlined">arrow_forward</span>
            </a>
            <a href="#logs" className="border border-outline px-8 py-4 font-headline text-sm font-bold uppercase text-on-surface hover:bg-surface-container-high">
              TECHNICAL_STACK
            </a>
          </div>
        </div>
        <div className="relative flex items-center justify-center py-20 lg:col-span-7 lg:py-0">
          <div className="group relative aspect-square w-full max-w-2xl">
            <div className="absolute inset-0 rotate-45 scale-75 border-2 border-primary/20 transition-transform duration-1000 group-hover:rotate-90" />
            <div className="absolute inset-0 -rotate-12 scale-90 border-2 border-outline/30" />
            <img className="relative z-10 h-full w-full object-cover grayscale contrast-125 drop-shadow-[0_0_50px_rgba(255,185,95,0.3)]" alt="Technical operator" src="https://images.unsplash.com/photo-1535223289827-42f1e9919769?auto=format&fit=crop&w=1100&q=80" />
            <div className="absolute bottom-10 right-0 border-r-4 border-primary bg-surface-container-lowest/80 p-4 backdrop-blur-md">
              <div className="mb-1 font-headline text-[10px] text-primary">MODULE_SPEC:</div>
              <div className="font-headline text-sm font-bold uppercase">REACT_FRONTEND_ENABLED</div>
              <div className="mt-2 flex gap-1">
                <div className="h-1 w-8 bg-primary" />
                <div className="h-1 w-4 bg-surface-container-highest" />
                <div className="h-1 w-12 bg-primary" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stats({ stats }: { stats: Stat[] }) {
  return (
    <section className="px-6 py-20 md:px-12 lg:px-16">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <article className="stat-card" key={stat.id}>
            <span className="material-symbols-outlined">{stat.icon}</span>
            <div>
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Projects({ featuredProject, secondaryProjects }: { featuredProject?: Project; secondaryProjects: Project[] }) {
  if (!featuredProject) return null;

  return (
    <section id="assets" className="bg-surface-container-lowest px-6 py-24 md:px-12 lg:px-16">
      <div className="mb-16 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="font-headline text-4xl font-black uppercase">PROJECT_MANIFEST</h2>
          <div className="mt-4 h-1 w-24 bg-primary" />
        </div>
        <div className="max-w-xs font-headline text-[10px] uppercase opacity-50 md:text-right">
          Accessing repository...
          <br />
          Filtering by: FRONTEND_SYSTEMS
        </div>
      </div>
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        <article className="group bg-surface transition hover:border-primary border-4 border-surface-container-high xl:col-span-8">
          <div className="relative aspect-[16/9] overflow-hidden">
            <img className="h-full w-full object-cover transition duration-500 group-hover:scale-105 group-hover:brightness-50" alt={featuredProject.title} src={featuredProject.imageUrl} />
            <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent opacity-90" />
          </div>
          <div className="space-y-4 p-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
              <h3 className="font-headline text-4xl font-black uppercase tracking-tighter">{featuredProject.title}</h3>
              <span className="w-fit border border-primary px-2 py-1 font-label text-xs text-primary">{featuredProject.status}</span>
            </div>
            <p className="max-w-xl text-on-surface-variant">{featuredProject.description}</p>
            <div className="flex flex-wrap gap-2 pt-2">
              {featuredProject.tags.map((tag) => (
                <span key={tag} className="font-headline text-[10px] uppercase text-primary">#{tag}</span>
              ))}
            </div>
          </div>
        </article>
        {secondaryProjects.slice(0, 2).map((project) => (
          <article key={project.id} className="bg-surface-container-high p-8 border-b-8 border-primary xl:col-span-4">
            <div className="mb-6 flex h-12 w-12 items-center justify-center border border-outline-variant bg-surface-container-lowest">
              <span className="material-symbols-outlined text-primary">precision_manufacturing</span>
            </div>
            <h3 className="mb-4 font-headline text-3xl font-black uppercase tracking-tighter">{project.title}</h3>
            <p className="mb-6 text-sm text-on-surface-variant">{project.description}</p>
            <img className="mt-8 h-48 w-full object-cover grayscale brightness-75 transition hover:grayscale-0" alt={project.title} src={project.imageUrl} />
          </article>
        ))}
      </div>
    </section>
  );
}

function Skills({ skills }: { skills: Skill[] }) {
  return (
    <section id="logs" className="space-y-20 p-6 md:p-12 lg:p-16">
      <div>
        <div className="mb-8 flex flex-col gap-4 border-b-2 border-surface-container-high pb-2 md:flex-row md:justify-between">
          <h2 className="font-headline text-3xl font-bold uppercase tracking-widest">ARCHITECTURE_VIRTUAL</h2>
          <span className="font-label text-xs text-primary">MODULE_ID: KV-884-X9</span>
        </div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
          {skills.map((skill) => (
            <article className={`skill-monitor ${skill.status !== "ACTIVE" ? "standby" : ""}`} key={skill.id}>
              <div className="crt-scanline absolute inset-0 opacity-20" />
              <div className="monitor-head">
                <span className={skill.status === "ACTIVE" ? "status-active" : "status-standby"}>{skill.status}</span>
                <span className="material-symbols-outlined text-primary">{skill.icon}</span>
              </div>
              <h3>{skill.name}</h3>
              <p>{skill.description}</p>
              <div className="meter"><span style={{ width: `${skill.level}%` }} /></div>
              <div className="meter-label"><span>Optimization</span><span>{skill.level}%</span></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Network({ signal, submitContact }: { signal: string; submitContact: (event: FormEvent<HTMLFormElement>) => void }) {
  return (
    <section id="network" className="grid grid-cols-1 gap-8 bg-surface-container-lowest p-6 md:p-12 lg:p-16 xl:grid-cols-12">
      <div className="xl:col-span-6">
        <div className="brushed-metal border-l-4 border-primary p-1">
          <div className="bg-surface-container-low p-8">
            <div className="mb-8 flex items-start justify-between border-b border-outline-variant pb-4">
              <div>
                <h2 className="font-headline text-3xl font-black uppercase tracking-tighter">BIO_MANIFEST</h2>
                <p className="mt-1 font-headline text-xs tracking-[0.2em] text-primary">SERIAL: KV-884-X9 // CLASS: FRONTEND_ENGINEER</p>
              </div>
              <span className="bg-error px-2 py-0.5 text-[10px] font-bold text-on-error">CLASSIFIED</span>
            </div>
            <p className="leading-relaxed text-on-surface-variant first-letter:float-left first-letter:mr-3 first-letter:font-headline first-letter:text-4xl first-letter:text-primary">
              I am Kushal Verma, focused on building visually sharp websites and frontend interfaces from references, ideas, and real project needs.
            </p>
          </div>
        </div>
      </div>
      <div className="xl:col-span-6">
        <div className="glass-panel border-r border-t border-outline-variant p-8">
          <div className="mb-8 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">terminal</span>
            <h2 className="font-headline text-xl font-bold uppercase tracking-widest text-primary">COMM_TERMINAL</h2>
          </div>
          <form className="space-y-6" onSubmit={submitContact}>
            <label className="block"><span className="terminal-label">IDENTIFIER_NAME</span><input className="terminal-input" placeholder="ENTER GUEST ID..." type="text" name="name" required /></label>
            <label className="block"><span className="terminal-label">RETURN_CHANNEL_EMAIL</span><input className="terminal-input" placeholder="SECURE_ADDRESS@NODE.NET" type="email" name="email" required /></label>
            <label className="block"><span className="terminal-label">ENCRYPTED_MESSAGE</span><textarea className="terminal-input resize-none" placeholder="INPUT DATA STRING..." rows={4} name="message" required /></label>
            <button className="w-full bg-gradient-to-br from-primary to-primary-container py-4 font-headline text-sm font-black uppercase tracking-widest text-on-primary hover:brightness-110 active:scale-95" type="submit">TRANSMIT_SIGNAL</button>
            <p className="pt-2 font-headline text-[10px] uppercase tracking-widest text-primary" role="status">{signal}</p>
          </form>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative z-10 flex flex-col items-center justify-between gap-4 border-t-2 border-surface-container-high bg-surface-container-lowest px-6 py-4 uppercase md:ml-64 md:flex-row md:px-8">
      <div className="font-body text-[10px] tracking-tight text-outline">©{new Date().getFullYear()} KUSHAL_VERMA // SERIAL: 884-X9</div>
      <nav className="flex flex-wrap justify-center gap-6 md:gap-8">
        <a className="footer-link" href="#assets">ENCRYPTED_DATA</a>
        <a className="footer-link" href="#logs">SIGNAL_MAP</a>
        <a className="font-body text-[10px] tracking-tight text-primary" href="#system">TERMINATE</a>
      </nav>
      <div className="hidden items-center gap-2 md:flex">
        <span className="h-2 w-2 animate-pulse bg-primary" />
        <span className="font-body text-[10px] tracking-tight text-primary">CORE_ACTIVE</span>
      </div>
    </footer>
  );
}
