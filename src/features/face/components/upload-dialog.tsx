"use client";

import { cn } from "cn";
import { Loader2, Plus, X } from "lucide-react";
import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { MAX_FACE_SIZE } from "@/lib/constants";
import { useUploadFace } from "../hooks";

const MAX_FACE_SIZE_BYTES = MAX_FACE_SIZE * 1024 * 1024;
const MAX_FACE_NAME_LENGTH = 50;

type UploadResult = {
  faceId: string;
  mediaId: string;
  key: string;
  url: string;
};

type UploadDialogProps = Omit<
  React.ComponentProps<typeof Dialog>,
  "children" | "onOpenChange"
> & {
  children?: React.ReactNode;
  onOpenChange?: (open: boolean) => void;
  onUploaded?: (result: UploadResult) => void;
};

type UploadDialogTriggerProps = React.ComponentProps<typeof DialogTrigger> & {
  children: React.ReactElement | string;
};

export function UploadDialogTrigger({
  children,
  ...props
}: UploadDialogTriggerProps) {
  if (React.isValidElement(children)) {
    return <DialogTrigger render={children} {...props} />;
  }
  return <DialogTrigger {...props}>{children}</DialogTrigger>;
}

function UploadDialogRoot({
  onUploaded,
  open: controlledOpen,
  onOpenChange,
  children,
  ...props
}: UploadDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const [name, setName] = React.useState("");
  const [file, setFile] = React.useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [validationError, setValidationError] = React.useState<string | null>(
    null,
  );
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const {
    mutateAsync: uploadFace,
    isPending,
    error: uploadError,
    reset: resetUpload,
  } = useUploadFace();

  React.useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const reset = React.useCallback(() => {
    setName("");
    setFile(null);
    setValidationError(null);
    resetUpload();
  }, [resetUpload]);

  const setOpen = (next: boolean) => {
    if (!isControlled) setUncontrolledOpen(next);
    onOpenChange?.(next);
    if (!next && !isPending) reset();
  };

  const selectFile = (selected: File | null) => {
    setValidationError(null);
    if (!selected) {
      setFile(null);
      return;
    }
    if (!selected.type.startsWith("image/")) {
      setValidationError("Only image files are allowed for faces");
      setFile(null);
      return;
    }
    if (selected.size > MAX_FACE_SIZE_BYTES) {
      setValidationError(
        `File exceeds the maximum allowed face size (${MAX_FACE_SIZE} MB)`,
      );
      setFile(null);
      return;
    }
    setFile(selected);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);

    const trimmed = name.trim();
    if (!trimmed || trimmed.length > MAX_FACE_NAME_LENGTH) {
      setValidationError(
        `Face name must be 1-${MAX_FACE_NAME_LENGTH} characters`,
      );
      return;
    }
    if (!file) {
      setValidationError("Select an image to upload");
      return;
    }

    try {
      const result = await uploadFace({
        face_name: trimmed,
        file,
      });
      onUploaded?.(result);
      reset();
      setOpen(false);
    } catch {
      // surfaced via uploadFace.error
    }
  };

  const errorMessage =
    validationError ??
    (uploadError instanceof Error
      ? uploadError.message
      : uploadError
        ? "Upload failed"
        : null);

  const childrenArray = React.Children.toArray(children);
  const hasExplicitTrigger = childrenArray.some(
    (child) =>
      React.isValidElement(child) &&
      (child.type === DialogTrigger || child.type === UploadDialogTrigger),
  );
  const renderedChildren = hasExplicitTrigger
    ? children
    : childrenArray.map((child, index) => {
        if (index !== 0) return child;
        return React.isValidElement(child) ? (
          <DialogTrigger key={child.key} render={child} />
        ) : (
          <DialogTrigger key="upload-dialog-trigger">{child}</DialogTrigger>
        );
      });

  return (
    <Dialog open={open} onOpenChange={setOpen} {...props}>
      {renderedChildren}
      <DialogContent className="dark max-w-sm gap-5 rounded-3xl border border-border bg-background bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-[length:24px_24px] p-6 text-foreground shadow-[0_0_80px_color-mix(in_oklab,var(--foreground)_12%,transparent)]">
        <DialogHeader className="items-center text-center">
          <DialogTitle className="text-2xl font-extrabold uppercase leading-tight tracking-tight">
            Keep a face
            <span className="block text-muted-foreground">unblurred.</span>
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Add a name and choose an image (max {MAX_FACE_SIZE} MB).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            placeholder="Name"
            aria-label="Face name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={MAX_FACE_NAME_LENGTH}
            disabled={isPending}
            aria-invalid={Boolean(validationError && !name.trim())}
            className="h-11 rounded-xl border-border bg-muted px-4 text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/30"
          />

          <div className="relative">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              disabled={isPending}
              onChange={(event) => {
                selectFile(event.target.files?.[0] ?? null);
                event.target.value = "";
              }}
            />
            <button
              type="button"
              disabled={isPending}
              aria-label="Select face image"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                if (!isPending) selectFile(event.dataTransfer.files[0] ?? null);
              }}
              className={cn(
                "flex min-h-52 w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-input bg-muted p-4 text-center text-muted-foreground transition-colors hover:border-ring hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50",
              )}
            >
              {previewUrl ? (
                <>
                  {/* biome-ignore lint/performance/noImgElement: local object URL preview */}
                  <img
                    src={previewUrl}
                    alt="Selected face"
                    className="absolute inset-0 size-full rounded-2xl object-cover"
                  />
                  <span className="sr-only">{file?.name}</span>
                </>
              ) : (
                <span className="flex flex-col items-center gap-2">
                  <span className="rounded-full border border-border bg-secondary p-3 text-primary">
                    <Plus className="size-6" />
                  </span>
                  <span className="font-semibold text-foreground">Upload media</span>
                  <span className="text-xs">Click or drop an image</span>
                </span>
              )}
            </button>
            {previewUrl && !isPending && (
              <button
                type="button"
                aria-label="Remove image"
                onClick={() => selectFile(null)}
                className="absolute top-2 right-2 rounded-full border border-border bg-background/70 p-1.5 text-foreground hover:bg-background"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          {errorMessage && (
            <p role="alert" className="text-sm text-destructive">
              {errorMessage}
            </p>
          )}

          <DialogFooter className="m-0 border-0 bg-transparent p-0">
            <Button
              type="submit"
              size="lg"
              disabled={isPending || !name.trim() || !file}
              className="h-12 w-full rounded-2xl border-b-4 border-b-[color-mix(in_oklab,var(--primary),black_35%)] bg-primary text-base font-semibold text-primary-foreground hover:bg-primary hover:brightness-105"
            >
              {isPending ? (
                <>
                  <Loader2 className="animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Plus />
                  Upload face
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export const UploadDialog = Object.assign(UploadDialogRoot, {
  Trigger: UploadDialogTrigger,
});