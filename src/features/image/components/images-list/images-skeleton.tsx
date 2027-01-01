import { Skeleton } from "@/components/ui/skeleton"

const HEIGHTS = ["h-52", "h-72", "h-44", "h-64", "h-56", "h-80", "h-48", "h-60"]

export const ImagesSkeleton = () => (
  <div className="columns-2 gap-4 sm:columns-3 lg:columns-4">
    {HEIGHTS.map((height, index) => (
      <Skeleton
        key={index}
        className={`mb-4 w-full break-inside-avoid ${height}`}
      />
    ))}
  </div>
)
