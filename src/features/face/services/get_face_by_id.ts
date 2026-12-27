"use server";

import type { Face } from "@/generated/prisma/client";
import { db } from "@/prisma/db";
import { addFaceToCache, getFaceByIdFromCache } from "./faces_cache";

export const getFaceById = async (
  userId: string,
  faceId: string,
): Promise<Face | null> => {
  let cached: Face | null = null;
  try {
    cached = await getFaceByIdFromCache(userId, faceId);
  } catch {
    // Cache unavailable: fall back to the database.
  }
  if (cached) return cached;

  const face = await db.face.findFirst({
    where: { id: faceId, userId },
  });

  if (face) {
    await addFaceToCache(userId, face).catch(() => {});
  }

  return face;
};
