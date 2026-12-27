"use client";

import { Loader2 } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useDeleteFace } from "../hooks";
import type { FaceWithImageUrl } from "../lib/type";

type DeleteFaceDialogProps = {
  face: FaceWithImageUrl;
  children: React.ReactNode;
};

export function DeleteFaceDialog({ face, children }: DeleteFaceDialogProps) {
  const [open, setOpen] = React.useState(false);
  const deleteFace = useDeleteFace();

  const handleConfirm = async () => {
    try {
      await deleteFace.mutateAsync({ faceId: face.id });
      setOpen(false);
    } catch {
      // Error is displayed inside the dialog.
    }
  };

  const firstChild = React.Children.toArray(children)[0];
  const trigger = React.isValidElement(firstChild) ? (
    <DialogTrigger render={firstChild} />
  ) : (
    <DialogTrigger>{children}</DialogTrigger>
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!deleteFace.isPending) setOpen(next);
      }}
    >
      {trigger}
      <DialogContent className="max-w-sm rounded-3xl">
        <DialogHeader>
          <DialogTitle>Delete {face.face_name}?</DialogTitle>
          <DialogDescription>
            This permanently removes the face and its image. This action cannot
            be undone.
          </DialogDescription>
        </DialogHeader>

        {deleteFace.error && (
          <p role="alert" className="text-sm text-destructive">
            {deleteFace.error instanceof Error
              ? deleteFace.error.message
              : "Failed to delete face"}
          </p>
        )}

        <DialogFooter>
          <DialogClose
            render={
              <Button variant="outline" disabled={deleteFace.isPending} />
            }
          >
            Cancel
          </DialogClose>
          <Button
            type="button"
            variant="destructive"
            disabled={deleteFace.isPending}
            onClick={() => void handleConfirm()}
          >
            {deleteFace.isPending ? (
              <>
                <Loader2 className="animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
