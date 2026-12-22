
export async function registerAuth(app) {
  app.decorate('authenticate', async function (request, reply) {
    try {
      await request.jwtVerify();
    } catch {
      return reply.code(401).send({
        message: 'Authentication required.',
      });
    }
  });
}
