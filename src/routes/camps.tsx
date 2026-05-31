import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { CalendarDays, Plus, Star, Tent, Users } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";
import { RequireAuth } from "@/components/RequireAuth";
import { StarRating } from "@/components/StarRating";
import { SEED_LODGES } from "@/lib/lodges";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export const Route = createFileRoute("/camps")({
  component: () => (
    <RequireAuth>
      <CampsPage />
    </RequireAuth>
  ),
});

// The visits row shape we care about. The generated Database type is permissive
// (no tables declared), so we read/write through a loosely-typed client.
type Visit = {
  id: string;
  lodge_id: string;
  start_date: string | null;
  end_date: string | null;
  companions: string | null;
  rating_overall: number | null;
  rating_food: number | null;
  rating_guiding: number | null;
  rating_wildlife: number | null;
  rating_value: number | null;
  notes: string | null;
  would_return: boolean | null;
  created_at: string;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

const lodgeName = (id: string) => SEED_LODGES.find((l) => l.id === id)?.name ?? "Unknown camp";
const lodgeRegion = (id: string) =>
  SEED_LODGES.find((l) => l.id === id) &&
  `${SEED_LODGES.find((l) => l.id === id)!.reserve} · ${SEED_LODGES.find((l) => l.id === id)!.country}`;

function dateRange(start: string | null, end: string | null) {
  if (!start && !end) return null;
  const fmt = (d: string) => format(new Date(d), "d MMM yyyy");
  if (start && end && start !== end) return `${fmt(start)} – ${fmt(end)}`;
  return fmt((start ?? end)!);
}

function CampsPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);

  const visitsQuery = useQuery({
    queryKey: ["visits", user?.id],
    enabled: Boolean(user),
    queryFn: async (): Promise<Visit[]> => {
      const { data, error } = await db
        .from("visits")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Visit[];
    },
  });

  const visits = visitsQuery.data ?? [];
  const count = visits.length;

  return (
    <AppShell>
      <div className="flex flex-1 flex-col overflow-y-auto">
        <header className="flex items-start justify-between gap-3 border-b border-border bg-card/60 px-6 py-5">
          <div>
            <h1 className="font-serif text-3xl text-primary">My Camps</h1>
            <p className="mt-1 text-sm italic text-muted-foreground">
              {count === 0
                ? "Your journal awaits."
                : `${count} ${count === 1 ? "stay" : "stays"} logged`}
            </p>
          </div>
          <Button size="sm" onClick={() => setOpen(true)} className="gap-1.5">
            <Plus className="h-4 w-4" /> Add a stay
          </Button>
        </header>

        <div className="flex-1 px-4 py-4">
          {visitsQuery.isLoading ? (
            <p className="px-2 py-10 text-center text-sm text-muted-foreground">
              Gathering your stays…
            </p>
          ) : count === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-16 text-center">
              <Tent className="h-9 w-9 text-primary/40" />
              <p className="font-serif text-xl text-primary">No camps logged yet.</p>
              <p className="max-w-xs text-sm text-muted-foreground">
                Add your first stay and begin your field journal.
              </p>
              <Button onClick={() => setOpen(true)} className="mt-2 gap-1.5">
                <Plus className="h-4 w-4" /> Add a stay
              </Button>
            </div>
          ) : (
            <ul className="flex flex-col gap-3">
              {visits.map((v) => {
                const range = dateRange(v.start_date, v.end_date);
                return (
                  <li
                    key={v.id}
                    className="rounded-lg border border-border bg-card/60 px-4 py-3 shadow-soft"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <h2 className="font-serif text-lg text-primary">{lodgeName(v.lodge_id)}</h2>
                      {v.rating_overall != null && (
                        <span className="flex flex-none items-center gap-1 text-sm text-ochre">
                          <Star className="h-3.5 w-3.5 fill-ochre" />
                          {v.rating_overall}
                        </span>
                      )}
                    </div>
                    {lodgeRegion(v.lodge_id) && (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {lodgeRegion(v.lodge_id)}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      {range && (
                        <span className="flex items-center gap-1">
                          <CalendarDays className="h-3.5 w-3.5" /> {range}
                        </span>
                      )}
                      {v.companions && (
                        <span className="flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" /> {v.companions}
                        </span>
                      )}
                    </div>
                    {v.would_return && (
                      <p className="mt-2 inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                        Would return
                      </p>
                    )}
                    {v.notes && (
                      <p className="mt-2 line-clamp-3 text-sm italic leading-relaxed text-foreground/80">
                        {v.notes}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <AddStaySheet
        open={open}
        onOpenChange={setOpen}
        onSaved={() => {
          qc.invalidateQueries({ queryKey: ["visits", user?.id] });
          setOpen(false);
        }}
      />
    </AppShell>
  );
}

function AddStaySheet({
  open,
  onOpenChange,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSaved: () => void;
}) {
  const { user } = useAuth();
  const [lodgeId, setLodgeId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [companions, setCompanions] = useState("");
  const [ratingOverall, setRatingOverall] = useState<number | null>(null);
  const [ratingFood, setRatingFood] = useState<number | null>(null);
  const [ratingGuiding, setRatingGuiding] = useState<number | null>(null);
  const [ratingWildlife, setRatingWildlife] = useState<number | null>(null);
  const [ratingValue, setRatingValue] = useState<number | null>(null);
  const [wouldReturn, setWouldReturn] = useState(false);
  const [notes, setNotes] = useState("");

  const lodges = useMemo(
    () => [...SEED_LODGES].sort((a, b) => a.name.localeCompare(b.name)),
    [],
  );

  const reset = () => {
    setLodgeId("");
    setStartDate("");
    setEndDate("");
    setCompanions("");
    setRatingOverall(null);
    setRatingFood(null);
    setRatingGuiding(null);
    setRatingWildlife(null);
    setRatingValue(null);
    setWouldReturn(false);
    setNotes("");
  };

  const mutation = useMutation({
    mutationFn: async () => {
      const { error } = await db.from("visits").insert({
        user_id: user!.id,
        lodge_id: lodgeId,
        start_date: startDate || null,
        end_date: endDate || null,
        companions: companions || null,
        rating_overall: ratingOverall,
        rating_food: ratingFood,
        rating_guiding: ratingGuiding,
        rating_wildlife: ratingWildlife,
        rating_value: ratingValue,
        would_return: wouldReturn,
        notes: notes || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Stay logged.");
      reset();
      onSaved();
    },
    onError: (err: unknown) => {
      toast.error(err instanceof Error ? err.message : "Could not save your stay.");
    },
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!lodgeId) {
      toast.error("Choose a camp first.");
      return;
    }
    mutation.mutate();
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="z-[1000] max-h-[92dvh] overflow-y-auto rounded-t-2xl p-0">
        <div className="mx-auto w-full max-w-md p-6">
          <SheetHeader className="p-0 text-left">
            <SheetTitle className="font-serif text-2xl text-primary">Add a stay</SheetTitle>
            <SheetDescription>Log a camp you've slept under the stars at.</SheetDescription>
          </SheetHeader>

          <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-5">
            <div className="space-y-1.5">
              <Label>Camp</Label>
              <Select value={lodgeId} onValueChange={setLodgeId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a camp or lodge" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  {lodges.map((l) => (
                    <SelectItem key={l.id} value={l.id}>
                      {l.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="start">Arrived</Label>
                <Input
                  id="start"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="end">Departed</Label>
                <Input
                  id="end"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="companions">Who you travelled with</Label>
              <Input
                id="companions"
                type="text"
                value={companions}
                onChange={(e) => setCompanions(e.target.value)}
                placeholder="Family, a friend, solo…"
              />
            </div>

            <div className="space-y-3 rounded-lg border border-border bg-card/40 p-4">
              <div className="flex items-center justify-between">
                <Label>Overall</Label>
                <StarRating value={ratingOverall} onChange={setRatingOverall} />
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-muted-foreground">Food</Label>
                <StarRating value={ratingFood} onChange={setRatingFood} size="sm" />
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-muted-foreground">Guiding</Label>
                <StarRating value={ratingGuiding} onChange={setRatingGuiding} size="sm" />
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-muted-foreground">Wildlife</Label>
                <StarRating value={ratingWildlife} onChange={setRatingWildlife} size="sm" />
              </div>
              <div className="flex items-center justify-between">
                <Label className="text-muted-foreground">Value</Label>
                <StarRating value={ratingValue} onChange={setRatingValue} size="sm" />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border bg-card/40 px-4 py-3">
              <Label htmlFor="would-return">Would you return?</Label>
              <Switch id="would-return" checked={wouldReturn} onCheckedChange={setWouldReturn} />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                placeholder="The light at dawn, a leopard on the road, the sound of the bush at night…"
              />
            </div>

            <Button type="submit" disabled={mutation.isPending} className="mt-1">
              {mutation.isPending ? "Saving…" : "Log this stay"}
            </Button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
