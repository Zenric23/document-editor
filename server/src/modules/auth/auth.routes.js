import { loginUser } from "./auth.service.js";
import { demoLoginBodySchema } from "./auth.schema.js";
import {
  sendValidatedResponse,
  validateRequest,
} from "../../utils/api-validation.js";
import {
  messageResponseSchema,
  userEnvelopeResponseSchema,
} from "../../utils/api-schemas.js";

export async function authRoutes(app) {
  app.post("/demo-login", async (request, reply) => {
    const body = validateRequest(
      demoLoginBodySchema,
      request.body,
      reply,
      "Email and password are required.",
    );
    if (!body) return;

    const result = await loginUser(app, body.email, body.password);

    if (!result) {
      return sendValidatedResponse(
        reply,
        messageResponseSchema,
        { message: "Invalid email or password." },
        401,
      );
    }

    reply.setCookie("token", result.token, {
      ...getAuthCookieOptions(),
      maxAge: 60 * 60 * 24 * 7,
    });

    return sendValidatedResponse(
      reply,
      userEnvelopeResponseSchema,
      { user: result.user },
    );
  });

  app.get("/me", { preHandler: app.authenticate }, async (request, reply) => {
    const { User } = await import("../users/user.model.js");

    const user = await User.findById(request.user.sub);

    if (!user) {
      return sendValidatedResponse(
        reply,
        messageResponseSchema,
        { message: "User no longer exists." },
        401,
      );
    }

    return sendValidatedResponse(reply, userEnvelopeResponseSchema, {
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      },
    });
  });

  app.post("/logout", async (request, reply) => {
    reply.clearCookie("token", getAuthCookieOptions());
    return sendValidatedResponse(reply, messageResponseSchema, {
      message: "Logged out successfully.",
    });
  });
}

function getAuthCookieOptions() {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
  };
}
