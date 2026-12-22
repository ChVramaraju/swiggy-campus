"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Cpu,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Moon,
  Presentation,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Store,
  Sun,
  User,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DEMO_SCENARIOS } from "@/lib/demo/seed";
import { cn } from "@/lib/utils/cn";
import { formatINR } from "@/lib/utils/format";
import { useCampusStore } from "@/stores/campus-store";
import type { Role } from "@/types/campus";

interface NavItem {
  label: string;
  href: string;
}

const ROLE_NAV: Record<Role, NavItem[]> = {
  student: [
    { label: "Home", href: "/student" },
    { label: "AI Assistant", href: "/assistant" },
    { label: "Discover", href: "/discover" },
    { label: "Matching", href: "/matching" },
    { label: "Group Order", href: "/group-order" },
    { label: "Tracking", href: "/tracking" },
    { label: "Campus Pulse", href: "/campus#pulse" },
    { label: "Rewards", href: "/loyalty" },
  ],
  vendor: [
    { label: "Overview", href: "/vendor" },
    { label: "Orders", href: "/vendor/orders" },
    { label: "Menu", href: "/vendor/menu" },
    { label: "Inventory", href: "/vendor/inventory" },
    { label: "Analytics", href: "/vendor/analytics" },
    { label: "Offers", href: "/vendor/offers" },
  ],
  admin: [
    { label: "Overview", href: "/admin" },
    { label: "Campus & Modes", href: "/admin/campus" },
    { label: "Vendors", href: "/admin/vendors" },
    { label: "Policies", href: "/admin/policies" },
    { label: "Analytics", href: "/admin/analytics" },
    { label: "Users & Safety", href: "/admin/users" },
    { label: "Reports", href: "/admin/reports" },
  ],
};

const ROLE_DEFAULT_ROUTE: Record<Role, string> = {
  student: "/student",
  vendor: "/vendor",
  admin: "/admin",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const activeRole = useCampusStore((s) => s.activeRole);
  const setRole = useCampusStore((s) => s.setRole);
  const campuses = useCampusStore((s) => s.campuses);
  const selectedCampusId = useCampusStore((s) => s.selectedCampusId);
  const selectedZoneId = useCampusStore((s) => s.selectedZoneId);
  const cart = useCampusStore((s) => s.cart);
  const notifications = useCampusStore((s) => s.notifications);
  const activeDemoScenarioId = useCampusStore((s) => s.activeDemoScenarioId);
  const activeDemoStepIndex = useCampusStore((s) => s.activeDemoStepIndex);
  const setDemoStep = useCampusStore((s) => s.setDemoStep);
  const exitDemoScenario = useCampusStore((s) => s.exitDemoScenario);
  const presentationMode = useCampusStore((s) => s.presentationMode);
  const togglePresentationMode = useCampusStore((s) => s.togglePresentationMode);
  const resetDemoData = useCampusStore((s) => s.resetDemoData);

  const campus = campuses.find((c) => c.id === selectedCampusId) ?? campuses[0]!;
  const zone = campus.zones.find((z) => z.id === selectedZoneId) ?? campus.zones[0];
  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  const effectiveRole: Role = pathname.startsWith("/vendor")
    ? "vendor"
    : pathname.startsWith("/admin")
      ? "admin"
      : activeRole;

  const navItems = ROLE_NAV[effectiveRole];
  const isDark = mounted && resolvedTheme === "dark";

  const activeScenario = DEMO_SCENARIOS.find((s) => s.id === activeDemoScenarioId);
  const currentStep = activeScenario?.steps[activeDemoStepIndex];

  const handleRoleSwitch = (nextRole: Role) => {
    setRole(nextRole);
    router.push(ROLE_DEFAULT_ROUTE[nextRole]);
    setMobileOpen(false);
  };

  return (
    <div className="flex min-h-dvh flex-col bg-surface-canvas text-ink-primary">
      <a
        href="#main-content"
        className="visually-hidden fixed top-3 left-3 z-50 rounded-xl bg-brand-primary px-4 py-2 text-sm font-semibold text-brand-primary-foreground shadow-md"
      >
        Skip to main content
      </a>

      {/* Top Ecosystem Header */}
      <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface-canvas/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6">
          <div className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl py-1 text-ink-primary no-underline sm:gap-2.5"
            >
              <span className="inline-flex size-8 items-center justify-center rounded-xl bg-brand-primary text-brand-primary-foreground shadow-xs sm:size-9">
                <UtensilsCrossed aria-hidden="true" className="size-4 sm:size-4.5" />
              </span>
              <span className="flex flex-col">
                <span className="font-display text-sm leading-tight font-bold tracking-tight whitespace-nowrap sm:text-base">
                  Swiggy Campus
                </span>
                <span className="hidden text-[11px] text-ink-muted sm:block">
                  {campus.shortName} · {zone?.name ?? "Campus"} (
                  {campus.operatingMode.toUpperCase()})
                </span>
              </span>
            </Link>

            {!presentationMode ? (
              <Badge variant="warning" className="hidden whitespace-nowrap 2xl:inline-flex">
                DEMO PROTOTYPE
              </Badge>
            ) : null}
          </div>

          {/* Role Switcher */}
          <div
            role="group"
            aria-label="Demo role switcher"
            className="hidden items-center gap-1 rounded-xl border border-border-subtle bg-surface-subtle p-1 md:inline-flex"
          >
            {(
              [
                { id: "student", label: "Student", icon: GraduationCap },
                { id: "vendor", label: "Vendor", icon: Store },
                { id: "admin", label: "Admin", icon: LayoutDashboard },
              ] as const
            ).map((r) => {
              const Icon = r.icon;
              const active = pathname !== "/integrations" && effectiveRole === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleRoleSwitch(r.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors",
                    active
                      ? "bg-surface-card text-brand-primary shadow-xs"
                      : "text-ink-muted hover:text-ink-primary"
                  )}
                >
                  <Icon aria-hidden="true" className="size-3.5" />
                  {r.label}
                </button>
              );
            })}
            <Link
              href="/integrations"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap no-underline transition-colors",
                pathname === "/integrations"
                  ? "bg-surface-card text-brand-primary shadow-xs"
                  : "text-ink-muted hover:text-ink-primary"
              )}
            >
              <Cpu aria-hidden="true" className="size-3.5" />
              MCP Console
            </Link>
          </div>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              href="/checkout"
              aria-label={`Cart with ${cartCount} items`}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-border-subtle bg-surface-card px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap text-ink-primary no-underline transition-colors hover:border-brand-primary sm:min-h-10 sm:gap-2 sm:px-3"
            >
              <ShoppingBag aria-hidden="true" className="size-4 text-brand-primary" />
              <span>{cartCount}</span>
              {cartSubtotal > 0 ? (
                <span className="hidden text-ink-muted xl:inline">· {formatINR(cartSubtotal)}</span>
              ) : null}
            </Link>

            <Link
              href="/notifications"
              aria-label={`Notifications (${unreadNotifs} unread)`}
              className="relative inline-flex size-9 items-center justify-center rounded-xl border border-border-subtle bg-surface-card text-ink-primary no-underline hover:border-border-strong sm:size-10"
            >
              <Bell aria-hidden="true" className="size-4" />
              {unreadNotifs > 0 ? (
                <span className="absolute -top-1 -right-1 inline-flex min-w-4.5 items-center justify-center rounded-full bg-brand-primary px-1 text-[10px] font-bold text-white">
                  {unreadNotifs}
                </span>
              ) : null}
            </Link>

            {!presentationMode ? (
              <>
                <Link
                  href="/demo"
                  className="hidden items-center gap-1.5 rounded-xl border border-brand-primary/30 bg-brand-tint px-3 py-2 text-xs font-semibold whitespace-nowrap text-brand-primary no-underline hover:bg-brand-primary/15 lg:inline-flex"
                >
                  <Sparkles aria-hidden="true" className="size-3.5" />
                  Guided Demo
                </Link>

                <button
                  type="button"
                  title="Presentation mode (hide extra demo controls)"
                  aria-label="Toggle presentation mode"
                  onClick={togglePresentationMode}
                  className="hidden size-10 items-center justify-center rounded-xl border border-border-subtle bg-surface-card text-ink-muted hover:text-ink-primary lg:inline-flex"
                >
                  <Presentation aria-hidden="true" className="size-4" />
                </button>
              </>
            ) : (
              <button
                type="button"
                aria-label="Exit presentation mode"
                onClick={togglePresentationMode}
                className="inline-flex min-h-9 items-center gap-1 rounded-xl border border-border-subtle bg-surface-card px-2.5 text-xs font-semibold text-ink-muted hover:text-ink-primary"
              >
                <Presentation aria-hidden="true" className="size-3.5" />
                Show Controls
              </button>
            )}

            <button
              type="button"
              aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="inline-flex size-9 items-center justify-center rounded-xl border border-border-subtle bg-surface-card text-ink-primary hover:border-border-strong sm:size-10"
            >
              {isDark ? (
                <Sun aria-hidden="true" className="size-4" />
              ) : (
                <Moon aria-hidden="true" className="size-4" />
              )}
            </button>

            <Link
              href="/profile"
              aria-label="Profile and wallet"
              className="hidden size-10 items-center justify-center rounded-xl border border-border-subtle bg-surface-card text-ink-primary no-underline hover:border-border-strong sm:inline-flex"
            >
              <User aria-hidden="true" className="size-4" />
            </Link>

            <button
              type="button"
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setMobileOpen((v) => !v)}
              className="inline-flex size-9 items-center justify-center rounded-xl border border-border-subtle bg-surface-card text-ink-primary sm:size-10 md:hidden"
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Contextual Portal Sub-navigation */}
        <nav
          aria-label="Portal navigation"
          className="hidden border-t border-border-subtle/70 bg-surface-card/60 md:block"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1.5 sm:px-6">
            <ul className="flex items-center gap-1 overflow-x-auto">
              {navItems.map((item) => {
                const baseHref = item.href.split("#")[0]!;
                const active =
                  pathname === baseHref ||
                  (baseHref !== "/vendor" &&
                    baseHref !== "/admin" &&
                    baseHref !== "/student" &&
                    pathname.startsWith(baseHref));
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "inline-flex rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap no-underline transition-colors",
                        active
                          ? "bg-brand-tint text-brand-primary"
                          : "text-ink-secondary hover:bg-surface-subtle hover:text-ink-primary"
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            {!presentationMode ? (
              <div className="flex shrink-0 items-center gap-2 text-xs">
                <Link
                  href="/campus"
                  className="font-medium text-ink-muted hover:text-brand-primary"
                >
                  Change Campus
                </Link>
                <span className="text-border-strong">·</span>
                <button
                  type="button"
                  onClick={() => {
                    resetDemoData();
                    toast.success("Demo data reset to clean baseline");
                  }}
                  className="inline-flex items-center gap-1 font-medium text-ink-muted hover:text-brand-primary"
                >
                  <RotateCcw aria-hidden="true" className="size-3" />
                  Reset Demo
                </button>
              </div>
            ) : null}
          </div>
        </nav>

        {/* Mobile Menu */}
        {mobileOpen ? (
          <div className="border-t border-border-subtle bg-surface-card px-4 py-4 md:hidden">
            <div className="mb-3 grid grid-cols-3 gap-1.5">
              {(["student", "vendor", "admin"] as const).map((r) => (
                <Button
                  key={r}
                  size="sm"
                  variant={effectiveRole === r ? "primary" : "secondary"}
                  onClick={() => handleRoleSwitch(r)}
                >
                  {r.toUpperCase()}
                </Button>
              ))}
            </div>
            <ul className="grid grid-cols-2 gap-1.5">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg bg-surface-subtle px-3 py-2 text-xs font-semibold text-ink-primary no-underline"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/integrations"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg bg-surface-subtle px-3 py-2 text-xs font-semibold text-ink-primary no-underline"
                >
                  MCP Console
                </Link>
              </li>
              <li>
                <Link
                  href="/demo"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg bg-brand-tint px-3 py-2 text-xs font-semibold text-brand-primary no-underline"
                >
                  Guided Demo
                </Link>
              </li>
            </ul>
          </div>
        ) : null}
      </header>

      {/* Main Content */}
      <main id="main-content" tabIndex={-1} className="flex-1">
        {children}
      </main>

      {/* Guided Demo Floating Bar (only active when user starts a scenario) */}
      {activeScenario && currentStep ? (
        <aside
          aria-label="Guided demo controller"
          className="sticky bottom-3 z-40 mx-auto w-[min(96%,56rem)] rounded-2xl border border-brand-primary/35 bg-surface-card/95 p-3.5 shadow-lg backdrop-blur-md"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="accent" className="px-2 py-0.5 text-[10px]">
                  {activeScenario.code} · Step {activeDemoStepIndex + 1}/
                  {activeScenario.steps.length}
                </Badge>
                <span className="truncate font-display text-sm font-bold text-ink-primary">
                  {currentStep.title}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                {currentStep.description}{" "}
                <span className="font-medium text-ink-secondary">Hint: {currentStep.hint}</span>
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                disabled={activeDemoStepIndex === 0}
                onClick={() => {
                  const prev = activeDemoStepIndex - 1;
                  setDemoStep(prev);
                  const target = activeScenario.steps[prev];
                  if (target) router.push(target.route);
                }}
              >
                <ChevronLeft aria-hidden="true" className="size-4" />
                Prev
              </Button>
              {activeDemoStepIndex < activeScenario.steps.length - 1 ? (
                <Button
                  size="sm"
                  onClick={() => {
                    const next = activeDemoStepIndex + 1;
                    setDemoStep(next);
                    const target = activeScenario.steps[next];
                    if (target) router.push(target.route);
                  }}
                >
                  Next
                  <ChevronRight aria-hidden="true" className="size-4" />
                </Button>
              ) : (
                <Button size="sm" onClick={exitDemoScenario}>
                  Finish
                </Button>
              )}
              <Button
                size="sm"
                variant="ghost"
                aria-label="Exit guided demo"
                onClick={exitDemoScenario}
              >
                <X aria-hidden="true" className="size-4" />
              </Button>
            </div>
          </div>
        </aside>
      ) : null}

      <footer className="border-t border-border-subtle bg-surface-subtle/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            Swiggy Campus — Hackathon prototype concept (not an official Swiggy production service).
            Simulated adapters &amp; demo fixtures are clearly labelled.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/demo" className="font-medium text-ink-secondary hover:text-brand-primary">
              Demo Scenarios
            </Link>
            <Link
              href="/integrations"
              className="font-medium text-ink-secondary hover:text-brand-primary"
            >
              Integration Console
            </Link>
            <Link
              href="/campus"
              className="font-medium text-ink-secondary hover:text-brand-primary"
            >
              Campus Selector
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
