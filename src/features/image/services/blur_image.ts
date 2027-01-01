
"use server";

import { generateMediaKey, invalidateMediaCache } from "@/features/media";
import { db } from "@/prisma/db";
import { BlurMethod } from "@blurfield/js";
import { TRPCError } from "@trpc/server";
import { MEDIA_KEY_SEGMENT } from "../lib/constants";
import { blurfield } from "@/lib/blurrfield-client";
import { FACE_KEY_SEGMENT } from "@/features/face/lib/constants";
import { redis } from "@/lib/redis";

const GENERATION_TTL = 60 * 60 * 24;

type GenerationInput = {
  userId: string;
  mediaId: string;
  blurMethod: BlurMethod;
  faceId?: string;
};

const getGenerationCacheKey = (userId: string, generationId: string) =>
  `image-generation:${userId}:${generationId}`;

async function cacheGeneration(
  userId: string,
  generationId: string,
  data: Record<string, unknown>
) {
  try {
    await redis.set(
      getGenerationCacheKey(userId, generationId),
      data,
      { ex: GENERATION_TTL }
    );
  } catch (error) {
    // Redis is a cache, not the source of truth.
    console.error("Redis generation cache error:", error);
  }
}

async function generateImage({
  userId,
  mediaId,
  blurMethod,
  faceId,
}: GenerationInput) {
  // 1. Validate source media
  const media = await db.media.findFirst({
    where: {
      id: mediaId,
      userId,
      media_type: "USER",
    },
  });

  if (!media) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Media not found",
    });
  }

  // 2. Validate optional face
  let faceMedia: { id: string; file_name: string } | undefined;

  if (faceId) {
    const face = await db.face.findFirst({
      where: {
        id: faceId,
        userId,
      },
      select: {
        media_id: true,
      },
    });

    if (!face) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Face not found",
      });
    }

    const faceMedia = await db.media.findFirst({
      where: {
        id: face.media_id,
        userId,
      },
      select: {
        id: true,
        file_name: true,
      },
    });

    if (!faceMedia) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Face media has already been deleted",
      });
    }
  }

  // 3. Create generated media + generation atomically
  const { generationMedia, generation } = await db.$transaction(
    async (tx) => {
      const {
        id,
        createdAt,
        updatedAt,
        ...mediaData
      } = media;

      const generationMedia = await tx.media.create({
        data: {
          ...mediaData,
          media_type: "SERVER_GENERATED",
        },
      });

      const generation = await tx.imageGeneration.create({
        data: {
          userId,
          media_id: generationMedia.id,
          blur_method: blurMethod,
        },
      });

      return { generationMedia, generation };
    }
  );

  const cacheKey = getGenerationCacheKey(userId, generation.id);
  let outputKey: string | undefined;

  try {
    // 4. Cache initial generation state
    await cacheGeneration(userId, generation.id, {
      id: generation.id,
      userId,
      media_id: generationMedia.id,
      source_media_id: mediaId,
      blur_method: blurMethod,
      status: "PROCESSING",
      createdAt: generation.createdAt.toISOString(),
    });

    // 5. Generate storage keys (media was already fetched above)
    const inputKey = generateMediaKey(
      userId,
      mediaId,
      "USER",
      media.file_name,
      MEDIA_KEY_SEGMENT,
    );

    // IMPORTANT: output belongs to the newly created media.
    outputKey = generateMediaKey(
      userId,
      generationMedia.id,
      "SERVER_GENERATED",
      generationMedia.file_name,
      MEDIA_KEY_SEGMENT,
    );

    const faceKey = faceMedia
      ? generateMediaKey(
          userId,
          faceMedia.id,
          "USER",
          faceMedia.file_name,
          FACE_KEY_SEGMENT,
        )
      : undefined;

      //debug
      console.log(inputKey,outputKey,{userId})
    // 6. Call Blurfield
    const result = faceKey
      ? await blurfield.blurPhotoEveryoneFiltered({
          blur_method: blurMethod,
          generation_id: generation.id,
          img_key: inputKey,
          output_key: outputKey,
          user_id: userId,
          face_key: faceKey,
        })
      : await blurfield.blurPhotoEveryone({
          blur_method: blurMethod,
          generation_id: generation.id,
          img_key: inputKey,
          output_key: outputKey,
          user_id: userId,
        });

    if (result.error) {
      throw new Error("Image generation failed");
    }

    return {
      generation,
      media: generationMedia,
    };
  } catch (error) {
    console.error("Image generation error:", error);

    // 7. Cleanup failed generation
    await Promise.all([
      redis.del(cacheKey).catch((err) =>
        console.error("Redis cleanup failed:", err)
      ),
      invalidateMediaCache(userId, generationMedia.id, outputKey),
      db.$transaction(async (tx) => {
        await tx.imageGeneration.deleteMany({
          where: { id: generation.id, userId },
        });

        await tx.media.deleteMany({
          where: { id: generationMedia.id, userId },
        });
      }),
    ]);

    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Image generation failed. Please try again.",
      cause: error,
    });
  }
}

// Blur everyone
export async function blurImage(
  userId: string,
  media_id: string,
  blurMethod: BlurMethod
) {
  return generateImage({
    userId,
    mediaId: media_id,
    blurMethod,
  });
}

// Blur everyone except selected face
export async function blurImageFiltered(
  userId: string,
  media_id: string,
  face_id: string,
  blurMethod: BlurMethod
) {
  return generateImage({
    userId,
    mediaId: media_id,
    faceId: face_id,
    blurMethod,
  });
}
