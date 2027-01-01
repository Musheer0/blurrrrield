import type { ImageListItem } from "./types"

/** Client-side filename filter for the loaded images. */
export const filterImages = (items: ImageListItem[], query: string) => {
  const term = query.trim().toLowerCase()
  if (!term) return items
  return items.filter((image) => image.file_name.toLowerCase().includes(term))
}
