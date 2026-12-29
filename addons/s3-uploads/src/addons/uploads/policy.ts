import { randomUUID } from "node:crypto";

const ALLOWED_TYPES: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
  "text/plain": ".txt",
};

export type UploadRequest = {
  filename: string;
  contentType: string;
  sizeBytes: number;
  scopePrefix: string;
};

export function validateUpload(
  input: UploadRequest,
  maxBytes = Number(process.env.MAX_UPLOAD_BYTES ?? 5 * 1024 * 1024),
) {
  const ext = ALLOWED_TYPES[input.contentType.toLowerCase()];
  if (!ext) throw new Error("Unsupported content type");
  if (
    !Number.isInteger(input.sizeBytes) ||
    input.sizeBytes <= 0 ||
    input.sizeBytes > maxBytes
  ) {
    throw new Error("Invalid file size");
  }
  if (!/^[a-z0-9][a-z0-9_-]{0,63}$/i.test(input.scopePrefix)) {
    throw new Error("Invalid upload scope");
  }
  return {
    objectKey: `${input.scopePrefix}/${randomUUID()}${ext}`,
    contentType: input.contentType.toLowerCase(),
    sizeBytes: input.sizeBytes,
  };
}
