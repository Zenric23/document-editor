import Fastify from "fastify";
import cookie from "@fastify/cookie";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./auth.service.js", () => ({
  loginUser: vi.fn(async () => ({
    token: "test-token",
    user: {
      id: "0123456789abcdef01234567",
      name: "Test User",
      email: "test@example.com",
    },
  })),
}));

import { authRoutes } from "./auth.routes.js";

describe("login cookie options", () => {
  let app;
  let originalNodeEnv;

  beforeEach(async () => {
    originalNodeEnv = process.env.NODE_ENV;
    app = Fastify();
    await app.register(cookie);
    await app.register(authRoutes);
    await app.ready();
  });

  afterEach(async () => {
    await app.close();
    if (originalNodeEnv === undefined) {
      delete process.env.NODE_ENV;
    } else {
      process.env.NODE_ENV = originalNodeEnv;
    }
  });

  it("uses a browser-compatible non-secure cookie in development", async () => {
    process.env.NODE_ENV = "development";

    const response = await app.inject({
      method: "POST",
      url: "/demo-login",
      payload: { email: "test@example.com", password: "pass" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers["set-cookie"]).toContain("SameSite=Lax");
    expect(response.headers["set-cookie"]).not.toContain("Secure");
  });

  it("requires secure cookies for cross-site production auth", async () => {
    process.env.NODE_ENV = "production";

    const response = await app.inject({
      method: "POST",
      url: "/demo-login",
      payload: { email: "test@example.com", password: "pass" },
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers["set-cookie"]).toContain("SameSite=None");
    expect(response.headers["set-cookie"]).toContain("Secure");
  });

  it("clears production cookies using matching security attributes", async () => {
    process.env.NODE_ENV = "production";

    const response = await app.inject({
      method: "POST",
      url: "/logout",
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers["set-cookie"]).toContain("SameSite=None");
    expect(response.headers["set-cookie"]).toContain("Secure");
    expect(response.headers["set-cookie"]).toMatch(/Max-Age=0|Expires=/i);
  });
});
