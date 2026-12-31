"use client"

import { Upload } from "lucide-react"
import Image from "next/image"
import { useRef, useState } from "react"
import PixelRevealText from "@/components/pixel-revel"
import { Button } from "@/components/ui/button"
import {
  IMAGE_TYPES,
  getMaxMediaSize,
  normalizeMediaType,
} from "@/features/media/lib/media-types"
import { MAX_PHOTO_SIZE } from "@/lib/constants"

const images = {
  before: "/before.png",
  after: "/after.png",
}

const IMAGE_ACCEPT = Array.from(IMAGE_TYPES).join(",")

type NoImageScreenProps = {
  onSelectFile: (file: File) => void
}

const NoImageScreen = ({ onSelectFile }: NoImageScreenProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [split, setSplit] = useState(50)

  const handleFile = (file: File | undefined) => {
    if (!file) return

    const type = normalizeMediaType(file.type)
    if (!IMAGE_TYPES.has(type)) {
      setError("Only image files are allowed (JPG, PNG, WEBP, GIF, AVIF, BMP, HEIC, HEIF).")
      return
    }

    const maxSize = getMaxMediaSize(type)
    if (maxSize !== null && file.size > maxSize) {
      setError(`Image must be ${MAX_PHOTO_SIZE} MB or smaller.`)
      return
    }

    setError(null)
    onSelectFile(file)
  }

  return (
    <div className="flex h-full min-h-0 w-full max-w-4xl flex-col items-center justify-center text-center">
      <div
        className="relative min-h-0 w-full max-h-[50vh] flex-1 overflow-hidden rounded-3xl border border-white/10 bg-card shadow-[0_0_80px_rgba(228,255,26,0.08)] focus-within:ring-2 focus-within:ring-ring"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          handleFile(event.dataTransfer.files[0])
        }}
      >
        <Image
          src={images.after}
          alt="Blurred face preview"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 896px"
          className="object-cover"
        />
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        >
          <Image
            src={images.before}
            alt="Original face preview"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 896px"
            className="object-cover"
          />
        </div>

        <span className="pointer-events-none absolute top-3 left-3 z-10 rounded-full border border-white/20 bg-black/60 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
          Before
        </span>
        <span className="pointer-events-none absolute top-3 right-3 z-10 rounded-full border border-white/20 bg-black/60 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
          After
        </span>

        <div
          className="pointer-events-none absolute top-0 bottom-0 z-10 w-0.5 bg-primary shadow-[0_0_12px_var(--primary)]"
          style={{ left: `${split}%` }}
        >
          <span className="absolute top-1/2 left-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-primary bg-background text-primary text-sm font-bold">
            ↔
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(event) => setSplit(Number(event.target.value))}
          aria-label="Compare before and after blur"
          className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>

      <div className="mt-6 flex shrink-0 flex-col items-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-1.5 text-sm font-bold uppercase">
          <span className="text-primary">✦</span>Face blur
        </span>

        <PixelRevealText
          text="BLUR IMAGE"
          className="mt-4 text-5xl font-extrabold uppercase leading-tight tracking-tight text-foreground sm:text-6xl"
        />

        <p className="mt-2 max-w-md text-base text-muted-foreground sm:text-lg">
          Start creating with blurrfield images
        </p>

        <div className="mt-6 flex flex-col items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept={IMAGE_ACCEPT}
            aria-label="Upload an image file"
            className="hidden"
            onChange={(event) => {
              handleFile(event.target.files?.[0])
              event.target.value = ""
            }}
          />
          <Button
            type="button"
            size="lg"
            onClick={() => fileInputRef.current?.click()}
            className="h-11 min-w-60 px-8 text-base font-semibold"
          >
            <Upload />
            Upload An Image File
          </Button>
          <p className="text-xs text-muted-foreground">
            Images only · up to {MAX_PHOTO_SIZE} MB
          </p>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default NoImageScreen
