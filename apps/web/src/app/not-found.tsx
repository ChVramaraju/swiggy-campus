import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { siteConfig } from "@/lib/config/site";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <Card className="mx-auto max-w-xl text-center">
        <div className="flex flex-col items-center gap-3">
          <span className="font-mono text-xs font-semibold tracking-widest text-brand-primary uppercase">
            404 · Not Found
          </span>
          <h1 className="font-display text-2xl font-bold text-ink-primary">
            This campus route is not active yet
          </h1>
          <p className="max-w-prose text-sm text-ink-muted">
            The repository is currently in the architecture and environment foundation phase. Return
            to the main foundation view to continue.
          </p>
          <Button asChild className="mt-2">
            <Link href={siteConfig.routes.home}>Back to home</Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
