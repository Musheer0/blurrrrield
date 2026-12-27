
import { z } from "zod";
import { BlurMethod } from "@blurfield/js";
import { createTRPCRouter, protectedProcedure } from "../init";
import { uploadMedia } from "@/features/media/services";
import {
  blurImage,
  blurImageFiltered,
} from "@/features/image/services/blur_image";
import { blur_method } from "@/generated/prisma/enums";

export const imageRouter = createTRPCRouter({
  upload: protectedProcedure
    .input(
      z.object({
        file_name: z.string().trim().min(1).max(255),
        file_type: z.string().min(1),
        file_size: z.number().int().min(0),
        media_type: z.enum(["USER", "SERVER_GENERATED"]).optional(),
      }),
    )
    .mutation(({ ctx, input }) =>
      uploadMedia({
        ...input,
        userId: ctx.user.id,
      }),
    ),

  blur: protectedProcedure
    .input(
      z.object({
        media_id: z.string().min(1),
        blur_method: z.nativeEnum(blur_method),
      }),
    )
    .mutation(({ ctx, input }) =>
      blurImage(
        ctx.user.id,
        input.media_id,
        input.blur_method,
      ),
    ),

  blurFiltered: protectedProcedure
    .input(
      z.object({
        media_id: z.string().min(1),
        face_id: z.string().min(1),
        blur_method: z.nativeEnum(blur_method),
      }),
    )
    .mutation(({ ctx, input }) =>
      blurImageFiltered(
        ctx.user.id,
        input.media_id,
        input.face_id,
        input.blur_method,
      ),
    ),
});
