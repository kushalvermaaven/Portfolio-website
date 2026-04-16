import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import dotenv from "dotenv";
import Fastify from "fastify";
import { z } from "zod";
import { portfolioDb } from "./database.js";

dotenv.config();

const app = Fastify({
  logger: {
    level: process.env.NODE_ENV === "production" ? "info" : "debug"
  }
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  message: z.string().trim().min(10).max(2000)
});

await app.register(cors, {
  origin: process.env.FRONTEND_ORIGIN ?? true
});

await app.register(rateLimit, {
  max: 80,
  timeWindow: "1 minute"
});

app.get("/api/health", async () => {
  const health = portfolioDb.health();

  return {
    ok: true,
    service: "ENGINEER_CORE_v1.0",
    database: "connected",
    databasePath: health.databasePath,
    timestamp: new Date().toISOString()
  };
});

app.get("/api/stats", async () => {
  return portfolioDb.listStats();
});

app.get("/api/projects", async () => {
  return portfolioDb.listProjects();
});

app.get("/api/skills", async () => {
  return portfolioDb.listSkills();
});

app.post("/api/contact", {
  config: {
    rateLimit: {
      max: 5,
      timeWindow: "10 minutes"
    }
  }
}, async (request, reply) => {
  const parsed = contactSchema.safeParse(request.body);

  if (!parsed.success) {
    return reply.code(400).send({
      error: "INVALID_SIGNAL",
      details: parsed.error.flatten().fieldErrors
    });
  }

  const message = portfolioDb.createContact({
    ...parsed.data,
    ipAddress: request.ip,
    userAgent: request.headers["user-agent"]
  });

  return reply.code(201).send({
    ok: true,
    id: message.id,
    status: message.status,
    receivedAt: message.createdAt
  });
});

app.setNotFoundHandler(async (request, reply) => {
  if (request.raw.url?.startsWith("/api/")) {
    return reply.code(404).send({ error: "API_ROUTE_NOT_FOUND" });
  }

  return reply.code(404).send({ error: "ROUTE_NOT_FOUND" });
});

const port = Number(process.env.PORT ?? 3000);
const host = "0.0.0.0";

try {
  await app.listen({ port, host });
} catch (error) {
  app.log.error(error);
  portfolioDb.close();
  process.exit(1);
}

const shutdown = async () => {
  await app.close();
  portfolioDb.close();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
