import {
  shareDocument,
  listDocumentShares,
  updateDocumentShare,
  removeDocumentShare,
} from "./sharing.service.js";
import {
  createDocumentShareBodySchema,
  documentShareIdParamsSchema,
  documentShareParamsSchema,
  updateDocumentShareBodySchema,
} from "./sharing.schema.js";
import { validateRequest } from "../../utils/validate-request.js";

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
        return reply.code(404).send({
          message: "Document not found.",
        });
      }

      if (result.status === "user_not_found") {
        return reply.code(404).send({
          message: "No user found with that email.",
        });
      }

      if (result.status === "invalid_role") {
        return reply.code(400).send({
          message: "Role must be viewer or editor.",
        });
      }

      if (result.status === "cannot_share_with_owner") {
        return reply.code(400).send({
          message: "You cannot share a document with its owner.",
        });
      }

      return reply.send({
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
        return reply.code(404).send({
          message: "Document not found.",
        });
      }

      return reply.send({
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
        return reply.code(404).send({
          message: "Document or collaborator not found.",
        });
      }

      if (result.status === "invalid_role") {
        return reply.code(400).send({
          message: "Role must be viewer or editor.",
        });
      }

      return reply.send({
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
        return reply.code(404).send({
          message: "Document or collaborator not found.",
        });
      }

      return reply.send({
        message: "Access removed successfully.",
      });
    },
  );
}
