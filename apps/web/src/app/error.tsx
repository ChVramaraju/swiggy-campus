"use client";

import { useEffect } from "react";

import { StatusPanel } from "@/components/feedback/status-panel";

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorBoundary({ error, reset }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error("Application boundary error:", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <StatusPanel
        tone="error"
        title="Something went wrong"
        description="An unexpected error interrupted this view. Please try reloading this section."
        actionLabel="Try again"
        onAction={reset}
      />
    </div>
  );
}
