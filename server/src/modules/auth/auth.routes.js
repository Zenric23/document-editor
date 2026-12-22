import { loginUser } from "./auth.service.js";

export async function authRoutes(app) {
  app.post("/demo-login", async (request, reply) => {
    const { email, password } = request.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return reply.code(400).send({
        message: "Email and password are required.",
      });
    }

    const result = await loginUser(app, email, password);

    if (!result) {
      return reply.code(401).send({
        message: "Invalid email or password.",
      });
    }

    reply.setCookie("token", result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "none",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return { user: result.user };
  });

  app.get("/me", { preHandler: app.authenticate }, async (request, reply) => {
    const { User } = await import("../users/user.model.js");

    const user = await User.findById(request.user.sub);

    if (!user) {
      return reply.code(401).send({
        message: "User no longer exists.",
      });
    }

    return {
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
      },
    };
  });

  app.post("/logout", async (request, reply) => {
    reply.clearCookie("token", { path: "/" });
    return { message: "Logged out successfully." };
  });
}
