import {
  listDocuments,
  createDocument,
  getDocumentAccess,
  updateDocument,
  deleteDocument,
} from "./document.service.js";

export async function documentRoutes(app) {
  // List documents owned by the current user.
  // Use ?view=shared to list documents shared with them.
  app.get("/", { preHandler: app.authenticate }, async (request) => {
    const view = request.query?.view === "shared" ? "shared" : "owned";

    const documents = await listDocuments(request.user.sub, view);

    return { documents };
  });

  // Create a document.
  app.post("/", { preHandler: app.authenticate }, async (request, reply) => {
    const title = request.body?.title;

    if (title !== undefined && typeof title !== "string") {
      return reply.code(400).send({
        message: "Title must be a string.",
      });
    }

    if (typeof title === "string" && title.length > 200) {
      return reply.code(400).send({
        message: "Title cannot exceed 200 characters.",
      });
    }

    const document = await createDocument(request.user.sub, title);

    return reply.code(201).send({ document });
  });

  // Get a document.
  app.get(
    "/:documentId",
    { preHandler: app.authenticate },
    async (request, reply) => {
      const access = await getDocumentAccess(
        request.params.documentId,
        request.user.sub,
      );

      if (!access) {
        return reply.code(404).send({
          message: "Document not found.",
        });
      }

      return {
        document: {
          ...access.document.toObject(),
          accessRole: access.role,
        },
      };
    },
  );

  // Update document title or content.
  app.patch(
    "/:documentId",
    { preHandler: app.authenticate },
    async (request, reply) => {
      console.log("wowew");

      const result = await updateDocument(
        request.params.documentId,
        request.user.sub,
        request.body || {},
      );

      if (result.status === "not_found") {
        return reply.code(404).send({
          message: "Document not found.",
        });
      }

      if (result.status === "forbidden") {
        return reply.code(403).send({
          message: "You do not have permission to update this document.",
        });
      }

      if (result.status === "conflict") {
        return reply.code(409).send({
          message: "This document has changed. Reload before saving again.",
        });
      }

      if (result.status === "invalid") {
        return reply.code(400).send({
          message: "Invalid document update.",
        });
      }

      return { document: result.document };
    },
  );

  // Delete a document. Owners only.
  app.delete(
    "/:documentId",
    { preHandler: app.authenticate },
    async (request, reply) => {
      const result = await deleteDocument(
        request.params.documentId,
        request.user.sub,
      );

      if (result.status === "not_found") {
        return reply.code(404).send({
          message: "Document not found.",
        });
      }

      if (result.status === "forbidden") {
        return reply.code(403).send({
          message: "Only the document owner can delete it.",
        });
      }

      return { message: "Document deleted successfully." };
    },
  );
}
