"use server";

import { TRPCError } from "@trpc/server";
import { generateMediaKey, getMedia, invalidateMediaCache } from "@/features/media";
import { deleteMediaObject } from "@/features/media/services/get_media_url";
import { db } from "@/prisma/db";
import { FACE_KEY_SEGMENT } from "../lib/constants";
import { deleteFaceFromCache } from "./faces_cache";

export const deleteFace = async (userId: string, faceId: string) => {
  const face = await db.face.findFirst({
    where: { id: faceId, userId },
    select: { id: true, media_id: true },
  });

  if (!face) {
    throw new TRPCError({ code: "NOT_FOUND", message: "Face not found" });
  }

  // Fetch the media before deleting so we can reconstruct its S3 key.
  const media = await getMedia(face.media_id, userId);

  await db.$transaction([
    db.face.delete({ where: { id: face.id } }),
    db.media.deleteMany({ where: { id: face.media_id, userId } }),
  ]);

  const mediaKey = media
    ? generateMediaKey(
        userId,
        face.media_id,
        media.media_type,
        media.file_name,
        FACE_KEY_SEGMENT,
      )
    : undefined;

  // Best-effort cleanup of caches and the S3 object after the DB rows are gone.
  await Promise.allSettled([
    deleteFaceFromCache(userId, faceId),
    invalidateMediaCache(userId, face.media_id, mediaKey),
    ...(mediaKey ? [deleteMediaObject(mediaKey)] : []),
  ]);

  return { success: true };
};
