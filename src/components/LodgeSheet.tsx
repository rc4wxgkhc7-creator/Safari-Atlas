import { useMemo } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Calendar } from "@/components/ui/calendar";
import { ExternalLink, Plane, ShieldCheck, Wallet } from "lucide-react";
import { malariaLabel, priceLabel, sampleAvailableDates, type Lodge } from "@/lib/lodges";

type Props = {
  lodge: Lodge | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-primary/30 bg-primary/5 px-2.5 py-0.5 text-xs capitalize text-primary">
      {children}
    </span>
  );
}

export function LodgeSheet({ lodge, open, onOpenChange }: Props) {
  const available = useMemo(() => (lodge ? sampleAvailableDates(lodge) : []), [lodge]);

  if (!lodge) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="z-[1000] max-h-[88dvh] overflow-y-auto rounded-t-2xl p-0">
        <SheetHeader className="sr-only">
          <SheetTitle>{lodge.name}</SheetTitle>
          <SheetDescription>{lodge.reserve}</SheetDescription>
        </SheetHeader>

        <div className="mx-auto w-full max-w-md space-y-5 p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-ochre">{lodge.operator}</p>
            <h2 className="mt-1 font-serif text-3xl text-primary">{lodge.name}</h2>
            <p className="mt-1 font-serif text-sm italic text-muted-foreground">
              {lodge.reserve} · {lodge.region} · {lodge.country}
            </p>
          </div>

          <p className="text-sm leading-relaxed text-foreground/85">{lodge.shortDescription}</p>

          <div className="flex flex-wrap gap-1.5">
            {[...lodge.habitatTags, ...lodge.wildlifeTags].map((tag) => (
              <Pill key={tag}>{tag.replace(/-/g, " ")}</Pill>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg border border-border bg-card/60 p-3">
              <ShieldCheck className="mx-auto h-4 w-4 text-primary" />
              <p className="mt-1.5 font-medium text-foreground">{malariaLabel(lodge.malariaStatus)}</p>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Malaria</p>
            </div>
            <div className="rounded-lg border border-border bg-card/60 p-3">
              <Plane className="mx-auto h-4 w-4 text-primary" />
              <p className="mt-1.5 font-medium text-foreground">{lodge.airstripCode}</p>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Airstrip</p>
            </div>
            <div className="rounded-lg border border-border bg-card/60 p-3">
              <Wallet className="mx-auto h-4 w-4 text-primary" />
              <p className="mt-1.5 font-medium text-foreground">{priceLabel(lodge.priceBand)}</p>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Price band</p>
            </div>
          </div>

          <div>
            <h3 className="font-serif text-lg text-primary">Booking days available</h3>
            <p className="text-xs text-muted-foreground">
              Sample availability for the next two months (illustrative).
            </p>
            <div className="mt-2 flex justify-center rounded-lg border border-border bg-card/60 p-2">
              <Calendar
                mode="multiple"
                selected={available}
                month={available[0]}
                disabled={{ before: new Date() }}
                className="bg-transparent"
              />
            </div>
          </div>

          <a
            href={lodge.website}
            target="_blank"
            rel="noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-3 text-sm font-medium text-primary-foreground shadow-soft hover:bg-primary/90"
          >
            Check availability
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </SheetContent>
    </Sheet>
  );
}
