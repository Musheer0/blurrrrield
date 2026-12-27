import { cn } from 'cn'
import React, { useState } from 'react'
import { UploadDialog } from './upload-dialog'

const images = ['/p1.png', '/p2.webp', '/p3.webp']

// position of each card relative to the centre one
const positions = {
  left: 'z-10 -translate-x-[75%] scale-[0.8] brightness-75',
  center: 'z-20 translate-x-0 scale-100 shadow-[0_0_80px_rgba(255,255,255,0.18)]',
  right: 'z-10 translate-x-[75%] scale-[0.8] brightness-75',
}

type Props = { onUpload?: (files: File[]) => void }

const FaceEmpty = ({ onUpload }: Props) => {
  const [active, setActive] = useState(1)
  const total = images.length
  const move = (step: number) => setActive((a) => (a + step + total) % total)

  return (
    <div className="flex-1 w-full  flex flex-col items-center justify-center overflow-hidden px-4 x bg-[#131517] bg-[radial-gradient(#ffffff14_1px,transparent_1px)] bg-[length:30px_30px] text-white">
      {/* carousel */}
      <div className="relative flex h-64 w-full max-w-3xl items-center justify-center">
        {images.map((img, i) => {
          const offset = (i - active + total) % total
          const pos = offset === 0 ? 'center' : offset === 1 ? 'right' : 'left'
          return (
            <img
              key={img}
              src={img}
              alt=""
              onClick={() => setActive(i)}
              className={cn(
                'absolute h-60 w-[55%] w-60 cursor-pointer border border-white/10 object-cover transition-all duration-500 motion-reduce:transition-none',
                positions[pos]
              )}
            />
          )
        })}
      </div>

      <div className="mt-3 flex gap-2.5">
        {[-1, 1].map((step) => (
          <button
            key={step}
            type="button"
            onClick={() => move(step)}
            aria-label={step < 0 ? 'Previous image' : 'Next image'}
            className="size-10 rounded-full border border-white/10 bg-white/10 text-lg leading-none hover:bg-white/20"
          >
            {step < 0 ? '‹' : '›'}
          </button>
        ))}
      </div>

      <span className="mt-10 rounded-full border border-white/10 bg-white/10 px-4 py-1.5 text-sm font-bold uppercase">
        <span className="mr-2 text-[#e4ff1a]">✦</span>Face blur
      </span>

      <h2 className="mt-7 text-center text-3xl sm:text-4xl font-extrabold uppercase leading-tight tracking-tight">
        Blur every face
        <span className="block text-white/50">except the ones you keep.</span>
      </h2>

      <p className="mt-4 max-w-md text-center text-lg text-white/50">
        Upload images of the faces you want to keep unblurred.
      </p>

      <UploadDialog>
        <label className="mt-8 flex w-full max-w-sm cursor-pointer items-center justify-center gap-3 rounded-2xl border-b-4 border-sky-900 bg-primary py-4 text-lg font-semibold text-black hover:brightness-105 active:translate-y-0.5 active:border-b-2 focus-within:ring-2 focus-within:ring-white">
        <span className="text-2xl leading-none">+</span>
        Upload faces
      
      </label>
      </UploadDialog>
    </div>
  )
}

export default FaceEmpty