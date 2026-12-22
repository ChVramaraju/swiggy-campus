"use client";

import Image from "next/image";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DietaryDot } from "@/components/ui/dietary-dot";
import { Input, Select } from "@/components/ui/input";
import { VendorHeader } from "@/features/vendor/vendor-header";
import { formatINR } from "@/lib/utils/format";
import { useCampusStore } from "@/stores/campus-store";
import type { DietaryType, DishCategory } from "@/types/campus";

export default function VendorMenuPage() {
  const activeVendorId = useCampusStore((s) => s.activeVendorId);
  const menuItems = useCampusStore((s) => s.menuItems);
  const addMenuItem = useCampusStore((s) => s.addMenuItem);
  const updateMenuItem = useCampusStore((s) => s.updateMenuItem);
  const deleteMenuItem = useCampusStore((s) => s.deleteMenuItem);

  const vendorItems = menuItems.filter((m) => m.vendorId === activeVendorId);

  const [name, setName] = useState("");
  const [price, setPrice] = useState(119);
  const [prepMins, setPrepMins] = useState(12);
  const [category, setCategory] = useState<DishCategory>("Biryani");
  const [dietary, setDietary] = useState<DietaryType>("veg");
  const [description, setDescription] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addMenuItem({
      vendorId: activeVendorId,
      name: name.trim(),
      description: description.trim() || "Freshly prepared campus kitchen special.",
      category,
      price,
      dietary,
      image: "/images/dish-paneer-biryani.jpg",
      prepMins,
      stock: 25,
      lowStockThreshold: 5,
      available: true,
    });
    setName("");
    setDescription("");
    toast.success("New dish added to vendor menu & student discovery");
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6">
      <VendorHeader
        title="Menu Management"
        subtitle="Add, edit pricing, or toggle availability. Changes reflect immediately in Student Discovery."
      />

      <Card>
        <CardHeader>
          <CardTitle>Add New Dish (DEMO)</CardTitle>
          <CardDescription>
            Create a dish directly under the selected vendor kitchen.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid gap-3 sm:grid-cols-6">
            <Input
              className="sm:col-span-2"
              aria-label="Dish name"
              placeholder="e.g. Millet Curd Rice Bowl"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Select
              aria-label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as DishCategory)}
            >
              <option value="Biryani">Biryani</option>
              <option value="South Indian">South Indian</option>
              <option value="Thalis & Bowls">Thalis &amp; Bowls</option>
              <option value="Snacks">Snacks</option>
              <option value="Beverages">Beverages</option>
              <option value="Healthy">Healthy</option>
            </Select>
            <Select
              aria-label="Dietary type"
              value={dietary}
              onChange={(e) => setDietary(e.target.value as DietaryType)}
            >
              <option value="veg">Veg</option>
              <option value="vegan">Vegan</option>
              <option value="non_veg">Non-Veg</option>
            </Select>
            <Input
              type="number"
              min={20}
              max={999}
              aria-label="Price in INR"
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
            />
            <Button type="submit">
              <Plus aria-hidden="true" className="size-4" />
              Add Dish
            </Button>
            <Input
              className="sm:col-span-4"
              aria-label="Description"
              placeholder="Short appetizing description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <Input
              className="sm:col-span-2"
              type="number"
              min={3}
              max={45}
              aria-label="Prep minutes"
              value={prepMins}
              onChange={(e) => setPrepMins(Number(e.target.value))}
              placeholder="Prep mins"
            />
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {vendorItems.map((item) => (
          <Card key={item.id} className="flex gap-4 p-4">
            <div className="relative size-24 shrink-0 overflow-hidden rounded-xl">
              <Image src={item.image} alt={item.name} fill sizes="96px" className="object-cover" />
            </div>
            <div className="flex flex-1 flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <DietaryDot dietary={item.dietary} />
                    <h2 className="font-display text-base font-bold text-ink-primary">
                      {item.name}
                    </h2>
                  </div>
                  <Badge variant={item.available ? "success" : "error"}>
                    {item.available ? "Available" : "Hidden"}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-ink-muted">
                  {item.category} · {item.prepMins} min · Stock: {item.stock}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-display text-base font-bold text-ink-primary">
                    {formatINR(item.price)}
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      updateMenuItem(item.id, { price: item.price + 10 });
                      toast.success(`Updated price for ${item.name}`);
                    }}
                  >
                    +₹10
                  </Button>
                </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => updateMenuItem(item.id, { available: !item.available })}
                  >
                    {item.available ? "Mark Unavailable" : "Enable"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Delete ${item.name}`}
                    onClick={() => {
                      deleteMenuItem(item.id);
                      toast.info(`Removed ${item.name} from demo menu`);
                    }}
                  >
                    <Trash2 aria-hidden="true" className="size-4 text-status-error" />
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
