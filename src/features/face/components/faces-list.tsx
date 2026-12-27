"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFaces } from "../hooks";
import { FaceCard } from "./face-card";
import { UploadDialog } from "./upload-dialog";

const SKELETON_KEYS = ["1", "2", "3", "4"];

export function FacesList() {
  const facesQuery = useFaces();
  const faces = facesQuery.data ?? [];

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-medium">Faces</h1>
        <UploadDialog>
          <Button>Add face</Button>
        </UploadDialog>
      </header>

      {facesQuery.isPending ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {SKELETON_KEYS.map((key) => (
            <div
              key={key}
              className="aspect-square animate-pulse rounded-2xl border border-border bg-muted"
            />
          ))}
        </div>
      ) : facesQuery.isError ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-2xl border border-destructive/50 p-8 text-center"
        >
          <p className="text-sm text-destructive">
            {facesQuery.error instanceof Error
              ? facesQuery.error.message
              : "Failed to load faces"}
          </p>
          <Button variant="outline" onClick={() => void facesQuery.refetch()}>
            <RefreshCw />
            Retry
          </Button>
        </div>
      ) : faces.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
          No faces yet. Add one to get started.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {faces.map((face) => (
            <FaceCard key={face.id} face={face} />
          ))}
        </div>
      )}
    </section>
  );
}
