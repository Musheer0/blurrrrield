"use client"

import { Download, Plus } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { downloadImage } from "../lib/download-image"

type BlurResultProps = {
  url: string
  onReset: () => void
}

const BlurResult = ({ url, onReset }: BlurResultProps) => {
  const [isDownloading, setIsDownloading] = useState(false)

  const handleDownload = async () => {
    setIsDownloading(true)
    try {
      await downloadImage(url)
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
