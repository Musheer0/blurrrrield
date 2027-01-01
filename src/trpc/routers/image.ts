
import { z } from "zod";
import { BlurMethod } from "@blurfield/js";
import { createTRPCRouter, protectedProcedure } from "../init";
import { getMediaUrl } from "@/features/media";
import { uploadMedia } from "@/features/media/services";
import {
  blurImage,
  blurImageFiltered,
} from "@/features/image/services/blur_image";
import {
  IMAGES_PAGE_SIZE,
  MAX_IMAGES_PAGE_SIZE,
  MEDIA_KEY_SEGMENT,
} from "@/features/image/lib/constants";
import { getImagesPage } from "@/features/image/services/get_images";
import { blur_method } from "@/generated/prisma/enums";

const withGeneratedImageUrl = async (
  userId: string,
  result: Awaited<ReturnType<typeof blurImage>>,
) => {
  const url = await getMediaUrl({
    userId,
    mediaId: result.media.id,
    mediaType: result.media.media_type,
    media_name: result.media.file_name,
    optionalId: MEDIA_KEY_SEGMENT,
  });

  return { ...result, url };
};

export const imageRouter = createTRPCRouter({
  list: protectedProcedure
    .input(
      z.object({
        tab: z.enum(["uploaded", "generated"]).default("uploaded"),
        cursor: z.string().min(1).optional(),
        limit: z
          .number()
          .int()
          .min(1)
          .max(MAX_IMAGES_PAGE_SIZE)
          .default(IMAGES_PAGE_SIZE),
      }),
    )
    .query(({ ctx, input }) => getImagesPage({ userId: ctx.user.id, ...input })),

  upload: protectedProcedure
    .input(
      z.object({
        file_name: z.string().trim().min(1).max(255),
        file_type: z.string().min(1),
        file_size: z.number().int().min(0),
      }),
    )
    .mutation(({ ctx, input }) =>
      uploadMedia({
        ...input,
        optional_id: MEDIA_KEY_SEGMENT,
        userId: ctx.user.id,
      }),
    ),

  faceblur: protectedProcedure
    .input(
      z.object({
        media_id: z.string().min(1),
        blur_method: z.nativeEnum(blur_method),
      }),
    )
    .mutation(async ({ ctx, input }) =>
      withGeneratedImageUrl(
        ctx.user.id,
        await blurImage(ctx.user.id, input.media_id, input.blur_method),
      ),
    ),

  faceblurFiltered: protectedProcedure
    .input(
      z.object({
        media_id: z.string().min(1),
        face_id: z.string().min(1),
        blur_method: z.nativeEnum(blur_method),
      }),
    )
    .mutation(async ({ ctx, input }) =>
      withGeneratedImageUrl(
        ctx.user.id,
        await blurImageFiltered(
          ctx.user.id,
          input.media_id,
          input.face_id,
          input.blur_method,
        ),
      ),
    ),
});
