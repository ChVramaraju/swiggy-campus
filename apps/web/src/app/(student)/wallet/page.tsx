"use client";

import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, Plus, Wallet } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatINR, formatRelativeTime } from "@/lib/utils/format";
import { useCampusStore } from "@/stores/campus-store";

export default function WalletPage() {
  const walletBalance = useCampusStore((s) => s.walletBalance);
  const transactions = useCampusStore((s) => s.walletTransactions);
  const topUpWallet = useCampusStore((s) => s.topUpWallet);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div>
        <Badge variant="warning">SIMULATED WALLET · NO REAL MONEY TRANSFERS</Badge>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink-primary">Campus Wallet</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Test fast one-tap demo checkout and group-split cashback using simulated campus credits.
        </p>
      </div>

      <Card className="flex flex-col justify-between gap-6 bg-gradient-to-br from-brand-tint via-surface-card to-surface-subtle p-6 sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary uppercase">
            <Wallet aria-hidden="true" className="size-4" />
            Available Demo Balance
          </span>
          <p className="mt-2 font-display text-4xl font-extrabold text-ink-primary">
            {formatINR(walletBalance)}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Simulated campus balance · resets with Demo Reset
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[200, 500].map((amt) => (
            <Button
              key={amt}
              variant="secondary"
              onClick={() => {
                topUpWallet(amt);
                toast.success(`Added ${formatINR(amt)} simulated credits`);
              }}
            >
              <Plus aria-hidden="true" className="size-4" />
              Add {formatINR(amt)} Demo
            </Button>
          ))}
          <Button asChild>
            <Link href="/loyalty">Rewards &amp; Offers →</Link>
          </Button>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Simulated Transaction Ledger</CardTitle>
          <CardDescription>All entries below are local demo records.</CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-border-subtle">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`inline-flex size-9 items-center justify-center rounded-xl ${
                    tx.type === "credit"
                      ? "bg-status-success-bg text-status-success"
                      : "bg-surface-subtle text-ink-secondary"
                  }`}
                >
                  {tx.type === "credit" ? (
                    <ArrowDownLeft aria-hidden="true" className="size-4" />
                  ) : (
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  )}
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink-primary">{tx.title}</p>
                  <p className="text-xs text-ink-muted">
                    {tx.note} · {formatRelativeTime(tx.timestamp)}
                  </p>
                </div>
              </div>
              <span
                className={`font-mono text-sm font-bold ${
                  tx.type === "credit" ? "text-status-success" : "text-ink-primary"
                }`}
              >
                {tx.type === "credit" ? `+${formatINR(tx.amount)}` : formatINR(tx.amount)}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
