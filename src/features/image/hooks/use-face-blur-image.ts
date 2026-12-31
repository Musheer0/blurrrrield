"use client"
import { useTRPC } from "@/trpc/client";
import { useMutation } from "@tanstack/react-query";

export const useFaceBlurImage = ()=>{
    const trpc = useTRPC();
    return useMutation(trpc.image.faceblur.mutationOptions());
}