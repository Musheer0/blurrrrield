"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";
import { useImageUploadUrl } from "./use-image-upload-url";

export type UploadFaceFileInput = {
  file: File;
};

/** Gets a presigned URL via tRPC, then PUTs the file directly to S3. */
export const useUploadImage = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const imageUploadUrl = useImageUploadUrl();

  return useMutation({
    mutationFn: async ({
      file,
    }: UploadFaceFileInput) => {
      const { url, key,  mediaId,contentType} =
        await imageUploadUrl.mutateAsync({
          file_name: file.name,
          file_type: file.type,
          file_size: file.size,
        });

      const response = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": contentType},
        body: file,
      });

      if (!response.ok) {
        throw new Error(
          `Failed to upload image to storage (${response.status})`,
        );
      }

      return { mediaId, key, url };
    },
    onSuccess: () => {
  
    },
  });
};
