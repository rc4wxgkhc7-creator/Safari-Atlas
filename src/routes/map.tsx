import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { LodgeMap } from "@/components/LodgeMap";
import { LodgeSheet } from "@/components/LodgeSheet";
import { SEED_LODGES, type Lodge } from "@/lib/lodges";

export const Route = createFileRoute("/map")({
  component: MapPage,
});

function MapPage() {
  const [selected, setSelected] = useState<Lodge | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <AppShell>
      <div className="relative flex-1">
        <LodgeMap
          lodges={SEED_LODGES}
          onSelect={(lodge) => {
            setSelected(lodge);
            setOpen(true);
          }}
        />
      </div>
      <LodgeSheet lodge={selected} open={open} onOpenChange={setOpen} />
    </AppShell>
  );
}
