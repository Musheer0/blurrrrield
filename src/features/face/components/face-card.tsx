"use client";

import { Trash2, UserRound } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import type { FaceWithImageUrl } from "../lib/type";
import { DeleteFaceDialog } from "./delete-face-dialog";

type FaceCardProps = {
  face: FaceWithImageUrl;
};

export function FaceCard({ face }: FaceCardProps) {
  const [imageError, setImageError] = React.useState(false);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground transition-shadow hover:shadow-[0_0_40px_color-mix(in_oklab,var(--foreground)_14%,transparent)]">
      <div className="relative aspect-square w-full overflow-hidden bg-muted">
        {imageError ? (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <UserRound className="size-10" />
          </div>
        ) : (
          // biome-ignore lint/performance/noImgElement: presigned S3 URL
          <img
            src={face.media_url}
            alt={face.face_name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="size-full object-cover"
          />
        )}
        <DeleteFaceDialog face={face}>
          <Button
            type="button"
            variant="secondary"
            size="icon-sm"
            aria-label={`Delete ${face.face_name}`}
            className="absolute top-2 right-2 rounded-full border border-border bg-background/80 transition-opacity hover:text-destructive focus-visible:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100"
          >
            <Trash2 className="size-4" />
          </Button>
        </DeleteFaceDialog>
      </div>
      <div className="truncate absolute bottom-0  left-0 capitalize  px-3 py-2.5  text-lg w-full bg-linear-180 from-transparent to-black font-semibold">
        {face.face_name}
      </div>
    </div>
  );
}