import { SearchX } from "lucide-react"

export const ImagesNoResults = ({ query }: { query: string }) => (
  <div className="flex flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-border bg-muted/30 px-6 py-16 text-center">
    <SearchX className="size-6 text-muted-foreground" />
    <p className="text-base font-semibold">No matching images</p>
    <p className="text-sm text-muted-foreground">
      Nothing found for &ldquo;{query}&rdquo;
    </p>
  </div>
)
