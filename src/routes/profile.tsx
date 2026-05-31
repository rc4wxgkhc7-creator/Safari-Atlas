import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Mail, Tent } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";
import { RequireAuth } from "@/components/RequireAuth";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/profile")({
  component: () => (
    <RequireAuth>
      <ProfilePage />
    </RequireAuth>
  ),
});

// The generated Database type declares no tables, so use a loose client here.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

function ProfilePage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const profileQuery = useQuery({
    queryKey: ["profile", user?.id],
    enabled: Boolean(user),
    queryFn: async (): Promise<{ display_name: string | null } | null> => {
      const { data } = await db
        .from("profiles")
        .select("display_name")
        .eq("id", user!.id)
        .maybeSingle();
      return data ?? null;
    },
  });

  const staysQuery = useQuery({
    queryKey: ["visits-count", user?.id],
    enabled: Boolean(user),
    queryFn: async (): Promise<number> => {
      const { count } = await db
        .from("visits")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user!.id);
      return count ?? 0;
    },
  });

  const displayName = profileQuery.data?.display_name ?? "Traveller";
  const stays = staysQuery.data ?? 0;

  return (
    <AppShell>
      <div className="flex flex-1 flex-col overflow-y-auto">
        <header className="border-b border-border bg-card/60 px-6 py-8 text-center">
          <h1 className="font-serif text-4xl text-primary">{displayName}</h1>
          <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
            <Mail className="h-3.5 w-3.5" /> {user?.email}
          </p>
        </header>

        <div className="flex-1 px-6 py-6">
          <div className="rounded-lg border border-border bg-card/60 px-5 py-4 shadow-soft">
            <div className="flex items-center gap-3">
              <Tent className="h-6 w-6 text-primary" />
              <div>
                <p className="font-serif text-2xl text-primary">{stays}</p>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  {stays === 1 ? "stay logged" : "stays logged"}
                </p>
              </div>
            </div>
          </div>

          <Button
            variant="outline"
            className="mt-8 w-full"
            onClick={async () => {
              await signOut();
              navigate({ to: "/login" });
            }}
          >
            Sign out
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
