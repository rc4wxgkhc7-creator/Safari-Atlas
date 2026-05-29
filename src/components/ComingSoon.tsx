import { AppShell } from "@/components/AppShell";

type Props = {
  title: string;
  blurb: string;
};

export function ComingSoon({ title, blurb }: Props) {
  return (
    <AppShell>
      <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
        <h1 className="font-serif text-4xl text-primary">{title}</h1>
        <p className="mt-3 max-w-xs text-sm text-muted-foreground">{blurb}</p>
        <p className="mt-6 text-xs uppercase tracking-widest text-ochre">Coming soon</p>
      </div>
    </AppShell>
  );
}
