"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Moon, Sun, UtensilsCrossed } from "lucide-react";
import { useTheme } from "next-themes";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/config/site";

const emptySubscribe = () => () => {};

export function SiteHeader() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <header className="sticky top-0 z-30 border-b border-border-subtle bg-surface-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href={siteConfig.routes.home}
          className="inline-flex items-center gap-2.5 rounded-xl py-1 text-ink-primary no-underline"
        >
          <span className="inline-flex size-10 items-center justify-center rounded-xl bg-brand-primary text-brand-primary-foreground shadow-xs">
            <UtensilsCrossed aria-hidden="true" className="size-5" />
          </span>
          <span className="flex flex-col">
            <span className="font-display text-base leading-tight font-bold tracking-tight">
              {siteConfig.name}
            </span>
            <span className="text-xs text-ink-muted">Campus Architecture Foundation</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <Badge variant="warning" className="hidden sm:inline-flex">
            DEMO / FOUNDATION
          </Badge>
          <Button
            variant="secondary"
            size="sm"
            aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            onClick={() => setTheme(isDark ? "light" : "dark")}
          >
            {isDark ? (
              <Sun aria-hidden="true" className="size-4" />
            ) : (
              <Moon aria-hidden="true" className="size-4" />
            )}
            <span className="hidden sm:inline">{isDark ? "Light" : "Dark"}</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
