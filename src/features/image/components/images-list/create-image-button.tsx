import { Plus } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export const CreateImageButton = ({ className }: { className?: string }) => (
  <Button
    render={
      <Link href="/images/blur">
        <Plus />
        Create
      </Link>
    }
    className={className}
  />
)
