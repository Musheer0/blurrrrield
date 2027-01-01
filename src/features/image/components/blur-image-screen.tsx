
"use client"

import { useState } from "react"
import { toast } from "sonner"
import { AlertCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import BlurImageEditor, { BlurOptions } from "./blur-image-editor"
import BlurResult from "./blur-result"
import NoImageScreen from "./no-image-screen"
import UploadPreview from "./upload-preview"
import UploadProgress from "./upload-progress"

import { FaceWithImageUrl } from "@/features/face/lib/type"
import { useFaceBlurImage } from "../hooks/use-face-blur-image"
import { useFaceBlurImageFiltered } from "../hooks/use-face-blur-image-filtered"
import { useImageUploadUrl } from "../hooks/use-image-upload-url"
import { useS3Upload } from "@/hooks/use-s3-upload"
type step  =  
 "UPLOADING"|
 "BLURRING"|
 "EDITING"

const BlurImageScreen = () => {
  const [file, setFile] = useState<File | null>(null)
  const [face, setFace] = useState<FaceWithImageUrl | null>(null)
  const [apiError, setApiError] = useState<string | null>(null)
  const [resultUrl, setResultUrl] = useState<string | null>(null)
  const [step, setStep] = useState<step>("EDITING")
  const { mutate, isPending } = useImageUploadUrl()

  const blur = useFaceBlurImage()
  const blurFiltered = useFaceBlurImageFiltered()

  const {
    upload,
    percentage,
    isPending: isS3Uploading,
    error: s3Error,
    reset: resetUpload,
  } = useS3Upload()

  const isBlurring = blur.isPending || blurFiltered.isPending
  const isLoading = isPending || isS3Uploading || isBlurring
  const uploadError =
    apiError || s3Error || blur.error?.message || blurFiltered.error?.message

  const handleBlur = async (options: BlurOptions) => {
    if (!options.method || !file || isLoading) return

    setApiError(null)
    resetUpload()

    if (!file.type.startsWith("image/")) {
      setApiError("Please select a valid image.")
      return
    }

    mutate(
      {
        file_name: file.name,
        file_size: file.size,
        file_type: file.type,
      },
      {
        onSuccess: async (data) => {
          try {
            // Upload image directly to S3
            await upload(file, data)

            toast.success("Image uploaded successfully!")

            const onSuccess = (result: { url: string }) => {
              toast.success("Image blurred successfully!")
              setResultUrl(result.url)
            }

            const onError = (error: { message?: string }) => {
              const message = error.message || "Image blur failed."
              setApiError(message)
              toast.error(message)
            }

            const input = {
              media_id: data.mediaId,
              blur_method: options.method,
            }

            if (face?.id) {
              blurFiltered.mutate(
                { ...input, face_id: face.id },
                { onSuccess, onError },
              )
            } else {
              blur.mutate(input, { onSuccess, onError })
            }
          } catch (error) {
            toast.error(
              error instanceof Error
                ? error.message
                : "Image upload failed.",
            )
          }
        },

        onError: (error) => {
          setApiError(error.message || "Failed to generate upload URL.")
          toast.error(error.message || "Failed to generate upload URL.")
        },
      },
    )
  }

  const handleReset = () => {
    if (isLoading) return

    setFile(null)
    setFace(null)
    setApiError(null)
    setResultUrl(null)
    resetUpload()
    blur.reset()
    blurFiltered.reset()
  }

  return (
    <main className="relative flex h-screen max-h-dvh w-full flex-col items-center justify-center overflow-hidden overflow-x-hidden bg-[#131517] bg-[radial-gradient(#ffffff14_1px,transparent_1px)] bg-[length:30px_30px] px-4 py-6 text-white">
      {resultUrl ? (
        <BlurResult url={resultUrl} onReset={handleReset} />
      ) : file ? (
        <div className="flex h-full w-full flex-col">
          <div
            aria-hidden={isLoading}
            className={`flex h-full w-full flex-col transition-opacity duration-700 ease-out ${
              isLoading ? "pointer-events-none opacity-0" : "opacity-100"
            }`}
          >
            <BlurImageEditor
            file={file}
            onReset={handleReset}
            face={face}
            onFaceSelect={setFace}
            onBlur={handleBlur}
          />
       

          {/* Upload error */}
          {uploadError && (
            <div
              role="alert"
              className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-red-500/20 bg-red-500/10 p-3"
            >
              <div className="flex items-center gap-2 text-sm text-red-400">
                <AlertCircle className="size-4 shrink-0" />
                <span>{uploadError}</span>
              </div>

              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setApiError(null)
                  resetUpload()
                  blur.reset()
                  blurFiltered.reset()
                }}
              >
                Dismiss
              </Button>
            </div>
          )}
          </div>

          <UploadPreview file={file} visible={isLoading} />

          {isLoading && (
            <UploadProgress
              isPreparing={isPending}
              isUploading={isS3Uploading}
              isBlurring={isBlurring}
              percentage={percentage}
            />
          )}
        </div>
      ) : (
        <NoImageScreen onSelectFile={setFile} />
      )}
    </main>
  )
}

export default BlurImageScreen
