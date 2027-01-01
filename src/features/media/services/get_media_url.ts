"use server";

import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { TRPCError } from "@trpc/server";
import { Redis } from "@upstash/redis";
import type { MEDIA_TYPE } from "@/generated/prisma/enums";
import { generateMediaKey } from "../lib/media-key";
import { getMaxMediaSize, normalizeMediaType } from "../lib/media-types";
import { getMedia } from "./get_media";

const PRESIGN_EXPIRES_IN = 60 * 10; // 10 minutes for uploads
const ONE_DAY_SECONDS = 60 * 60 * 24; // 1 day for reads
const CACHE_TTL_SECONDS = ONE_DAY_SECONDS - 60; // refresh before the URL expires

let s3: S3Client | null = null;
let redis: Redis | null = null;

const getS3Client = (): S3Client => {
  if (s3) return s3;

  s3 = new S3Client({ forcePathStyle: true });

  return s3;
};

const getRedis = (): Redis => {
  if (redis) return redis;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Redis is not configured",
    });
  }

  redis = new Redis({ url, token });
  return redis;
};

const getBucket = (): string => {
  const bucket = process.env.BUCKET;
  if (!bucket) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Object storage bucket is not configured",
    });
  }
  return bucket;
};

export const getUploadUrl = async (key: string, type: string) => {
  const maxSize = getMaxMediaSize(type);
  if (maxSize === null) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Only image and video files are allowed",
    });
  }

  const bucket = getBucket();
  const contentType = normalizeMediaType(type);
  const url = await getSignedUrl(
    getS3Client(),
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
    }),
    { expiresIn: PRESIGN_EXPIRES_IN },
  );

  return { url, key, contentType, maxSize };
};

export type GetMediaUrlInput = {
  userId: string;
  mediaId: string;
  mediaType?: MEDIA_TYPE;
  media_name?: string;
  optionalId?: string;
};

/** Returns a 1-day presigned S3 GET URL, cached in Redis under the media key. */
export const getMediaUrl = async ({
  userId,
  mediaId,
  mediaType,
  media_name,
  optionalId,
}: GetMediaUrlInput): Promise<string> => {
  let resolvedType = mediaType;
  let resolvedName = media_name;

  if (!resolvedType || !resolvedName) {
    const media = await getMedia(mediaId, userId);
    if (!media) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Media not found",
      });
    }
    resolvedType ??= media.media_type;
    resolvedName ??= media.file_name;
  }

  const mediaKey = generateMediaKey(
    userId,
    mediaId,
    resolvedType,
    resolvedName,
    optionalId,
  );
  const cacheKey = `media:url:${mediaKey}`;

  let cached: string | null = null;
  try {
    cached = await getRedis().get<string>(cacheKey);
  } catch {
    // Cache unavailable: fall back to presigning directly.
  }
  if (cached) return cached;

  const url = await getSignedUrl(
    getS3Client(),
    new GetObjectCommand({
      Bucket: getBucket(),
      Key: mediaKey,
    }),
    { expiresIn: ONE_DAY_SECONDS },
  );

  try {
    await getRedis().set(cacheKey, url, { ex: CACHE_TTL_SECONDS });
  } catch {
    // Cache unavailable: still return the freshly signed URL.
  }

  return url;
};

export const deleteMediaObject = async (key: string): Promise<void> => {
  await getS3Client().send(
    new DeleteObjectCommand({ Bucket: getBucket(), Key: key }),
  );
};
