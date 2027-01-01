"use client"

import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

type LoadMoreProps = {
  onLoadMore: () => void
  isFetchingNextPage: boolean
}

export const LoadMore = ({ onLoadMore, isFetchingNextPage }: LoadMoreProps) => (
  <div className="flex justify-center pt-2">
    <Button variant="outline" size="lg" onClick={onLoadMore} disabled={isFetchingNextPage}>
      {isFetchingNextPage && <Loader2 className="animate-spin" />}
      {isFetchingNextPage ? "Loading..." : "Load more"}
    </Button>
  </div>
)
