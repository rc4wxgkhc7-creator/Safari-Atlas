import { useEffect, type ReactNode } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";

// Gate for signed-in-only routes (My Camps, You). While the session is still
// resolving we show a calm centred mark; if there's no user we send them to
// /login. Children only render once a user is confirmed present.
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login" });
  }, [user, loading, navigate]);

  if (loading || !user) {
    return (
      <div className="flex h-[100dvh] items-center justify-center bg-background">
        <p className="font-serif text-3xl text-primary">Safari Atlas</p>
      </div>
    );
  }

  return <>{children}</>;
}
