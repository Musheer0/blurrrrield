"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";

export const useFaces = () => {
  const trpc = useTRPC();
  return useQuery(trpc.face.getAll.queryOptions());
};

export const useDeleteFace = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  return useMutation(
    trpc.face.delete.mutationOptions({
      onSuccess: () => {
        void queryClient.invalidateQueries({
          queryKey: trpc.face.getAll.queryKey(),
        });
      },
    }),
  );
};
