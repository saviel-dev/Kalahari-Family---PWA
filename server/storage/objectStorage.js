import fs from "node:fs";
import path from "node:path";
import {
  generateId,
  sha256Hex,
  signDownloadPayload,
  verifyDownloadPayload,
} from "../auth/crypto.js";

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "text/plain",
  "text/csv",
  "application/octet-stream",
]);

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

function sanitizeFilename(filename = "file.bin") {
  const base = path.basename(String(filename)).replace(/[^a-zA-Z0-9._ -]/g, "_");
  return base.slice(0, 140) || "file.bin";
}

export class LocalObjectStorage {
  constructor({ baseDir, signingSecret }) {
    this.baseDir = path.resolve(baseDir);
    this.signingSecret = signingSecret;
    fs.mkdirSync(this.baseDir, { recursive: true });
  }

  validateUpload({ filename, mimeType, buffer }) {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
      throw Object.assign(new Error("El archivo está vacío."), { statusCode: 400 });
    }
    if (buffer.length > MAX_FILE_BYTES) {
      throw Object.assign(new Error("El archivo supera el límite de 10 MB."), {
        statusCode: 400,
      });
    }
    const normalizedMime = String(mimeType || "application/octet-stream").toLowerCase();
    if (!ALLOWED_MIME_TYPES.has(normalizedMime)) {
      throw Object.assign(new Error(`Tipo de archivo no permitido: ${normalizedMime}`), {
        statusCode: 400,
      });
    }
    return {
      safeFilename: sanitizeFilename(filename),
      mimeType: normalizedMime,
    };
  }

  putObject({ organizationId, filename, mimeType, buffer }) {
    const { safeFilename, mimeType: normalizedMime } = this.validateUpload({
      filename,
      mimeType,
      buffer,
    });
    const fileId = generateId("file");
    const checksum = sha256Hex(buffer);
    const orgFolder = path.join(this.baseDir, organizationId);
    fs.mkdirSync(orgFolder, { recursive: true });

    const storageKey = `${organizationId}/${fileId}-${safeFilename}`;
    const targetPath = path.resolve(this.baseDir, storageKey);
    if (!targetPath.startsWith(this.baseDir)) {
      throw Object.assign(new Error("Ruta de almacenamiento inválida."), { statusCode: 400 });
    }

    fs.writeFileSync(targetPath, buffer);
    return {
      id: fileId,
      storageKey,
      originalFilename: safeFilename,
      displayFilename: safeFilename,
      mimeType: normalizedMime,
      sizeBytes: buffer.length,
      sha256Checksum: checksum,
    };
  }

  getObjectBuffer(storageKey) {
    const targetPath = path.resolve(this.baseDir, storageKey);
    if (!targetPath.startsWith(this.baseDir) || !fs.existsSync(targetPath)) {
      return null;
    }
    return fs.readFileSync(targetPath);
  }

  createSignedUrlToken({ fileId, organizationId, ttlMs = 5 * 60 * 1000 }) {
    return signDownloadPayload(
      { fileId, organizationId, exp: Date.now() + ttlMs },
      this.signingSecret
    );
  }

  verifySignedUrlToken(token) {
    return verifyDownloadPayload(token, this.signingSecret);
  }
}
