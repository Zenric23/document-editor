import {
  shareDocument,
  listDocumentShares,
  updateDocumentShare,
  removeDocumentShare,
} from "./sharing.service.js";
import {
  documentShareIdParamsSchema,
  documentShareParamsSchema,
  createDocumentShareBodySchema,
  updateDocumentShareBodySchema,
} from "./sharing.schema.js";
import {
  messageResponseSchema,
  shareResponseSchema,
  sharesResponseSchema,
} from "../../utils/api-schemas.js";
import {
  sendValidatedResponse,
  validateRequest,
} from "../../utils/api-validation.js";

export async function sharingRoutes(app) {
  app.post(
    "/:documentId/shares",
    {
      preHandler: [app.authenticate],
    },
    async (request, reply) => {
      const params = validateRequest(
        documentShareParamsSchema,
        request.params,
        reply,
        "Invalid document ID.",
      );
      if (!params) return;

      const body = validateRequest(
        createDocumentShareBodySchema,
        request.body,
        reply,
        "Invalid document share.",
      );
      if (!body) return;

      const result = await shareDocument({
        documentId: params.documentId,
        ownerId: request.user.sub,
        email: body.email,
        role: body.role,
      });

      if (result.status === "not_found") {
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          { message: "Document not found." },
          404,
        );
      }

      if (result.status === "user_not_found") {
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          { message: "No user found with that email." },
          404,
        );
      }

      if (result.status === "invalid_role") {
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          { message: "Role must be viewer or editor." },
          400,
        );
      }

      if (result.status === "cannot_share_with_owner") {
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          { message: "You cannot share a document with its owner." },
          400,
        );
      }

      return sendValidatedResponse(reply, shareResponseSchema, {
        share: result.share,
      });
    },
  );

  app.get(
    "/:documentId/shares",
    {
      preHandler: [app.authenticate],
    },
    async (request, reply) => {
      const params = validateRequest(
        documentShareParamsSchema,
        request.params,
        reply,
        "Invalid document ID.",
      );
      if (!params) return;

      const result = await listDocumentShares({
        documentId: params.documentId,
        ownerId: request.user.sub,
      });

      if (result.status === "not_found") {
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          { message: "Document not found." },
          404,
        );
      }

      return sendValidatedResponse(reply, sharesResponseSchema, {
        shares: result.shares,
      });
    },
  );

  app.patch(
    "/:documentId/shares/:shareId",
    {
      preHandler: [app.authenticate],
    },
    async (request, reply) => {
      const params = validateRequest(
        documentShareIdParamsSchema,
        request.params,
        reply,
        "Invalid document or share ID.",
      );
      if (!params) return;

      const body = validateRequest(
        updateDocumentShareBodySchema,
        request.body,
        reply,
        "Invalid document share.",
      );
      if (!body) return;

      const result = await updateDocumentShare({
        documentId: params.documentId,
        shareId: params.shareId,
        ownerId: request.user.sub,
        role: body.role,
      });

      if (result.status === "not_found") {
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          { message: "Document or collaborator not found." },
          404,
        );
      }

      if (result.status === "invalid_role") {
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          { message: "Role must be viewer or editor." },
          400,
        );
      }

      return sendValidatedResponse(reply, shareResponseSchema, {
        share: result.share,
      });
    },
  );

  app.delete(
    "/:documentId/shares/:shareId",
    {
      preHandler: [app.authenticate],
    },
    async (request, reply) => {
      const params = validateRequest(
        documentShareIdParamsSchema,
        request.params,
        reply,
        "Invalid document or share ID.",
      );
      if (!params) return;

      const result = await removeDocumentShare({
        documentId: params.documentId,
        shareId: params.shareId,
        ownerId: request.user.sub,
      });

      if (result.status === "not_found") {
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          { message: "Document or collaborator not found." },
          404,
        );
      }

      return sendValidatedResponse(reply, messageResponseSchema, {
        message: "Access removed successfully.",
      });
    },
  );
}
