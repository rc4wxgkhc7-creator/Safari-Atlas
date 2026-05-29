import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/ComingSoon";

export const Route = createFileRoute("/profile")({
  component: () => (
    <ComingSoon
      title="You"
      blurb="Your safari passport — countries, lodges, and the wildlife you've tracked across Africa."
    />
  ),
});
