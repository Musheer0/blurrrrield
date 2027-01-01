import type { MEDIA_TYPE } from "@/generated/prisma/enums";

const VALID_SEGMENT = /^[\p{L}\p{N}._-]+$/u;

/**
 * Derives the storage object key without persisting it in the database.
 * The key can be reconstructed from the Media row plus an optional related id.
 */
export const generateMediaKey = (
  userId: string,
  mediaId: string,
  mediaType: MEDIA_TYPE,
  media_name:string,
  optionalId?: string,
): string => {
  const segments = [
    userId,
    mediaType.toLowerCase(),
    ...(optionalId ? [optionalId] : []),
    mediaId,
  ];

  if (
    segments.some(
      (segment) =>
        !VALID_SEGMENT.test(segment) || segment === "." || segment === "..",
    )
  ) {
    throw new Error("Invalid media key segment");
  }

  return segments.join("/")+`-${media_name}`;
};
