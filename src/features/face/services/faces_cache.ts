"use server";

import type { Face } from "@/generated/prisma/client";
import { redis } from "@/lib/redis";

export const getAllFacesCache = async (userId: string) => {
  const cache = await redis.hgetall<Record<string, Face>>(`faces:${userId}`);

  if (cache && Object.keys(cache).length > 0) return Object.values(cache);
  return null;
};
export const addFaceToCache = async (userId: string, face: Face) => {
  await redis.hset(`faces:${userId}`, {
    [face.id]: face,
  });
};

export const deleteFaceFromCache = async (userId: string, faceId: string) => {
  await redis.hdel(`faces:${userId}`, faceId);
};
export const getFaceByIdFromCache = async (userId: string, faceId: string) => {
  const face = await redis.hget<Face>(`faces:${userId}`, faceId);

  return face ?? null;
};

export const saveFacesToCache = async (userId: string, faces: Face[]) => {
  if (!faces.length) return;

  await redis.hset(
    `faces:${userId}`,
    Object.fromEntries(faces.map((face) => [face.id, face])),
  );

  return { success: true };
};
