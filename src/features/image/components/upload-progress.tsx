"use client"

import { RefreshCw } from "lucide-react"
import "./upload-progress.css"

type UploadProgressProps = {
  isPreparing: boolean
  isUploading: boolean
  isBlurring: boolean
  percentage: number
}

const GLOW_SHADOW = [
  "0 0 2px 1px rgb(255 255 255 / 95%)",
  "0 0 10px 2px rgb(255 235 180 / 85%)",
  "0 0 24px 6px rgb(255 205 120 / 50%)",
  "0 0 50px 14px rgb(255 190 100 / 25%)",
  "0 0 90px 22px rgb(228 255 26 / 12%)",
].join(", ")

const GLOW_GRADIENT =
  "linear-gradient(90deg, rgb(255 255 255 / 95%), rgb(255 238 195 / 95%) 45%, rgb(228 255 26 / 85%) 80%, rgb(96 165 250 / 75%))"

const BLOOM_GRADIENT =
  "linear-gradient(90deg, rgb(255 245 220 / 45%), rgb(255 215 140 / 30%) 60%, rgb(125 211 252 / 25%))"

const TRAIL_GRADIENT =
  "linear-gradient(90deg, transparent, rgb(255 238 195 / 35%) 45%, rgb(228 255 26 / 85%) 85%, rgb(255 255 255 / 95%))"

const UploadProgress = ({
  isPreparing,
  isUploading,
  isBlurring,
  percentage,
}: UploadProgressProps) => {
  const width = `${isUploading ? percentage : 0}%`
  const isWaiting =
    isPreparing || isBlurring || (isUploading && percentage === 0)

  return (
    <div className="absolute inset-x-0 bottom-0 z-30 w-full overflow-x-clip">
      <div className="mb-2 flex items-center justify-between px-4 text-xs text-white/60">
        <span className="flex items-center gap-2">
          <RefreshCw className="size-3 animate-spin" />
          {isBlurring
            ? "Blurring image..."
            : isPreparing
              ? "Preparing upload..."
              : "Uploading image..."}
        </span>

        {isUploading && <span className="tabular-nums">{percentage}%</span>}
      </div>

      <div className="relative h-1.5 w-full rounded-full bg-white/10">
        {/* Original progress fill */}
        <div
          className="h-full rounded-full bg-white transition-[width] duration-200 ease-out"
          style={{ width }}
        />

        {/* Neon glow layered on top of the fill */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 rounded-full transition-[width] duration-200 ease-out"
          style={{ width, background: GLOW_GRADIENT, boxShadow: GLOW_SHADOW }}
        />

        {/* Wide ambient light spread */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-7 left-0 h-16 rounded-full blur-2xl transition-[width] duration-200 ease-out"
          style={{ width, background: BLOOM_GRADIENT }}
        />

        {/* Indeterminate trail while waiting for S3 */}
        {isWaiting && (
          <div className="pointer-events-none absolute inset-x-0 -inset-y-16 overflow-hidden">
            <div
              aria-hidden="true"
              className="upload-trail absolute inset-y-16 left-0 w-2/5 rounded-full"
              style={{ background: TRAIL_GRADIENT, boxShadow: GLOW_SHADOW }}
            />
            <div
              aria-hidden="true"
              className="upload-trail absolute top-9 left-0 h-16 w-2/5 rounded-full blur-2xl"
              style={{ background: TRAIL_GRADIENT }}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default UploadProgress
