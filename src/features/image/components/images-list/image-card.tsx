"use client"

import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { downloadImage } from "../../lib/download-image"
import type { ImageListItem } from "../../lib/types"

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export const ImageCard = ({ image }: { image: ImageListItem }) => (
  <Card className="mb-4 break-inside-avoid gap-0 p-0">
    <div className="relative bg-muted">
      {/* biome-ignore lint/performance/noImgElement: presigned S3 URL */}
      <img
        src={image.media_url}
        alt={image.file_name}
        loading="lazy"
        className="block w-full object-cover"
      />
      <Button
        size="icon"
        variant="secondary"
        aria-label={`Download ${image.file_name}`}
        onClick={() => downloadImage(image.media_url, image.file_name)}
        className="absolute right-2 bottom-2 size-8 rounded-full opacity-0 transition-opacity group-hover/card:opacity-100 focus-visible:opacity-100"
      >
        <Download />
      </Button>
    </div>
    <CardContent className="flex items-center justify-between gap-2 px-3 py-2.5">
      <p className="truncate text-xs font-medium">{image.file_name}</p>
      <span className="shrink-0 text-[11px] text-muted-foreground">
        {formatBytes(image.file_size)}
      </span>
    </CardContent>
  </Card>
)
