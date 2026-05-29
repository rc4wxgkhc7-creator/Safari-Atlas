import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/ComingSoon";

export const Route = createFileRoute("/achievements")({
  component: () => (
    <ComingSoon
      title="Trophies"
      blurb="Earn badges for the Big Five, the Great Migration, and every reserve you tick off."
    />
  ),
});
