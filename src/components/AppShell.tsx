import type { ReactNode } from "react";
import { BottomNav } from "@/components/BottomNav";
import { InstallPrompt } from "@/components/InstallPrompt";

type Props = {
  children: ReactNode;
};

// Full-viewport flex column: a scrolling content area with the bottom nav
// pinned beneath it. The map route fills the available space.
export function AppShell({ children }: Props) {
  return (
    <div className="flex h-[100dvh] flex-col bg-background">
      <main className="flex flex-1 flex-col overflow-hidden">{children}</main>
      <BottomNav />
      <InstallPrompt />
    </div>
  );
}
