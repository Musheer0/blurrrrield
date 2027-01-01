import { TRPCError } from "@trpc/server";
import { MEDIA_TYPE } from "@/generated/prisma/enums";
import { db } from "@/prisma/db";
import { generateMediaKey } from "../lib/media-key";
import { getMaxMediaSize, normalizeMediaType } from "../lib/media-types";
import { getUploadUrl } from "./get_media_url";
import { invalidateMediaCache } from "./get_media";

const MAX_FILE_NAME_LENGTH = 255;

export type UploadMediaInput = {
  userId: string;
  file_name: string;
  file_type: string;
  file_size: number;
  media_type?: MEDIA_TYPE;
  optional_id?: string;
};

export const uploadMedia = async ({
  userId,
  file_name,
  file_type,
  file_size,
  media_type = MEDIA_TYPE.USER,
  optional_id,
}: UploadMediaInput) => {
  const maxSize = getMaxMediaSize(file_type);
  if (maxSize === null) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Only image and video files are allowed",
    });
  }

  const fileName = file_name?.trim();
    const contentType = normalizeMediaType(file_type);

  if (!fileName || fileName.length > MAX_FILE_NAME_LENGTH) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: `File name must be 1-${MAX_FILE_NAME_LENGTH} characters`,
    });
  }

  if (!Number.isInteger(file_size) || file_size < 0 || file_size > maxSize) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "File exceeds the maximum allowed size",
    });
  }

  if (!Object.values(MEDIA_TYPE).includes(media_type)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Invalid media type",
    });
  }

  const created = await db.media.create({
    data: {
      userId,
      file_name: fileName,
      file_type: normalizeMediaType(file_type),
      file_size,
      media_type,
    },
    select: { id: true },
  });

  try {
    const key = generateMediaKey(
      userId,
      created.id,
      media_type,
      fileName,
      optional_id,
    );
    const { url } = await getUploadUrl(key, file_type);

    return { url, key, mediaId: created.id, maxSize,contentType };
  } catch (error) {
    await Promise.all([
      db.media.delete({ where: { id: created.id } }).catch(() => {}),
      invalidateMediaCache(userId, created.id),
    ]);
    throw error;
  }
};
