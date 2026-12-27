import { z } from "zod";
import { deleteFace } from "@/features/face/services/delete_face";
import {
  getAllFaces,
  getFacesWithImageUrl,
} from "@/features/face/services/get_all_faces";
import { uploadFace } from "@/features/face/services/upload_face";
import { createTRPCRouter, protectedProcedure } from "../init";
import { uploadMedia } from "@/features/media/services";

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
});
