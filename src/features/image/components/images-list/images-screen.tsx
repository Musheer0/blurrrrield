"use client"

import { AlertCircle, RefreshCw } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useImages } from "../../hooks/use-images"
import { filterImages } from "../../lib/filter-images"
import type { ImageTab } from "../../lib/types"
import { CreateImageButton } from "./create-image-button"
import { ImagesEmpty } from "./images-empty"
import { ImagesMasonry } from "./images-masonry"
import { ImagesNoResults } from "./images-no-results"
import { ImagesSearch } from "./images-search"
import { LoadMore } from "./load-more"

const ImagesScreen = () => {
  const [tab, setTab] = useState<ImageTab>("uploaded")
  const [search, setSearch] = useState("")
  const images = useImages(tab)
  const visibleItems = filterImages(images.items, search)

  return (
    <section className="dark mx-auto flex w-full flex-1 flex-col gap-6 bg-background bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-[length:30px_30px] px-4 py-6 text-foreground sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-4  p-4">
        <Tabs value={tab} onValueChange={(value) => setTab(value as ImageTab)}>
          <TabsList className={"px-4 rounded-3xl py-2"}>
            <TabsTrigger className={"px-4 rounded-3xl border-0"} value="uploaded">Uploaded</TabsTrigger>
            <TabsTrigger  className={"px-4 rounded-3xl  border-0"} value="generated">Generated</TabsTrigger>
          </TabsList>
        </Tabs>
        <ImagesSearch value={search} onChange={setSearch} />
        <CreateImageButton />
      </header>

      {images.isError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-2xl border border-destructive/50 bg-muted p-8 text-center"
        >
          <div className="flex items-center gap-2 text-sm text-destructive">
            <AlertCircle className="size-4" />
            <span>Failed to load images</span>
          </div>
          <Button variant="secondary" onClick={() => void images.refetch()}>
            <RefreshCw />
            Retry
          </Button>
        </div>
      ) : images.isPending ? (
        <ImagesMasonry items={[]} isPending />
      ) : images.items.length === 0 ? (
        <ImagesEmpty />
      ) : visibleItems.length === 0 ? (
        <ImagesNoResults query={search.trim()} />
      ) : (
        <>
          <ImagesMasonry items={visibleItems} isPending={false} />
          {images.hasNextPage && (
            <LoadMore
              onLoadMore={() => void images.fetchNextPage()}
              isFetchingNextPage={images.isFetchingNextPage}
            />
          )}
        </>
      )}
    </section>
  )
}

export default ImagesScreen
