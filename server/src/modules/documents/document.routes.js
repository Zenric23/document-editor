import {
  listDocuments,
  createDocument,
  getDocumentAccess,
  updateDocument,
  deleteDocument,
} from "./document.service.js";
import {
  createDocumentSchema,
  documentParamsSchema,
  listDocumentsQuerySchema,
  updateDocumentSchema,
} from "./document.schema.js";
import { validateRequest } from "../../utils/validate-request.js";

export async function documentRoutes(app) {
  // List documents owned by the current user.
  // Use ?view=shared to list documents shared with them.
  app.get("/", { preHandler: app.authenticate }, async (request, reply) => {
    const query = validateRequest(
      listDocumentsQuerySchema,
      request.query,
      reply,
      "Invalid document list query.",
    );
    if (!query) return;

    const documents = await listDocuments(
      request.user.sub,
      query.view || "owned",
    );

    return { documents };
  });

  // Create a document.
  app.post("/", { preHandler: app.authenticate }, async (request, reply) => {
    const body = validateRequest(
      createDocumentSchema,
      request.body || {},
      reply,
      "Invalid document body.",
    );
    if (!body) return;

    const document = await createDocument(request.user.sub, body.title);

    return reply.code(201).send({ document });
  });

  // Get a document.
  app.get(
    "/:documentId",
    { preHandler: app.authenticate },
    async (request, reply) => {
      const params = validateRequest(
        documentParamsSchema,
        request.params,
        reply,
        "Invalid document ID.",
      );
      if (!params) return;

      const access = await getDocumentAccess(
        params.documentId,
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
      const params = validateRequest(
        documentParamsSchema,
        request.params,
        reply,
        "Invalid document ID.",
      );
      if (!params) return;

      const body = validateRequest(
        updateDocumentSchema,
        request.body || {},
        reply,
        "Invalid document update.",
      );
      if (!body) return;

      const result = await updateDocument(
        params.documentId,
        request.user.sub,
        body,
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
      const params = validateRequest(
        documentParamsSchema,
        request.params,
        reply,
        "Invalid document ID.",
      );
      if (!params) return;

      const result = await deleteDocument(
        params.documentId,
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
