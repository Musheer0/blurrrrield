"use client";

import { useMutation } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";

/** Reserves a Face + Media row and returns the presigned S3 PUT URL for it. */
export const useFaceUploadUrl = () => {
  const trpc = useTRPC();
  return useMutation(trpc.face.upload.mutationOptions());
};
