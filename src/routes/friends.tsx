import { createFileRoute } from "@tanstack/react-router";
import { ComingSoon } from "@/components/ComingSoon";

export const Route = createFileRoute("/friends")({
  component: () => (
    <ComingSoon
      title="Friends"
      blurb="Follow fellow travellers and compare the lodges and reserves you've each explored."
    />
  ),
});
