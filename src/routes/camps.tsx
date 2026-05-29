import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/ComingSoon";

export const Route = createFileRoute("/camps")({
  component: () => (
    <ComingSoon
      title="My Camps"
      blurb="Your personal visit journal — log the lodges and camps you've stayed at and the dates you were there."
    />
  ),
});
