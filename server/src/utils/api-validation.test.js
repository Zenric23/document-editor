import Fastify from "fastify";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import {
  sendValidatedResponse,
  validateRequest,
} from "./api-validation.js";
import {
  documentResponseSchema,
  documentShareResponseSchema,
} from "./api-schemas.js";

describe("API validation helpers", () => {
  it("sends a validated 400 response when request data is invalid", async () => {
    const app = Fastify();
    app.get("/", async (_request, reply) => {
      validateRequest(
        z.object({ name: z.string() }),
        { name: 12 },
        reply,
        "Invalid request.",
      );
    });

    await app.ready();
    const response = await app.inject("/");

    expect(response.statusCode).toBe(400);
    expect(response.json()).toEqual({ message: "Invalid request." });
    await app.close();
  });

  it("rejects invalid response data rather than sending it", () => {
    const reply = {
      code: () => reply,
      send: (value) => value,
    };

    expect(() =>
      sendValidatedResponse(
        reply,
        z.object({ message: z.string() }),
        { message: 123 },
      ),
    ).toThrow(/API response validation failed/);
  });

  it("accepts serialized document and share response shapes", () => {
    const id = "0123456789abcdef01234567";
    const timestamps = {
      createdAt: "2026-12-22T11:00:00.000Z",
      updatedAt: "2026-12-22T11:00:00.000Z",
    };

    expect(
      documentResponseSchema.safeParse({
        _id: id,
        title: "Test",
        content: { type: "doc", content: [] },
        ownerId: id,
        revision: 1,
        ...timestamps,
        accessRole: "owner",
        __v: 0,
      }).success,
    ).toBe(true);

    expect(
      documentShareResponseSchema.safeParse({
        _id: id,
        documentId: id,
        userId: { _id: id, name: "Reader", email: "reader@example.com" },
        role: "viewer",
        ...timestamps,
        __v: 0,
      }).success,
    ).toBe(true);
  });
});
