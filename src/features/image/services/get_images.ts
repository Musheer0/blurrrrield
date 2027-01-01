"use server";

import { getMediaUrl } from "@/features/media";
import { FACE_KEY_SEGMENT } from "@/features/face/lib/constants";
import { MEDIA_TYPE } from "@/generated/prisma/enums";
import { db } from "@/prisma/db";
import { IMAGES_PAGE_SIZE, MEDIA_KEY_SEGMENT } from "../lib/constants";
import type { ImageListItem, ImageTab, ImagesPage } from "../lib/types";

type GetImagesPageInput = {
  userId: string;
  tab: ImageTab;
  cursor?: string;
  limit?: number;
};

export const getImagesPage = async ({
  userId,
  tab,
  cursor,
  limit = IMAGES_PAGE_SIZE,
}: GetImagesPageInput): Promise<ImagesPage> => {
  const rows = await db.media.findMany({
    where: {
      userId,
      media_type: tab === "uploaded" ? MEDIA_TYPE.USER : MEDIA_TYPE.SERVER_GENERATED,
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });

  const hasMore = rows.length > limit;
  const page = hasMore ? rows.slice(0, limit) : rows;
  const nextCursor = hasMore ? page[page.length - 1]?.id ?? null : null;

  // Face reference images live under the FACE segment instead of MEDIA.
  const faceMediaIds = new Set<string>();
  if (tab === "uploaded" && page.length > 0) {
    const faces = await db.face.findMany({
      where: { userId, media_id: { in: page.map((media) => media.id) } },
      select: { media_id: true },
    });
    for (const face of faces) faceMediaIds.add(face.media_id);
  }

  const items: ImageListItem[] = await Promise.all(
    page.map(async (media) => ({
      id: media.id,
      file_name: media.file_name,
      file_type: media.file_type,
      file_size: media.file_size,
      media_type: media.media_type,
      createdAt: media.createdAt.toISOString(),
      media_url: await getMediaUrl({
        userId,
        mediaId: media.id,
        mediaType: media.media_type,
        media_name: media.file_name,
        optionalId: faceMediaIds.has(media.id)
          ? FACE_KEY_SEGMENT
          : MEDIA_KEY_SEGMENT,
      }),
    })),
  );

  return { items, nextCursor };
};
