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
import {
  documentResponseEnvelopeSchema,
  documentsResponseSchema,
  messageResponseSchema,
} from "../../utils/api-schemas.js";
import {
  sendValidatedResponse,
  validateRequest,
} from "../../utils/api-validation.js";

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

    const view = query.view === "shared" ? "shared" : "owned";

    const documents = await listDocuments(request.user.sub, view);

    return sendValidatedResponse(reply, documentsResponseSchema, {
      documents,
    });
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

    return sendValidatedResponse(
      reply,
      documentResponseEnvelopeSchema,
      { document },
      201,
    );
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
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          { message: "Document not found." },
          404,
        );
      }

      return sendValidatedResponse(reply, documentResponseEnvelopeSchema, {
        document: {
          ...access.document.toObject(),
          accessRole: access.role,
        },
      });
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
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          { message: "Document not found." },
          404,
        );
      }

      if (result.status === "forbidden") {
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          { message: "You do not have permission to update this document." },
          403,
        );
      }

      if (result.status === "conflict") {
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          { message: "This document has changed. Reload before saving again." },
          409,
        );
      }

      if (result.status === "invalid") {
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          { message: "Invalid document update." },
          400,
        );
      }

      return sendValidatedResponse(
        reply,
        documentResponseEnvelopeSchema,
        { document: result.document },
      );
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
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          { message: "Document not found." },
          404,
        );
      }

      if (result.status === "forbidden") {
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          { message: "Only the document owner can delete it." },
          403,
        );
      }

      return sendValidatedResponse(reply, messageResponseSchema, {
        message: "Document deleted successfully.",
      });
    },
  );
}
