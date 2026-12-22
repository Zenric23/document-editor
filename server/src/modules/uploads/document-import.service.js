import path from "node:path";
import { TextDecoder } from "node:util";

import mammoth from "mammoth";
import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

import { generateJSON } from "@tiptap/html";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";

import { Document } from "../documents/document.model.js";

const extensions = [StarterKit, Underline];

const allowedExtensions = new Set([".txt", ".md", ".docx"]);

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function sanitizeDocumentHtml(html) {
  return sanitizeHtml(html, {
    allowedTags: [
      "p",
      "br",
      "strong",
      "b",
      "em",
      "i",
      "u",
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "ul",
      "ol",
      "li",
      "blockquote",
      "code",
      "pre",
      "a",
      "hr",
    ],
    allowedAttributes: {
      a: ["href", "title"],
      ol: ["start"],
    },
    allowedSchemes: ["http", "https", "mailto"],
  });
}

function textToHtml(text) {
  return text
    .split(/\r?\n\r?\n/)
    .map((paragraph) => {
      const escaped = escapeHtml(paragraph).replace(/\r?\n/g, "<br>");

      return `<p>${escaped || "<br>"}</p>`;
    })
    .join("");
}

async function extractHtml(buffer, extension) {
  if ((extension === ".txt" || extension === ".md") && buffer.includes(0)) {
    throw new Error("Binary files are not supported.");
  }

  if (extension === ".txt") {
    const text = new TextDecoder("utf-8", {
      fatal: true,
    }).decode(buffer);

    return textToHtml(text);
  }

  if (extension === ".md") {
    const markdown = new TextDecoder("utf-8", {
      fatal: true,
    }).decode(buffer);

    return marked.parse(markdown);
  }

  if (extension === ".docx") {
    if (buffer.length < 4 || buffer[0] !== 0x50 || buffer[1] !== 0x4b) {
      throw new Error("Invalid DOCX file.");
    }
    const result = await mammoth.convertToHtml({
      buffer,
    });

    return result.value;
  }

  throw new Error("Unsupported file type.");
}

export async function importDocument({ userId, filename, buffer }) {
  const extension = path.extname(filename).toLowerCase();

  if (!allowedExtensions.has(extension)) {
    return {
      status: "unsupported_file_type",
    };
  }

  if (!buffer || buffer.length === 0) {
    return {
      status: "empty_file",
    };
  }

  let html;

  try {
    html = await extractHtml(buffer, extension);
  } catch {
    return {
      status: "invalid_file",
    };
  }

  const safeHtml = sanitizeDocumentHtml(html);

  const content = generateJSON(safeHtml || "<p></p>", extensions);

  const title =
    path
      .basename(filename, extension)
      .replace(/[\u0000-\u001f]/g, "")
      .trim()
      .slice(0, 200) || "Imported document";

  const document = await Document.create({
    title,
    content,
    ownerId: userId,
    revision: 1,
  });

  return {
    status: "success",
    document,
  };
}
