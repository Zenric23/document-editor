import Fastify from "fastify";
import cors from "@fastify/cors";
import cookie from "@fastify/cookie";
import jwt from "@fastify/jwt";
import multipart from "@fastify/multipart";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";

import { env } from "./config/env.js";
import { registerAuth } from "./plugins/auth.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { documentRoutes } from "./modules/documents/document.routes.js";
import { sharingRoutes } from "./modules/sharing/sharing.routes.js";
import { uploadRoutes } from "./modules/uploads/upload.routes.js";
import { healthResponseSchema } from "./utils/api-schemas.js";
import { sendValidatedResponse } from "./utils/api-validation.js";

export async function buildApp() {
  const app = Fastify({ logger: true });

  await app.register(helmet);

  await app.register(cors, {
    origin: env.clientOrigin,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });

  await app.register(cookie);

  await app.register(jwt, {
    secret: env.jwtSecret,
    cookie: {
      cookieName: "token",
      signed: false,
    },
  });

  await app.register(multipart, {
    limits: {
      fileSize: env.maxUploadSize,
      files: 1,
    },
  });

  await app.register(rateLimit, {
    max: 100,
    timeWindow: "1 minute",
  });

  await registerAuth(app);

  app.get("/health", async (_request, reply) =>
    sendValidatedResponse(reply, healthResponseSchema, { status: "ok" }),
  );

  await app.register(authRoutes, { prefix: "/api/v1/auth" });
  await app.register(documentRoutes, { prefix: "/api/v1/documents" });
  await app.register(sharingRoutes, {
    prefix: "/api/v1/documents",
  });
  await app.register(uploadRoutes, {
    prefix: "/api/v1/documents",
  });

  return app;
}
