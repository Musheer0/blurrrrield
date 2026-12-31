"use client"

import { useEffect, useState } from "react"

type UploadPreviewProps = {
  file: File
  visible: boolean
}

const UploadPreview = ({ file, visible }: UploadPreviewProps) => {
  const [preview, setPreview] = useState("")

  useEffect(() => {
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  return (
    <div
      aria-hidden={!visible}
      className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center transition-opacity duration-700 ease-out ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      {preview && (
        // biome-ignore lint/performance/noImgElement: local object URL preview
        <img
          src={preview}
          alt="Uploading image"
          className="max-h-[75vh] max-w-[90vw] rounded-2xl object-contain shadow-[0_0_80px_rgb(0_0_0/60%)]"
        />
      )}
    </div>
  )
}

export default UploadPreview
