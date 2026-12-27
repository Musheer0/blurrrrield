import type { inferRouterOutputs } from "@trpc/server";
import type { Face } from "@/generated/prisma/client";
import type { AppRouter } from "@/trpc/routers/_app";

export type facelist = Face[];
export type faceMedia = string;
export type FaceWithImageUrl =
  inferRouterOutputs<AppRouter>["face"]["getAll"][number];
