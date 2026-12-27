"use server";

import { getMediaUrl } from "@/features/media";
import type { Face } from "@/generated/prisma/client";
import { db } from "@/prisma/db";
import { FACE_KEY_SEGMENT } from "../lib/constants";
import { getAllFacesCache, saveFacesToCache } from "./faces_cache";

export const getAllFaces = async (userId: string) => {
  const cache = await getAllFacesCache(userId);
  if (cache) return cache;
  const faces = await db.face.findMany({
    where: {
      userId,
    },
  });
  await saveFacesToCache(userId, faces);
  return faces;
};

export const getFacesWithImageUrl = async (_userId: string, faces: Face[]) => {
  const faces_with_url_promises = faces.map(async (face) => {
    return {
      ...face,
      media_url: await getMediaUrl({
        userId: face.userId,
        mediaId: face.media_id,
        mediaType: "USER",
        optionalId: FACE_KEY_SEGMENT,
      }),
    };
  });
  const faces_with_url = await Promise.all(faces_with_url_promises);
  return faces_with_url;
};
