import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { donationService } from "@/services/donationService";
import { incomeService } from "@/services/incomeService";
import { expenseService } from "@/services/expenseService";
import { donorService } from "@/services/donorService";
import { formatCurrency, formatDate } from "@/utils/format";
import { exportToExcel, exportToPdf, printTable } from "@/utils/exporters";
import { FileSpreadsheet, FileText, Printer } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

export const Route = createFileRoute("/_authenticated/reports/")({
  head: () => ({ meta: [{ title: "Reports - Al Sadiq" }] }),
  component: ReportsPage,
});

function ReportsPage() {
  const donations = useQuery({ queryKey: ["donations"], queryFn: donationService.list });
  const incomes = useQuery({ queryKey: ["incomes"], queryFn: incomeService.list });
  const expenses = useQuery({ queryKey: ["expenses"], queryFn: expenseService.list });
  const donors = useQuery({ queryKey: ["donors"], queryFn: donorService.list });

  const [from, setFrom] = useState("2025-01-01");
  const [to, setTo] = useState("2025-12-31");
  const [donorId, setDonorId] = useState("all");

  const inRange = (d: string) => d >= from && d <= to;

  const donationRows = useMemo(() =>
    (donations.data ?? []).filter((d) => inRange(d.date) && (donorId === "all" || d.donorId === donorId)),
    [donations.data, from, to, donorId]);

  const incomeTotal = (incomes.data ?? []).filter((x) => inRange(x.date)).reduce((s, x) => s + x.amount, 0);
  const expenseTotal = (expenses.data ?? []).filter((x) => inRange(x.date)).reduce((s, x) => s + x.amount, 0);
  const donationTotal = donationRows.reduce((s, x) => s + x.amount, 0);

  const projectAgg = useMemo(() => {
    const map: Record<string, { donations: number; expenses: number }> = {};
    donationRows.forEach((d) => { map[d.project] = map[d.project] || { donations: 0, expenses: 0 }; map[d.project].donations += d.amount; });
    return Object.entries(map).map(([project, v]) => ({ project, ...v }));
  }, [donationRows]);

  const exportData = donationRows.map((d) => ({ ID: d.id, Donor: d.donorName, Amount: d.amount, Type: d.type, Project: d.project, Date: d.date }));

  return (
    <div>
      <PageHeader title="Reports" subtitle="Donor, financial, date and project-wise reports" />

      <Card className="mb-4 p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="space-y-1.5"><Label>From</Label><Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
          <div className="space-y-1.5"><Label>To</Label><Input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></div>
          <div className="space-y-1.5">
            <Label>Donor</Label>
            <Select value={donorId} onValueChange={setDonorId}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All donors</SelectItem>{(donors.data ?? []).map((d) => <SelectItem key={d.id} value={d.id}>{d.fullName}</SelectItem>)}</SelectContent></Select>
          </div>
          <div className="flex items-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="outline" className="w-full">Export</Button></DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => exportToExcel(exportData, "report")}><FileSpreadsheet className="mr-2 h-4 w-4" /> Excel</DropdownMenuItem>
                <DropdownMenuItem onClick={() => exportToPdf("Report", Object.keys(exportData[0] ?? { ID: "" }), exportData.map(Object.values), "report")}><FileText className="mr-2 h-4 w-4" /> PDF</DropdownMenuItem>
                <DropdownMenuItem onClick={() => printTable("Report", Object.keys(exportData[0] ?? { ID: "" }), exportData.map(Object.values))}><Printer className="mr-2 h-4 w-4" /> Print</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </Card>

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Stat label="Donations" value={formatCurrency(donationTotal)} />
        <Stat label="Income (other)" value={formatCurrency(incomeTotal)} />
        <Stat label="Expenses" value={formatCurrency(expenseTotal)} />
      </div>

      <Tabs defaultValue="donor">
        <TabsList>
          <TabsTrigger value="donor">Donor wise</TabsTrigger>
          <TabsTrigger value="financial">Financial</TabsTrigger>
          <TabsTrigger value="date">Date wise</TabsTrigger>
          <TabsTrigger value="project">Project wise</TabsTrigger>
        </TabsList>

        <TabsContent value="donor">
          <Card className="p-4"><Table>
            <TableHeader><TableRow><TableHead>Donor</TableHead><TableHead>Donations</TableHead><TableHead className="text-right">Total</TableHead></TableRow></TableHeader>
            <TableBody>
              {Object.entries(donationRows.reduce<Record<string, { name: string; count: number; total: number }>>((acc, d) => {
                acc[d.donorId] = acc[d.donorId] || { name: d.donorName, count: 0, total: 0 };
                acc[d.donorId].count++; acc[d.donorId].total += d.amount; return acc;
              }, {})).map(([id, v]) => (
                <TableRow key={id}><TableCell className="font-medium">{v.name}</TableCell><TableCell>{v.count}</TableCell><TableCell className="text-right font-semibold text-primary">{formatCurrency(v.total)}</TableCell></TableRow>
              ))}
            </TableBody>
          </Table></Card>
        </TabsContent>

        <TabsContent value="financial">
          <Card className="p-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg bg-primary/5 p-4"><p className="text-xs text-muted-foreground">Total Income (Donations + Other)</p><p className="font-display text-2xl font-bold text-primary">{formatCurrency(donationTotal + incomeTotal)}</p></div>
              <div className="rounded-lg bg-destructive/5 p-4"><p className="text-xs text-muted-foreground">Total Expenses</p><p className="font-display text-2xl font-bold text-destructive">{formatCurrency(expenseTotal)}</p></div>
              <div className="rounded-lg bg-secondary/15 p-4 md:col-span-2"><p className="text-xs text-muted-foreground">Net Surplus / Deficit</p><p className="font-display text-2xl font-bold">{formatCurrency(donationTotal + incomeTotal - expenseTotal)}</p></div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="date">
          <Card className="p-4"><Table>
            <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Donor</TableHead><TableHead>Type</TableHead><TableHead className="text-right">Amount</TableHead></TableRow></TableHeader>
            <TableBody>
              {donationRows.slice(0, 100).map((d) => (
                <TableRow key={d.id}><TableCell>{formatDate(d.date)}</TableCell><TableCell>{d.donorName}</TableCell><TableCell>{d.type}</TableCell><TableCell className="text-right font-semibold">{formatCurrency(d.amount)}</TableCell></TableRow>
              ))}
            </TableBody>
          </Table></Card>
        </TabsContent>

        <TabsContent value="project">
          <Card className="p-4">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={projectAgg}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                  <XAxis dataKey="project" fontSize={11} />
                  <YAxis fontSize={11} tickFormatter={(v) => (v / 1000) + "k"} />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  <Bar dataKey="donations" fill="#0B5D3B" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-display text-xl font-bold">{value}</p>
    </Card>
  );
}
