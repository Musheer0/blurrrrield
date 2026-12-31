"use client"

import { useCallback, useRef, useState } from "react"

type S3UploadData = {
  url: string
  key: string
  mediaId: string
  maxSize: number
  contentType: string
}

export function useS3Upload() {
  const [percentage, setPercentage] = useState(0)
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const xhrRef = useRef<XMLHttpRequest | null>(null)

  const upload = useCallback(
    (file: File, data: S3UploadData): Promise<void> => {
      if (xhrRef.current) {
        return Promise.reject(new Error("Upload already in progress"))
      }

      if (file.size > data.maxSize) {
        const message = `File exceeds maximum size of ${data.maxSize} bytes`
        setError(message)
        return Promise.reject(new Error(message))
      }

      setPercentage(0)
      setError(null)
      setIsPending(true)

      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest()
        xhrRef.current = xhr

        const cleanup = () => {
          xhrRef.current = null
          setIsPending(false)
        }

        xhr.open("PUT", data.url)
        xhr.setRequestHeader("Content-Type", data.contentType)

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const progress = Math.round(
              (event.loaded / event.total) * 100,
            )

            setPercentage(progress)
          }
        }

        xhr.onload = () => {
          cleanup()

          if (xhr.status >= 200 && xhr.status < 300) {
            setPercentage(100)
            resolve()
          } else {
            const message = `S3 upload failed (${xhr.status})`
            setError(message)
            reject(new Error(message))
          }
        }

        xhr.onerror = () => {
          cleanup()

          const message = "Network error while uploading image"
          setError(message)
          reject(new Error(message))
        }

        xhr.onabort = () => {
          cleanup()

          const message = "Upload cancelled"
          setError(message)
          reject(new Error(message))
        }

        xhr.send(file)
      })
    },
    [],
  )

  const reset = useCallback(() => {
    setPercentage(0)
    setError(null)
  }, [])

  return {
    upload,
    percentage,
    isPending,
    error,
    reset,
  }
}