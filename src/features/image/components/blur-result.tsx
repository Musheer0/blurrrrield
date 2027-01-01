"use client"

import { Download, Plus } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"

type BlurResultProps = {
  url: string
  onReset: () => void
}

const getExtension = (type: string) => {
  if (type.includes("png")) return "png"
  if (type.includes("webp")) return "webp"
  if (type.includes("gif")) return "gif"
  return "jpg"
}

const BlurResult = ({ url, onReset }: BlurResultProps) => {
  const [isDownloading, setIsDownloading] = useState(false)

  const handleDownload = async () => {
    setIsDownloading(true)
    try {
      const response = await fetch(url)
      if (!response.ok) throw new Error("Failed to fetch image")

      const blob = await response.blob()
      const objectUrl = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = objectUrl
      link.download = `blurrfield-${Date.now()}.${getExtension(blob.type)}`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(objectUrl)
    } catch {
      window.open(url, "_blank", "noopener,noreferrer")
    } finally {
      setIsDownloading(false)
    }
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-6">
      <div className="flex min-h-0 w-full flex-1 items-center justify-center">
        {/* biome-ignore lint/performance/noImgElement: presigned S3 URL */}
        <img
          src={url}
          alt="Blurred result"
          className="max-h-full max-w-full rounded-2xl object-contain shadow-[0_0_80px_rgb(0_0_0/60%)]"
        />
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <Button onClick={handleDownload} disabled={isDownloading}>
          <Download />
          {isDownloading ? "Downloading..." : "Download"}
        </Button>
        <Button variant="outline" onClick={onReset}>
          <Plus />
          Create another
        </Button>
      </div>
    </div>
  )
}

export default BlurResult
