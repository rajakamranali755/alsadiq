import { Card } from "@/components/ui/card";
import { ReactNode } from "react";

export function StatCard({
  label, value, icon, accent, sub,
}: { label: string; value: ReactNode; icon: ReactNode; accent?: "primary" | "secondary" | "muted"; sub?: string }) {
  const acc =
    accent === "secondary" ? "bg-secondary/15 text-secondary-foreground"
    : accent === "muted" ? "bg-muted text-muted-foreground"
    : "bg-primary/10 text-primary";
  return (
    <Card className="relative overflow-hidden p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
          <p className="mt-2 truncate font-display text-2xl font-bold text-foreground">{value}</p>
          {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
        </div>
        <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${acc}`}>{icon}</div>
      </div>
      <span className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-primary to-secondary" />
    </Card>
  );
}
