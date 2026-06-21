import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Plus, Search, Eye, Pencil, Trash2, FileSpreadsheet, FileText, Printer } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { donorService } from "@/services/donorService";
import { formatDate } from "@/utils/format";
import { exportToExcel, exportToPdf, printTable } from "@/utils/exporters";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/donors/")({
  head: () => ({ meta: [{ title: "Donors - Al Sadiq" }] }),
  component: DonorsList,
});

function DonorsList() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ["donors"], queryFn: donorService.list });
  const [q, setQ] = useState("");
  const [city, setCity] = useState("all");
  const [page, setPage] = useState(1);
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const pageSize = 10;

  const cities = useMemo(() => Array.from(new Set(data.map((d) => d.city))), [data]);
  const filtered = useMemo(() => data.filter((d) =>
    (city === "all" || d.city === city) &&
    (q === "" || [d.fullName, d.email, d.phone, d.id].some((s) => s.toLowerCase().includes(q.toLowerCase())))
  ), [data, q, city]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const view = filtered.slice((page - 1) * pageSize, page * pageSize);

  const exportRows = filtered.map((d) => ({
    ID: d.id, Name: d.fullName, Phone: d.phone, Email: d.email,
    City: d.city, Status: d.status, Registered: d.registrationDate,
  }));

  const onDelete = async () => {
    if (!confirmId) return;
    await donorService.remove(confirmId);
    setConfirmId(null);
    qc.invalidateQueries({ queryKey: ["donors"] });
    toast.success("Donor deleted");
  };

  return (
    <div>
      <PageHeader
        title="Donors"
        subtitle={`${filtered.length} of ${data.length} donors`}
        action={
          <Button asChild>
            <Link to="/donors/new"><Plus className="mr-2 h-4 w-4" /> Add Donor</Link>
          </Button>
        }
      />

      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search donors..." value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
          </div>
          <Select value={city} onValueChange={(v) => { setCity(v); setPage(1); }}>
            <SelectTrigger className="w-full sm:w-44"><SelectValue placeholder="City" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All cities</SelectItem>
              {cities.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">Export</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => exportToExcel(exportRows, "donors")}><FileSpreadsheet className="mr-2 h-4 w-4" /> Excel</DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportToPdf("Donors", Object.keys(exportRows[0] ?? { ID: "" }), exportRows.map(Object.values), "donors")}><FileText className="mr-2 h-4 w-4" /> PDF</DropdownMenuItem>
              <DropdownMenuItem onClick={() => printTable("Donors", Object.keys(exportRows[0] ?? { ID: "" }), exportRows.map(Object.values))}><Printer className="mr-2 h-4 w-4" /> Print</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="mt-4 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead className="hidden lg:table-cell">Email</TableHead>
                <TableHead className="hidden md:table-cell">City</TableHead>
                <TableHead className="hidden md:table-cell">Registered</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {view.map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="font-mono text-xs">{d.id}</TableCell>
                  <TableCell className="font-medium">{d.fullName}</TableCell>
                  <TableCell>{d.phone}</TableCell>
                  <TableCell className="hidden lg:table-cell">{d.email}</TableCell>
                  <TableCell className="hidden md:table-cell">{d.city}</TableCell>
                  <TableCell className="hidden md:table-cell">{formatDate(d.registrationDate)}</TableCell>
                  <TableCell>
                    <Badge variant={d.status === "Active" ? "default" : "secondary"} className={d.status === "Active" ? "bg-primary/15 text-primary hover:bg-primary/20" : ""}>{d.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button asChild size="icon" variant="ghost"><Link to="/donors/$id" params={{ id: d.id }}><Eye className="h-4 w-4" /></Link></Button>
                      <Button asChild size="icon" variant="ghost"><Link to="/donors/$id/edit" params={{ id: d.id }}><Pencil className="h-4 w-4" /></Link></Button>
                      <Button size="icon" variant="ghost" onClick={() => setConfirmId(d.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {view.length === 0 && (
                <TableRow><TableCell colSpan={8} className="py-12 text-center text-sm text-muted-foreground">No donors found.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">Page {page} of {pages}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
            <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => setPage((p) => p + 1)}>Next</Button>
          </div>
        </div>
      </Card>

      <ConfirmDialog
        open={!!confirmId}
        onOpenChange={(v) => !v && setConfirmId(null)}
        title="Delete donor?"
        body="This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={onDelete}
      />
    </div>
  );
}