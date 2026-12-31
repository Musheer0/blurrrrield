"use client"

import { X } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import NoImageScreen from "./no-image-screen"
interface props {
    file:File
}
const BlurImageEditor:React.FC<props> = ({file}) => {

  return (
    <main className="flex h-screen max-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-[#131517] bg-[radial-gradient(#ffffff14_1px,transparent_1px)] bg-[length:30px_30px] px-4 py-6 text-white">
    
    </main>
  )
}

export default BlurImageEditor
