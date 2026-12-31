import { MAX_PHOTO_SIZE, MAX_VIDEO_SIZE } from "@/lib/constants";

const MB = 1024 * 1024;

// SVG is intentionally excluded: it can execute scripts when served inline.
export const IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/bmp",
  "image/heic",
  "image/heif",
]);

export const VIDEO_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/ogg",
  "video/x-matroska",
]);

export const normalizeMediaType = (type: string): string =>
  type.trim().toLowerCase().split(";")[0];

export const getMaxMediaSize = (type: string): number | null => {
  const contentType = normalizeMediaType(type);
  if (IMAGE_TYPES.has(contentType)) return MAX_PHOTO_SIZE * MB;
  if (VIDEO_TYPES.has(contentType)) return MAX_VIDEO_SIZE * MB;
  return null;
};
