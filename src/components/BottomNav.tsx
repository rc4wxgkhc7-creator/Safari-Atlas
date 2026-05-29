import { Link, useLocation } from "@tanstack/react-router";
import { Map, Tent, Trophy, Users, User } from "lucide-react";

// Explore sits in the middle and is treated as the "primary" action — bigger
// icon, a primary-tinted circle behind it.
const TABS = [
  { to: "/profile",      label: "You",       icon: User,   highlight: false },
  { to: "/camps",        label: "My Camps",  icon: Tent,   highlight: false },
  { to: "/map",          label: "Explore",   icon: Map,    highlight: true  },
  { to: "/friends",      label: "Friends",   icon: Users,  highlight: false },
  { to: "/achievements", label: "Trophies",  icon: Trophy, highlight: false },
] as const;

export function BottomNav() {
  const { pathname } = useLocation();

  return (
    <nav className="z-[500] flex shrink-0 items-end border-t border-border bg-card/95 backdrop-blur">
      {TABS.map(({ to, label, icon: Icon, highlight }) => {
        const active = pathname === to;
        if (highlight) {
          return (
            <Link
              key={to}
              to={to}
              className={`flex flex-1 flex-col items-center gap-1 py-2 text-[11px] transition ${
                active ? "text-primary" : "text-primary/80 hover:text-primary"
              }`}
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-full border-2 shadow-soft transition ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-primary/50 bg-primary/15 text-primary"
                }`}
              >
                <Icon className="h-6 w-6 stroke-[2.25]" />
              </span>
              <span className="font-semibold">{label}</span>
            </Link>
          );
        }
        return (
          <Link
            key={to}
            to={to}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] transition ${
              active ? "text-primary" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className={`h-5 w-5 ${active ? "stroke-[2.25]" : ""}`} />
            <span className="font-medium">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
