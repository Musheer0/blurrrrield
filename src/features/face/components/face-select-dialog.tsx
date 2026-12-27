"use client";

import { cn } from "cn";
import { Check, Plus, RefreshCw, UserRound } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useFaces } from "../hooks";
import type { FaceWithImageUrl } from "../lib/type";
import { UploadDialog } from "./upload-dialog";

type FaceSelectDialogProps = {
  /** currently selected face */
  face?: FaceWithImageUrl | null;
  onFaceSelect: (face: FaceWithImageUrl) => void;
  /** element that opens the dialog */
  children: React.ReactElement;
};

export function FaceSelectDialog({
  face,
  onFaceSelect,
  children,
}: FaceSelectDialogProps) {
  const [open, setOpen] = React.useState(false);
  const facesQuery = useFaces();
  const faces = facesQuery.data ?? [];

  const select = (next: FaceWithImageUrl) => {
    onFaceSelect(next);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={children} />
      <DialogContent className="dark gap-5 rounded-3xl border border-border bg-background p-6 text-foreground sm:max-w-lg">
        <DialogHeader className="items-center text-center">
          <DialogTitle className="text-2xl font-extrabold uppercase leading-tight tracking-tight">
            Select a face
          </DialogTitle>
          <DialogDescription>
            Choose the face you want to keep unblurred.
          </DialogDescription>
        </DialogHeader>

        {facesQuery.isPending ? (
          <div className="grid grid-cols-3 gap-3">
            {["1", "2", "3"].map((key) => (
              <div
                key={key}
                className="aspect-square animate-pulse rounded-2xl bg-muted motion-reduce:animate-none"
              />
            ))}
          </div>
        ) : facesQuery.isError ? (
          <div role="alert" className="flex flex-col items-center gap-3 py-6">
            <p className="text-sm text-destructive">
              {facesQuery.error instanceof Error
                ? facesQuery.error.message
                : "Failed to load faces"}
            </p>
            <Button variant="secondary" onClick={() => void facesQuery.refetch()}>
              <RefreshCw />
              Retry
            </Button>
          </div>
        ) : faces.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No faces yet. Add one to select it.
          </p>
        ) : (
          <div className="grid max-h-[50vh] grid-cols-3 gap-3 overflow-y-auto p-1">
            {faces.map((item) => (
              <FaceOption
                key={item.id}
                face={item}
                selected={item.id === face?.id}
                onSelect={() => select(item)}
              />
            ))}
          </div>
        )}

        <UploadDialog>
          <Button className="h-12 w-full rounded-2xl font-semibold">
            <Plus />
            Add face
          </Button>
        </UploadDialog>
      </DialogContent>
    </Dialog>
  );
}

function FaceOption({
  face,
  selected,
  onSelect,
}: {
  face: FaceWithImageUrl;
  selected: boolean;
  onSelect: () => void;
}) {
  const [imageError, setImageError] = React.useState(false);

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "relative flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-2xl border-2 border-border bg-card text-card-foreground outline-none transition-colors hover:border-input focus-visible:ring-3 focus-visible:ring-ring/50",
        selected && "border-primary hover:border-primary",
      )}
    >
      <span className="flex aspect-square w-full items-center justify-center bg-muted text-muted-foreground">
        {imageError ? (
          <UserRound className="size-8" />
        ) : (
          // biome-ignore lint/performance/noImgElement: presigned S3 URL
          <img
            src={face.media_url}
            alt=""
            loading="lazy"
            onError={() => setImageError(true)}
            className="size-full object-cover"
          />
        )}
      </span>
      {selected && (
        <span className="absolute top-2 right-2 rounded-full bg-primary p-1 text-primary-foreground">
          <Check className="size-3" />
        </span>
      )}
      <span className="w-full truncate px-2 py-2 text-sm font-semibold">
        {face.face_name}
      </span>
    </button>
  );
}