"use client";

import { Plus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFaces } from "../hooks";
import { FaceCard } from "./face-card";
import FaceEmpty from "./face-empty";
import { UploadDialog } from "./upload-dialog";

const SKELETON_KEYS = ["1", "2", "3", "4"];
const GRID = "grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4";

export function FacesList() {
  const facesQuery = useFaces();
  const faces = facesQuery.data ?? [];

  return (
    <section className="dark mx-auto flex w-full flex-1 flex-col gap-6 bg-background bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-[length:30px_30px] text-foreground">
      {facesQuery.isPending ? (
        <div className={`${GRID} p-6`}>
          {SKELETON_KEYS.map((key) => (
            <div
              key={key}
              className="aspect-square animate-pulse rounded-2xl border border-border bg-muted motion-reduce:animate-none"
            />
          ))}
        </div>
      ) : facesQuery.isError ? (
        <div
          role="alert"
          className="m-6 flex flex-col items-center gap-3 rounded-2xl border border-destructive/50 bg-muted p-8 text-center"
        >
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
        <FaceEmpty />
      ) : (
        <div className="flex flex-col gap-6 p-6">
          <header className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-2xl font-extrabold uppercase leading-tight tracking-tight">
             Your uploaded faces
             
            </h2>
            <UploadDialog>
              <Button className="h-11 rounded-2xl border-b-4 border-b-[color-mix(in_oklab,var(--primary),black_35%)] px-5 font-semibold">
                <Plus />
                Add face
              </Button>
            </UploadDialog>
          </header>
          <div className={GRID}>
            {faces.map((face) => (
              <FaceCard key={face.id} face={face} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}