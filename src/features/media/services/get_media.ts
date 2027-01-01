"use server";

import type { Media } from "@/generated/prisma/client";
import { redis } from "@/lib/redis";
import { db } from "@/prisma/db";

const MEDIA_CACHE_TTL = 60 * 60 * 24;

const getMediaCacheKey = (userId: string, mediaId: string) =>
  `media:${userId}:${mediaId}`;

const deserializeMedia = (cached: unknown): Media | null => {
  if (!cached || typeof cached !== "object") return null;

  const media = cached as Record<string, unknown>;
  return {
    ...media,
    createdAt: new Date(media.createdAt as string | Date),
    updatedAt: new Date(media.updatedAt as string | Date),
  } as Media;
};

/** Fetches a Media row by id + owner, cached in Redis. */
export const getMedia = async (
  mediaId: string,
  userId: string,
): Promise<Media | null> => {
  const cacheKey = getMediaCacheKey(userId, mediaId);

  try {
    const cached = await redis.get<Media>(cacheKey);
    if (cached) return deserializeMedia(cached);
  } catch (error) {
    console.error("Redis media cache read error:", error);
  }

  const media = await db.media.findFirst({
    where: { id: mediaId, userId },
  });

  if (!media) return null;

  try {
    await redis.set(cacheKey, media, { ex: MEDIA_CACHE_TTL });
  } catch (error) {
    console.error("Redis media cache write error:", error);
  }

  return media;
};

/** Clears the cached Media row (and optionally its presigned URL cache). */
export const invalidateMediaCache = async (
  userId: string,
  mediaId: string,
  mediaKey?: string,
): Promise<void> => {
  try {
    await redis.del(
      getMediaCacheKey(userId, mediaId),
      ...(mediaKey ? [`media:url:${mediaKey}`] : []),
    );
  } catch (error) {
    console.error("Redis media cache invalidation error:", error);
  }
};
