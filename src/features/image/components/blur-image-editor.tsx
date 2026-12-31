"use client"

import { useEffect, useState } from "react"
import { Plus, ScanFace, Sparkle, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { blur_method } from "@/generated/prisma/enums"
import { FaceSelectDialog } from "@/features/face/components/face-select-dialog"
import { Face } from "@/generated/prisma/client"
import { FaceWithImageUrl } from "@/features/face/lib/type"

const BLUR_METHODS = Object.values(blur_method)

// "GAUSSIAN_BLUR" -> "Gaussian blur"
const formatLabel = (value: string) => {
  const text = value.replace(/_/g, " ").toLowerCase()
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export type KeptFace = FaceWithImageUrl

export type BlurOptions = {
  method: blur_method
  keepFaceId: string | null
}

type BlurImageEditorProps = {
  file: File
  face?: KeptFace | null
  onFaceSelect: (face: KeptFace|null) => void
  onReset?: () => void
  onBlur?: (options: BlurOptions) => void
}

const BlurImageEditor = ({
  file,
  face,
  onFaceSelect,
  onReset,
  onBlur,
}: BlurImageEditorProps) => {
  const [preview, setPreview] = useState("")
  const [method, setMethod] = useState<blur_method>(BLUR_METHODS[0])

  useEffect(() => {
    const url = URL.createObjectURL(file)
    setPreview(url)

    return () => URL.revokeObjectURL(url)
  }, [file])

  return (
    <div className="flex h-full min-h-0 w-full flex-1 flex-col gap-4  p-3 text-white md:flex-row">
      {/* Preview */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
        <div className="relative min-h-72 flex-1">
          {preview && (
            <img
              src={preview}
              alt="Image preview"
              className="absolute inset-0 size-full object-contain p-4"
            />
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={onReset}
            aria-label="Remove image"
            className="absolute right-2 top-2 rounded-full bg-white/10 text-white hover:bg-white/20 hover:text-white"
          >
            <X className="size-4" />
          </Button>
        </div>
        <p className="truncate text-center text-sm text-white/50">
          {file.name} · {(file.size / (1024 * 1024)).toFixed(2)} MB
        </p>
      </div>

      {/* Controls */}
      <aside className="flex min-h-0 w-full shrink-0 flex-col gap-4 rounded-3xl border border-white/10 bg-[#151618] p-3 md:w-96">
        <h2 className="flex items-center gap-2 px-2 pt-2 text-2xl font-bold">
          <ScanFace className="size-6" />
          Face blur
        </h2>

        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
          <div className="space-y-2">
            <p className="text-sm text-white/40">Blur method</p>
            <div className="grid grid-cols-3 gap-1.5">
              {BLUR_METHODS.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={method === value}
                  onClick={() => setMethod(value)}
                  className={`min-h-12 rounded-xl border-2 px-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#e4ff1a] ${
                    method === value
                      ? "border-transparent bg-white/15"
                      : "border-white/10 hover:bg-white/5"
                  }`}
                >
                  {formatLabel(value)}
                </button>
              ))}
            </div>
          </div>

          {/* Selected face, or an empty box of the same size */}
          <div className="rounded-2xl bg-[#1e1f21] p-4">
            <p className="mb-3 text-center text-sm text-white/40">
              {face
                ? "This face stays unblurred. Click to change."
                : "Choose a face to keep unblurred"}
            </p>
            <FaceSelectDialog face={face} onFaceSelect={onFaceSelect}>
              <button
                role="div"
                className={`relative flex h-64 w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-[#e4ff1a] ${
                  face
                    ? "bg-black/30"
                    : "border border-dashed border-white/20 hover:border-[#e4ff1a]"
                }`}
              >
                {face ? (
                  <>
                
                    <img
                      src={face.media_url}
                      alt={face.face_name}
                      className="absolute inset-0 size-full object-cover"
                    />
                       <Button
                   slot="div"
            size="icon"
            onClick={(e)=>{
              e.stopPropagation()
              onFaceSelect(null)
            }}
            aria-label="Remove image"
            className="absolute right-2 top-2 rounded-full shadow-sm"
          >
            <X className="size-4" />
          </Button>
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black px-3 pt-8 pb-2 text-left font-semibold">
                      {face.face_name}
                      
                    </span>
                  </>
                ) : (
                  <>
                    <Plus className="size-6 text-[#e4ff1a]" />
                    <span className="font-semibold">Add face</span>
                  </>
                )}
              </button>
            </FaceSelectDialog>
          </div>
        </div>

        <Button
         size={"lg"}
         className={"h-16"}
          onClick={() => onBlur?.({ method, keepFaceId: face?.id ?? null })}
        >
          Face Blur image
        </Button>
      </aside>
    </div>
  )
}

export default BlurImageEditor