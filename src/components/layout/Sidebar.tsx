import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, Users, HandCoins, Receipt, TrendingUp, TrendingDown,
  Wallet, FileBarChart2, UserCog, Settings, Database, LogOut,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { canAccess } from "@/utils/rbac";
import { cn } from "@/lib/utils";

type Item = { to: string; label: string; icon: any; feature: string };
const items: Item[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, feature: "dashboard" },
  { to: "/donors", label: "Donors", icon: Users, feature: "donors" },
  { to: "/donations", label: "Donations", icon: HandCoins, feature: "donations" },
  { to: "/receipts", label: "Receipts", icon: Receipt, feature: "receipts" },
  { to: "/income", label: "Income", icon: TrendingUp, feature: "income" },
  { to: "/expenses", label: "Expenses", icon: TrendingDown, feature: "expenses" },
  { to: "/accounts", label: "Accounts", icon: Wallet, feature: "accounts" },
  { to: "/reports", label: "Reports", icon: FileBarChart2, feature: "reports" },
  { to: "/users", label: "Users", icon: UserCog, feature: "settings" },
  { to: "/settings", label: "Settings", icon: Settings, feature: "settings" },
  { to: "/backup", label: "Backup", icon: Database, feature: "backup" },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <aside className="flex h-full w-64 flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center gap-3 border-b border-sidebar-border px-5 py-5">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground font-bold">
          AS
        </div>
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-semibold leading-tight">Al Sadiq</p>
          <p className="truncate text-[11px] text-sidebar-foreground/70">Donor & Accounts</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {items.map((it) => {
            if (!canAccess(user?.role, it.feature)) return null;
            const active = pathname === it.to || pathname.startsWith(it.to + "/");
            const Icon = it.icon;
            return (
              <li key={it.to}>
                <Link
                  to={it.to}
                  onClick={onNavigate}
                  className={cn(
                    "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition",
                    active
                      ? "bg-sidebar-primary text-sidebar-primary-foreground font-semibold shadow"
                      : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{it.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </aside>
  );
}
