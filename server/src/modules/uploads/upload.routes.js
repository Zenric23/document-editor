import { importDocument } from "./document-import.service.js";
import {
  messageResponseSchema,
  uploadResponseSchema,
} from "../../utils/api-schemas.js";
import {
  sendValidatedResponse,
  validateRequest,
} from "../../utils/api-validation.js";
import {
  uploadBufferSchema,
  uploadFileMetadataSchema,
  uploadTruncationSchema,
} from "./upload.schema.js";

export async function uploadRoutes(app) {
  app.post(
    "/import",
    {
      preHandler: [app.authenticate],
    },
    async (request, reply) => {
      let file;

      try {
        file = await request.file();
      } catch {
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          { message: "Invalid upload request." },
          400,
        );
      }

      if (!file) {
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          { message: "Please select a file." },
          400,
        );
      }

      const metadata = validateRequest(
        uploadFileMetadataSchema,
        { filename: file.filename },
        reply,
        "Invalid upload request.",
      );
      if (!metadata) return;

      let buffer;

      try {
        buffer = await file.toBuffer();
      } catch (error) {
        if (error.code === "FST_REQ_FILE_TOO_LARGE") {
          return sendValidatedResponse(
            reply,
            messageResponseSchema,
            { message: "File exceeds the 5 MB upload limit." },
            413,
          );
        }

        throw error;
      }

      const truncation = validateRequest(
        uploadTruncationSchema,
        { truncated: file.file.truncated },
        reply,
        "Invalid upload request.",
      );
      if (!truncation) return;

      if (truncation.truncated) {
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          { message: "File exceeds the 5 MB upload limit." },
          413,
        );
      }

      const upload = validateRequest(
        uploadBufferSchema,
        { filename: metadata.filename, buffer },
        reply,
        "Invalid upload request.",
      );
      if (!upload) return;

      const result = await importDocument({
        userId: request.user.sub,
        filename: upload.filename,
        buffer: upload.buffer,
      });

      if (result.status === "unsupported_file_type") {
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          { message: "Only TXT, MD, and DOCX files are supported." },
          415,
        );
      }

      if (result.status === "empty_file") {
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          { message: "The uploaded file is empty." },
          400,
        );
      }

      if (result.status === "invalid_file") {
        return sendValidatedResponse(
          reply,
          messageResponseSchema,
          {
            message:
              "Unable to read this file. Check that it is valid UTF-8 text or a valid DOCX file.",
          },
          400,
        );
      }

      return sendValidatedResponse(
        reply,
        uploadResponseSchema,
        {
          message: "Document imported successfully.",
          document: result.document,
        },
        201,
      );
    },
  );
}
