
import { messageResponseSchema } from "../utils/api-schemas.js";
import { sendValidatedResponse } from "../utils/api-validation.js";
import { authTokenPayloadSchema } from "../modules/auth/auth.schema.js";

export async function registerAuth(app) {
  app.decorate('authenticate', async function (request, reply) {
    try {
      await request.jwtVerify();
    } catch {
      return sendAuthenticationError(reply);
    }

    if (!authTokenPayloadSchema.safeParse(request.user).success) {
      return sendAuthenticationError(reply);
    }
  });
}

function sendAuthenticationError(reply) {
  return sendValidatedResponse(
    reply,
    messageResponseSchema,
    { message: 'Authentication required.' },
    401,
  );
}
