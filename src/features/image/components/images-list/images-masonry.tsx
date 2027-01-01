import type { ImageListItem } from "../../lib/types"
import { ImageCard } from "./image-card"
import { ImagesSkeleton } from "./images-skeleton"

type ImagesMasonryProps = {
  items: ImageListItem[]
  isPending: boolean
}

export const ImagesMasonry = ({ items, isPending }: ImagesMasonryProps) => {
  if (isPending) return <ImagesSkeleton />

  return (
    <div className="columns-2 gap-4 sm:columns-3 lg:columns-4">
      {items.map((image) => (
        <ImageCard key={image.id} image={image} />
      ))}
    </div>
  )
}
