import { TRPCError } from "@trpc/server";
import {
  getMaxMediaSize,
  normalizeMediaType,
} from "@/features/media/lib/media-types";
import { uploadMedia } from "@/features/media/services";
import { MEDIA_TYPE } from "@/generated/prisma/enums";
import { MAX_PHOTO_SIZE } from "@/lib/constants";
import { MEDIA_KEY_SEGMENT } from "../lib/constants";

const MB = 1024 * 1024;

export type UploadMediaInput = {
  userId: string;
  file_name: string;
  file_type: string;
  file_size: number;
  media_type?: MEDIA_TYPE;
};

export const uploadMediaFile = async ({
  userId,
  file_name,
  file_type,
  file_size,
  media_type = MEDIA_TYPE.USER,
}: UploadMediaInput) => {
  const contentType = normalizeMediaType(file_type);

  if (
    !contentType.startsWith("image/") ||
    getMaxMediaSize(contentType) === null
  ) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Only image files are allowed",
    });
  }

  const maxSize = MAX_PHOTO_SIZE * MB;

  if (!Number.isInteger(file_size) || file_size < 0 || file_size > maxSize) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "File exceeds the maximum allowed size",
    });
  }

  const { url, key, mediaId } = await uploadMedia({
    userId,
    file_name,
    file_type,
    file_size,
    media_type,
    optional_id:MEDIA_KEY_SEGMENT
  });
  return { url, key, contentType, mediaId, maxSize };
};