"use server";

import { TRPCError } from "@trpc/server";
import { generateMediaKey } from "@/features/media";
import { deleteMediaObject } from "@/features/media/services/get_media_url";
import { MEDIA_TYPE } from "@/generated/prisma/enums";
import { redis } from "@/lib/redis";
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

  await db.$transaction([
    db.face.delete({ where: { id: face.id } }),
    db.media.deleteMany({ where: { id: face.media_id, userId } }),
  ]);

  const mediaKey = generateMediaKey(
    userId,
    face.media_id,
    MEDIA_TYPE.USER,
    FACE_KEY_SEGMENT,
  );

  // Best-effort cleanup of caches and the S3 object after the DB rows are gone.
  await Promise.allSettled([
    deleteFaceFromCache(userId, faceId),
    redis.del(`media:url:${mediaKey}`),
    deleteMediaObject(mediaKey),
  ]);

  return { success: true };
};
