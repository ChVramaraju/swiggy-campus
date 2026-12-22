import { siteConfig } from "@/lib/config/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-border-subtle bg-surface-subtle/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>{siteConfig.disclaimer}</p>
        <p>Frontend environment ready · Branch: feature/frontend-sanjit</p>
      </div>
    </footer>
  );
}
