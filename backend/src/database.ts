import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

type CountRow = { count: number };

export type ContactInput = {
  name: string;
  email: string;
  message: string;
  ipAddress?: string;
  userAgent?: string;
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const expandWindowsEnv = (value: string) =>
  value.replace(/%([^%]+)%/g, (_, key: string) => process.env[key] ?? "");

const databaseFile = expandWindowsEnv(
  process.env.DATABASE_FILE ?? "%LOCALAPPDATA%/EngineerCorePortfolio/portfolio.db"
);
const databasePath = path.resolve(rootDir, databaseFile);

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const database = new DatabaseSync(databasePath);

database.exec(`
  CREATE TABLE IF NOT EXISTS stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    label TEXT NOT NULL,
    value TEXT NOT NULL,
    icon TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    codename TEXT NOT NULL,
    description TEXT NOT NULL,
    image_url TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'STABLE',
    tags TEXT NOT NULL,
    featured INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    level INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'ACTIVE',
    icon TEXT NOT NULL DEFAULT 'terminal',
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'NEW',
    ip_address TEXT,
    user_agent TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

export const seedDatabase = () => {
  const statCount = database.prepare("SELECT COUNT(*) as count FROM stats").get() as CountRow;

  if (statCount.count > 0) {
    return;
  }

  const insertStat = database.prepare("INSERT INTO stats (label, value, icon, sort_order) VALUES (?, ?, ?, ?)");
  [
    ["Projects_Executed", "12+", "database", 1],
    ["Layout_Efficiency", "98%", "memory", 2],
    ["Core_Modules", "04", "terminal", 3],
    ["Frontend_Focus", "MAX", "verified", 4]
  ].forEach((stat) => insertStat.run(...stat));

  const insertProject = database.prepare(`
    INSERT INTO projects (slug, title, codename, description, image_url, status, tags, featured, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  [
    [
      "core-portfolio-v3",
      "CORE_PORTFOLIO_V3",
      "PORTFOLIO_FRONTEND_ENABLED",
      "A dark industrial portfolio shell with responsive navigation, project manifest, skills lab, and contact terminal.",
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1400&q=80",
      "STABLE",
      "HTML,CSS,JavaScript,Fastify,SQLite",
      1,
      1
    ],
    [
      "ui-chassis",
      "UI_CHASSIS",
      "COMPONENT_SYSTEM",
      "Component systems for headers, sidebars, hero panels, cards, terminals, and status readouts.",
      "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=900&q=80",
      "ACTIVE",
      "Responsive UI,Design System,Frontend",
      0,
      2
    ],
    [
      "neural-terminal",
      "NEURAL_TERMINAL",
      "COMM_INTERFACE",
      "Contact interface with focused input states, amber status signals, and command-style labels.",
      "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=900&q=80",
      "STABLE",
      "Forms,Validation,API",
      0,
      3
    ]
  ].forEach((project) => insertProject.run(...project));

  const insertSkill = database.prepare(`
    INSERT INTO skills (name, category, description, level, status, icon, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  [
    [
      "HTML / CSS",
      "ARCHITECTURE_VIRTUAL",
      "Semantic page structure, responsive layouts, visual systems, and polished interface details.",
      92,
      "ACTIVE",
      "html",
      1
    ],
    [
      "JavaScript",
      "ARCHITECTURE_VIRTUAL",
      "Navigation, state changes, filtering, form behaviors, and small interactions that make pages feel alive.",
      86,
      "ACTIVE",
      "javascript",
      2
    ],
    [
      "React / Next.js",
      "ARCHITECTURE_VIRTUAL",
      "Component-driven frontend builds with route structure, reusable UI, and production-ready project flow.",
      78,
      "STANDBY",
      "deployed_code",
      3
    ]
  ].forEach((skill) => insertSkill.run(...skill));
};

export const portfolioDb = {
  health() {
    database.prepare("SELECT 1").get();
    return { databasePath };
  },
  listStats() {
    return database.prepare("SELECT id, label, value, icon, sort_order FROM stats ORDER BY sort_order ASC").all();
  },
  listProjects() {
    return database
      .prepare("SELECT * FROM projects ORDER BY featured DESC, sort_order ASC")
      .all()
      .map((row) => {
        const project = row as Record<string, unknown>;
        return {
          id: Number(project.id),
          slug: String(project.slug),
          title: String(project.title),
          codename: String(project.codename),
          description: String(project.description),
          imageUrl: String(project.image_url),
          status: String(project.status),
          tags: String(project.tags).split(",").map((tag) => tag.trim()).filter(Boolean),
          featured: Boolean(project.featured),
          sortOrder: Number(project.sort_order)
        };
      });
  },
  listSkills() {
    return database.prepare("SELECT * FROM skills ORDER BY sort_order ASC").all();
  },
  createContact(input: ContactInput) {
    const result = database
      .prepare(
        `INSERT INTO contact_messages (name, email, message, ip_address, user_agent)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(input.name, input.email, input.message, input.ipAddress ?? null, input.userAgent ?? null);

    const row = database
      .prepare("SELECT id, status, created_at FROM contact_messages WHERE id = ?")
      .get(result.lastInsertRowid) as Record<string, unknown>;

    return {
      id: Number(row.id),
      status: String(row.status),
      createdAt: String(row.created_at)
    };
  },
  close() {
    database.close();
  }
};

seedDatabase();
