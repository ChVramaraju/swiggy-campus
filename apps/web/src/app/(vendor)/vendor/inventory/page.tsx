"use client";

import { AlertTriangle, Minus, Plus } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { VendorHeader } from "@/features/vendor/vendor-header";
import { formatINR } from "@/lib/utils/format";
import { useCampusStore } from "@/stores/campus-store";

export default function VendorInventoryPage() {
  const activeVendorId = useCampusStore((s) => s.activeVendorId);
  const menuItems = useCampusStore((s) => s.menuItems);
  const adjustMenuStock = useCampusStore((s) => s.adjustMenuStock);
  const updateMenuItem = useCampusStore((s) => s.updateMenuItem);

  const items = menuItems.filter((m) => m.vendorId === activeVendorId);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6">
      <VendorHeader
        title="Inventory &amp; Stock Control"
        subtitle="Setting an item to 0 stock immediately marks it Out of Stock in Student Discovery."
      />

      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-border-subtle bg-surface-subtle/60 text-xs text-ink-muted uppercase">
            <tr>
              <th scope="col" className="px-5 py-3.5">
                Dish
              </th>
              <th scope="col" className="px-5 py-3.5">
                Category
              </th>
              <th scope="col" className="px-5 py-3.5">
                Price
              </th>
              <th scope="col" className="px-5 py-3.5">
                Status
              </th>
              <th scope="col" className="px-5 py-3.5">
                Current Stock
              </th>
              <th scope="col" className="px-5 py-3.5">
                Quick Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle">
            {items.map((item) => {
              const out = item.stock === 0 || !item.available;
              const low = !out && item.stock <= item.lowStockThreshold;
              return (
                <tr key={item.id}>
                  <td className="px-5 py-3.5 font-semibold text-ink-primary">{item.name}</td>
                  <td className="px-5 py-3.5 text-xs text-ink-muted">{item.category}</td>
                  <td className="px-5 py-3.5 font-mono">{formatINR(item.price)}</td>
                  <td className="px-5 py-3.5">
                    {out ? (
                      <Badge variant="error">Out of stock</Badge>
                    ) : low ? (
                      <Badge variant="warning">
                        <AlertTriangle aria-hidden="true" className="size-3" />
                        Low stock
                      </Badge>
                    ) : (
                      <Badge variant="success">Healthy</Badge>
                    )}
                  </td>
                  <td className="px-5 py-3.5 font-mono font-bold">{item.stock}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="secondary"
                        aria-label={`Decrease stock for ${item.name}`}
                        onClick={() => adjustMenuStock(item.id, -5)}
                      >
                        <Minus aria-hidden="true" className="size-3.5" />5
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        aria-label={`Increase stock for ${item.name}`}
                        onClick={() => {
                          adjustMenuStock(item.id, 10);
                          toast.success(`Restocked ${item.name} (+10)`);
                        }}
                      >
                        <Plus aria-hidden="true" className="size-3.5" />
                        10
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateMenuItem(item.id, { stock: 0, available: false })}
                      >
                        Mark Out
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
