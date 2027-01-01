import { TRPCError } from "@trpc/server";
import { FACE_KEY_SEGMENT } from "@/features/face/lib/constants";
import {
  getMaxMediaSize,
  normalizeMediaType,
} from "@/features/media/lib/media-types";
import { uploadMedia } from "@/features/media/services";
import { invalidateMediaCache } from "@/features/media";
import { MEDIA_TYPE } from "@/generated/prisma/enums";
import { MAX_FACE_SIZE } from "@/lib/constants";
import { db } from "@/prisma/db";
import { addFaceToCache } from "./faces_cache";

const MB = 1024 * 1024;

const MAX_FACE_NAME_LENGTH = 50;

export type UploadFaceInput = {
  userId: string;
  face_name: string;
  file_name: string;
  file_type: string;
  file_size: number;
  media_type?: MEDIA_TYPE;
};

export const uploadFace = async ({
  userId,
  face_name,
  file_name,
  file_type,
  file_size,
  media_type = MEDIA_TYPE.USER,
}: UploadFaceInput) => {
  const name = face_name?.trim();
  if (!name || name.length > MAX_FACE_NAME_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `Face name must be 1-${MAX_FACE_NAME_LENGTH} characters`,
    });
  }

  const contentType = normalizeMediaType(file_type);
  if (
    !contentType.startsWith("image/") ||
    getMaxMediaSize(contentType) === null
  ) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Only image files are allowed for faces",
    });
  }

  const maxSize = MAX_FACE_SIZE * MB;
  if (!Number.isInteger(file_size) || file_size < 0 || file_size > maxSize) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "File exceeds the maximum allowed face size",
    });
  }

  const { url, key, mediaId } = await uploadMedia({
    userId,
    file_name,
    file_type,
    file_size,
    media_type,
    optional_id: FACE_KEY_SEGMENT,
  });

  const face = await db.face
    .create({
      data: {
        userId,
        face_name: name,
        media_id: mediaId,
      },
    })
    .catch(async (error: unknown) => {
      await Promise.all([
        db.media.delete({ where: { id: mediaId } }).catch(() => {}),
        invalidateMediaCache(userId, mediaId),
      ]);
      throw error;
    });

  // Cache updates are best-effort: a Redis failure must not leave a Face row without its Media row.
  await addFaceToCache(userId, face).catch(() => {});

  return { url, key, contentType, mediaId, faceId: face.id, maxSize };
};
