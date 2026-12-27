"use client";

import { cn } from "cn";
import { Loader2, Upload, X } from "lucide-react";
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
      setValidationError("File exceeds the maximum allowed face size (2 MB)");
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
      <DialogContent className="max-w-sm rounded-3xl">
        <DialogHeader>
          <DialogTitle>Face upload dialog</DialogTitle>
          <DialogDescription>
            Add a name and choose an image (max {MAX_FACE_SIZE} MB).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            placeholder="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={MAX_FACE_NAME_LENGTH}
            disabled={isPending}
            aria-invalid={Boolean(validationError && !file)}
          />

          <div className="relative">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              disabled={isPending}
              onChange={(event) => selectFile(event.target.files?.[0] ?? null)}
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
                "flex min-h-48 w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-3xl border border-dashed border-border p-4 text-center text-muted-foreground transition-colors hover:border-ring hover:text-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50",
              )}
            >
              {previewUrl ? (
                <>
                  {/* biome-ignore lint/performance/noImgElement: local object URL preview */}
                  <img
                    src={previewUrl}
                    alt="Selected face"
                    className="absolute inset-0 size-full object-cover"
                  />
                  <span className="sr-only">{file?.name}</span>
                </>
              ) : (
                <span className="flex flex-col items-center gap-2">
                  <Upload className="size-6" />
                  <span>media</span>
                  <span className="text-xs">Click or drop an image</span>
                </span>
              )}
            </button>
            {previewUrl && !isPending && (
              <button
                type="button"
                aria-label="Remove image"
                onClick={() => {
                  selectFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="absolute top-2 right-2 rounded-full bg-background/80 p-1 text-foreground"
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

          <DialogFooter>
            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={isPending || !name.trim() || !file}
            >
              {isPending ? (
                <>
                  <Loader2 className="animate-spin" />
                  Uploading...
                </>
              ) : (
                "upload"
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
