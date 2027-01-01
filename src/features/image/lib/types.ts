import type { MEDIA_TYPE } from "@/generated/prisma/enums";

export type ImageTab = "uploaded" | "generated";

export type ImageListItem = {
  id: string;
  file_name: string;
  file_type: string;
  file_size: number;
  media_type: MEDIA_TYPE;
  createdAt: string;
  media_url: string;
};

export type ImagesPage = {
  items: ImageListItem[];
  nextCursor: string | null;
};
