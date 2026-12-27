import { z } from "zod";
import { uploadFace } from "@/features/face/services/upload_face";
import { createTRPCRouter, protectedProcedure } from "../init";

export const faceRouter = createTRPCRouter({
  upload: protectedProcedure
    .input(
      z.object({
        face_name: z.string().trim().min(1).max(50),
        file_name: z.string().trim().min(1).max(255),
        file_type: z.string().min(1),
        file_size: z.number().int().min(0),
        media_type: z.enum(["USER", "SERVER_GENERATED"]).optional(),
      }),
    )
    .mutation(({ ctx, input }) =>
      uploadFace({
        ...input,
        userId: ctx.user.id,
      }),
    ),
});
