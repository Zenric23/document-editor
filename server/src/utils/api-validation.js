import { messageResponseSchema } from "./api-schemas.js";

export function validateRequest(schema, value, reply, message) {
  const result = schema.safeParse(value);

  if (!result.success) {
    sendValidatedResponse(
      reply,
      messageResponseSchema,
      { message },
      400,
    );
    return null;
  }

  return result.data;
}

export function sendValidatedResponse(reply, schema, value, statusCode) {
  const jsonValue = JSON.parse(JSON.stringify(value));
  const result = schema.safeParse(jsonValue);

  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`API response validation failed: ${issues}`);
  }

  if (statusCode !== undefined) {
    reply.code(statusCode);
  }

  return reply.send(result.data);
}
