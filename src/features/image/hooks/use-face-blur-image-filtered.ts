"use client"
import { useTRPC } from "@/trpc/client";
import { useMutation } from "@tanstack/react-query";

export const useFaceBlurImageFiltered = ()=>{
    const trpc = useTRPC();
    return useMutation(trpc.image.faceblurFiltered.mutationOptions());
}