import Fastify from "fastify";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { authRoutes } from "./auth/auth.routes.js";
import { documentRoutes } from "./documents/document.routes.js";
import { sharingRoutes } from "./sharing/sharing.routes.js";

describe("API route request validation", () => {
  let app;

  beforeEach(async () => {
    app = Fastify();
    app.decorate("authenticate", async (request) => {
      request.user = { sub: "0123456789abcdef01234567" };
    });

    await app.register(authRoutes, { prefix: "/auth" });
    await app.register(documentRoutes, { prefix: "/documents" });
    await app.register(sharingRoutes, { prefix: "/documents" });
    await app.ready();
  });

  afterEach(async () => {
    await app.close();
  });

  it("rejects invalid login, document, and sharing inputs before calling services", async () => {
    const validId = "0123456789abcdef01234567";
    const invalidRequests = [
      app.inject({
        method: "POST",
        url: "/auth/demo-login",
        payload: { email: "not-an-email", password: "pass" },
      }),
      app.inject({
        method: "GET",
        url: "/documents?view=invalid",
        headers: { authorization: "Bearer token" },
      }),
      app.inject({
        method: "POST",
        url: "/documents",
        payload: { title: 12 },
        headers: { authorization: "Bearer token" },
      }),
      app.inject({
        method: "GET",
        url: "/documents/not-an-id",
        headers: { authorization: "Bearer token" },
      }),
      app.inject({
        method: "PATCH",
        url: `/documents/${validId}`,
        payload: { revision: 1 },
        headers: { authorization: "Bearer token" },
      }),
      app.inject({
        method: "DELETE",
        url: "/documents/not-an-id",
        headers: { authorization: "Bearer token" },
      }),
      app.inject({
        method: "POST",
        url: `/documents/${validId}/shares`,
        payload: { email: "invalid-email", role: "admin" },
        headers: { authorization: "Bearer token" },
      }),
      app.inject({
        method: "GET",
        url: "/documents/not-an-id/shares",
        headers: { authorization: "Bearer token" },
      }),
      app.inject({
        method: "PATCH",
        url: `/documents/${validId}/shares/${validId}`,
        payload: { role: "admin" },
        headers: { authorization: "Bearer token" },
      }),
      app.inject({
        method: "DELETE",
        url: `/documents/${validId}/shares/not-an-id`,
        headers: { authorization: "Bearer token" },
      }),
    ];

    const responses = await Promise.all(invalidRequests);

    expect(responses.map((response) => response.statusCode)).toEqual(
      Array(invalidRequests.length).fill(400),
    );
    for (const response of responses) {
      expect(response.json()).toHaveProperty("errors");
    }
  });
});
