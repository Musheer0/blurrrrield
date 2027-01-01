import { ImageOff } from "lucide-react"
import { CreateImageButton } from "./create-image-button"

export const ImagesEmpty = () => (
  <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-border bg-muted/30 px-6 py-20 text-center">
    <span className="rounded-full border border-border bg-secondary p-4">
      <ImageOff className="size-6 text-muted-foreground" />
    </span>
    <div className="space-y-1">
      <p className="text-lg font-semibold">No images here yet</p>
      <p className="text-sm text-muted-foreground">
        Upload an image to start blurring faces.
      </p>
    </div>
    <CreateImageButton />
  </div>
)
