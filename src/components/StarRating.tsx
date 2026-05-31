import { Star } from "lucide-react";

type Props = {
  value: number | null;
  onChange: (next: number | null) => void;
  size?: "sm" | "md";
};

// A simple clickable row of five stars. Tapping the current value clears it.
export function StarRating({ value, onChange, size = "md" }: Props) {
  const px = size === "sm" ? "h-4 w-4" : "h-6 w-6";
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = value !== null && n <= value;
        return (
          <button
            key={n}
            type="button"
            onClick={() => onChange(value === n ? null : n)}
            className="p-0.5 transition hover:scale-110"
            aria-label={`Rate ${n} ${n === 1 ? "star" : "stars"}`}
          >
            <Star
              className={`${px} ${filled ? "fill-ochre text-ochre" : "text-muted-foreground/40"}`}
            />
          </button>
        );
      })}
    </div>
  );
}
