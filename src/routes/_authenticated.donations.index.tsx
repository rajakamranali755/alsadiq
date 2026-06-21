import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Plus, Search, FileSpreadsheet, FileText, Printer, Receipt as ReceiptIcon } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { donationService } from "@/services/donationService";
import { formatCurrency, formatDate } from "@/utils/format";
import { exportToExcel, exportToPdf, printTable } from "@/utils/exporters";
import { DONATION_TYPES } from "@/constants";

export const Route = createFileRoute("/_authenticated/donations/")({
  head: () => ({ meta: [{ title: "Donations - Al Sadiq" }] }),
  component: DonationsList,
});

function DonationsList() {
  const { data = [] } = useQuery({ queryKey: ["donations"], queryFn: donationService.list });
  const [q, setQ] = useState("");
  const [type, setType] = useState("all");

  const filtered = useMemo(() =>
    data.filter((d) =>
      (type === "all" || d.type === type) &&
      (q === "" || [d.donorName, d.id, d.project, d.method].some((s) => s.toLowerCase().includes(q.toLowerCase())))
    ), [data, q, type]);

  const total = filtered.reduce((s, d) => s + d.amount, 0);
  const exportRows = filtered.map((d) => ({
    ID: d.id, Donor: d.donorName, Amount: d.amount, Type: d.type, Project: d.project,
    Method: d.method, Date: d.date, Status: d.status,
  }));

  return (
    <div>
      <PageHeader
        title="Donations"
        subtitle={`${filtered.length} records · Total ${formatCurrency(total)}`}
        action={<Button asChild><Link to="/donations/new"><Plus className="mr-2 h-4 w-4" /> Add Donation</Link></Button>}
      />
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search donations..." value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="w-full sm:w-52"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              {DONATION_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="outline">Export</Button></DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => exportToExcel(exportRows, "donations")}><FileSpreadsheet className="mr-2 h-4 w-4" /> Excel</DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPdf("Donations", Object.keys(exportRows[0] ?? {}), exportRows.map(Object.values), "donations")}><FileText className="mr-2 h-4 w-4" /> PDF</DropdownMenuItem>
              <DropdownMenuItem onClick={() => printTable("Donations", Object.keys(exportRows[0] ?? {}), exportRows.map(Object.values))}><Printer className="mr-2 h-4 w-4" /> Print</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="mt-4 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead><TableHead>Donor</TableHead><TableHead>Amount</TableHead>
                <TableHead className="hidden md:table-cell">Type</TableHead>
                <TableHead className="hidden lg:table-cell">Project</TableHead>
                <TableHead className="hidden lg:table-cell">Method</TableHead>
                <TableHead>Date</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Receipt</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.slice(0, 50).map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="font-mono text-xs">{d.id}</TableCell>
                  <TableCell className="font-medium"><Link to="/donors/$id" params={{ id: d.donorId }} className="hover:underline">{d.donorName}</Link></TableCell>
                  <TableCell className="font-semibold text-primary">{formatCurrency(d.amount)}</TableCell>
                  <TableCell className="hidden md:table-cell">{d.type}</TableCell>
                  <TableCell className="hidden lg:table-cell">{d.project}</TableCell>
                  <TableCell className="hidden lg:table-cell">{d.method}</TableCell>
                  <TableCell>{formatDate(d.date)}</TableCell>
                  <TableCell><Badge className={d.status === "Completed" ? "bg-primary/15 text-primary hover:bg-primary/20" : ""} variant={d.status === "Completed" ? "default" : "secondary"}>{d.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    <Button asChild size="icon" variant="ghost"><Link to="/receipts/$id" params={{ id: d.id }}><ReceiptIcon className="h-4 w-4" /></Link></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {filtered.length > 50 && <p className="mt-3 text-center text-xs text-muted-foreground">Showing first 50 of {filtered.length}</p>}
      </Card>
    </div>
  );
}