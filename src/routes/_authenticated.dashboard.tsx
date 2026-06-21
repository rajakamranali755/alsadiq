import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Users, HandCoins, TrendingUp, TrendingDown, Wallet, Banknote } from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  LineChart, Line, PieChart, Pie, Cell, Legend,
} from "recharts";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { donorService } from "@/services/donorService";
import { donationService } from "@/services/donationService";
import { incomeService } from "@/services/incomeService";
import { expenseService } from "@/services/expenseService";
import { accountService } from "@/services/accountService";
import { formatCurrency, formatDate, relativeTime } from "@/utils/format";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard - Al Sadiq" }] }),
  component: Dashboard,
});

function Dashboard() {
  const donors = useQuery({ queryKey: ["donors"], queryFn: donorService.list });
  const donations = useQuery({ queryKey: ["donations"], queryFn: donationService.list });
  const incomes = useQuery({ queryKey: ["incomes"], queryFn: incomeService.list });
  const expenses = useQuery({ queryKey: ["expenses"], queryFn: expenseService.list });
  const banks = useQuery({ queryKey: ["banks"], queryFn: accountService.banks });
  const cash = useQuery({ queryKey: ["cash"], queryFn: accountService.cash });

  const totalDonations = (donations.data ?? []).reduce((s, d) => s + d.amount, 0);
  const totalIncome = (incomes.data ?? []).reduce((s, d) => s + d.amount, 0) + totalDonations;
  const totalExpenses = (expenses.data ?? []).reduce((s, d) => s + d.amount, 0);
  const bankBal = (banks.data ?? []).reduce((s, b) => s + b.balance, 0);

  const monthly = Array.from({ length: 12 }, (_, i) => {
    const month = new Date(2025, i, 1).toLocaleString("en", { month: "short" });
    const sum = (donations.data ?? []).filter((d) => new Date(d.date).getMonth() === i).reduce((s, d) => s + d.amount, 0);
    return { month, donations: sum };
  });

  const incExp = Array.from({ length: 12 }, (_, i) => ({
    month: new Date(2025, i, 1).toLocaleString("en", { month: "short" }),
    income: (incomes.data ?? []).filter((d) => new Date(d.date).getMonth() === i).reduce((s, d) => s + d.amount, 0),
    expense: (expenses.data ?? []).filter((d) => new Date(d.date).getMonth() === i).reduce((s, d) => s + d.amount, 0),
  }));

  const distribution = (() => {
    const map: Record<string, number> = {};
    (donations.data ?? []).forEach((d) => { map[d.type] = (map[d.type] ?? 0) + d.amount; });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  })();

  const PIE = ["#0B5D3B", "#D4AF37", "#1A8754", "#8B6914", "#3FA76C", "#B8860B"];

  const recentDonations = [...(donations.data ?? [])].sort((a, b) => +new Date(b.date) - +new Date(a.date)).slice(0, 6);

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Overview of donors, donations and accounts." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total Donors" value={donors.data?.length ?? 0} icon={<Users className="h-5 w-5" />} />
        <StatCard label="Total Donations" value={formatCurrency(totalDonations)} icon={<HandCoins className="h-5 w-5" />} accent="secondary" />
        <StatCard label="Total Income" value={formatCurrency(totalIncome)} icon={<TrendingUp className="h-5 w-5" />} />
        <StatCard label="Total Expenses" value={formatCurrency(totalExpenses)} icon={<TrendingDown className="h-5 w-5" />} accent="muted" />
        <StatCard label="Cash Balance" value={formatCurrency(cash.data ?? 0)} icon={<Banknote className="h-5 w-5" />} accent="secondary" />
        <StatCard label="Bank Balance" value={formatCurrency(bankBal)} icon={<Wallet className="h-5 w-5" />} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="font-display text-base font-semibold">Monthly Donations</h3>
          <p className="text-xs text-muted-foreground">Total donation amount per month</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} tickFormatter={(v) => (v / 1000) + "k"} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Bar dataKey="donations" fill="#0B5D3B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="font-display text-base font-semibold">Income vs Expense</h3>
          <p className="text-xs text-muted-foreground">Year-to-date trend</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={incExp}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} tickFormatter={(v) => (v / 1000) + "k"} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Legend />
                <Line type="monotone" dataKey="income" stroke="#0B5D3B" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="expense" stroke="#D4AF37" strokeWidth={2.5} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-1">
          <h3 className="font-display text-base font-semibold">Donor Distribution</h3>
          <p className="text-xs text-muted-foreground">By donation type</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={distribution} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={2}>
                  {distribution.map((_, i) => <Cell key={i} fill={PIE[i % PIE.length]} />)}
                </Pie>
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold">Latest Donations</h3>
              <p className="text-xs text-muted-foreground">Recent activity</p>
            </div>
            <Link to="/donations" className="text-xs font-medium text-primary hover:underline">View all</Link>
          </div>
          <ul className="mt-4 divide-y">
            {recentDonations.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{d.donorName}</p>
                  <p className="text-xs text-muted-foreground">{d.type} · {d.method} · {formatDate(d.date)}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-display text-sm font-bold text-primary">{formatCurrency(d.amount)}</p>
                  <p className="text-[10px] text-muted-foreground">{relativeTime(d.date)}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}