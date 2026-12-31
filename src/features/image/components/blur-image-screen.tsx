
"use client"

import { useState } from "react"
import { toast } from "sonner"
import { AlertCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import BlurImageEditor, { BlurOptions } from "./blur-image-editor"
import NoImageScreen from "./no-image-screen"
import UploadPreview from "./upload-preview"
import UploadProgress from "./upload-progress"

import { FaceWithImageUrl } from "@/features/face/lib/type"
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
  const [step, setStep] = useState<step>("EDITING")
  const { mutate, isPending } = useImageUploadUrl()

  const {
    upload,
    percentage,
    isPending: isS3Uploading,
    error: s3Error,
    reset: resetUpload,
  } = useS3Upload()

  const isLoading = isPending || isS3Uploading
  const uploadError = apiError || s3Error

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

            // Continue your blur processing here.
            console.log({
              mediaId: data.mediaId,
              key: data.key,
              maxSize: data.maxSize,
              method: options.method,
              faceId: face?.id ?? null,
            })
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
    resetUpload()
  }

  return (
    <main className="relative flex h-screen max-h-dvh w-full flex-col items-center justify-center overflow-hidden overflow-x-hidden bg-[#131517] bg-[radial-gradient(#ffffff14_1px,transparent_1px)] bg-[length:30px_30px] px-4 py-6 text-white">
      {file ? (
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
