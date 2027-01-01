"use client"

import { Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

type ImagesSearchProps = {
  value: string
  onChange: (value: string) => void
}

export const ImagesSearch = ({ value, onChange }: ImagesSearchProps) => (
  <div className="relative w-full sm:max-w-xs">
    <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
    <Input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="Search images..."
      aria-label="Search images"
      className="rounded-3xl pr-9 pl-9"
    />
    {value && (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Clear search"
        onClick={() => onChange("")}
        className="absolute top-1/2 right-1 size-8 -translate-y-1/2 rounded-full"
      >
        <X className="size-4" />
      </Button>
    )}
  </div>
)
