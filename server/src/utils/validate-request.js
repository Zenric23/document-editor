export function validateRequest(schema, value, reply, message) {
  const result = schema.safeParse(value);

  if (!result.success) {
    reply.code(400).send({
      message,
      errors: result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
    return undefined;
  }

  return result.data;
}
