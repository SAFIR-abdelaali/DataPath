"use client";
import { TriangleAlert } from "lucide-react";
import { EmptyState } from "@/components/ui/feedback";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <>
      <h1 className="sr-only">Something went wrong</h1>
      <EmptyState
        icon={TriangleAlert}
        title="Something went wrong"
        action={<Button onClick={reset}>Try again</Button>}
      >
        This page failed to load. Trying again usually fixes it.
      </EmptyState>
    </>
  );
}
