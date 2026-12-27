"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";
import { useFaceUploadUrl } from "./use-face-upload-url";

export type UploadFaceFileInput = {
  face_name: string;
  file: File;
  media_type?: "USER" | "SERVER_GENERATED";
};

/** Gets a presigned URL via tRPC, then PUTs the file directly to S3. */
export const useUploadFace = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const faceUploadUrl = useFaceUploadUrl();

  return useMutation({
    mutationFn: async ({
      face_name,
      file,
      media_type,
    }: UploadFaceFileInput) => {
      const { url, key, contentType, mediaId, faceId } =
        await faceUploadUrl.mutateAsync({
          face_name,
          file_name: file.name,
          file_type: file.type,
          file_size: file.size,
          media_type,
        });

      const response = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": contentType },
        body: file,
      });

      if (!response.ok) {
        throw new Error(
          `Failed to upload face to storage (${response.status})`,
        );
      }

      return { faceId, mediaId, key, url };
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: trpc.face.getAll.queryKey(),
      });
    },
  });
};
