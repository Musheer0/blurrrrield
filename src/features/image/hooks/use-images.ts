"use client"

import { useInfiniteQuery } from "@tanstack/react-query"
import { useTRPC } from "@/trpc/client"
import type { ImageTab } from "../lib/types"

export const useImages = (tab: ImageTab) => {
  const trpc = useTRPC()

  const query = useInfiniteQuery(
    trpc.image.list.infiniteQueryOptions(
      { tab },
      { getNextPageParam: (lastPage) => lastPage.nextCursor },
    ),
  )

  return {
    ...query,
    items: query.data?.pages.flatMap((page) => page.items) ?? [],
  }
}
