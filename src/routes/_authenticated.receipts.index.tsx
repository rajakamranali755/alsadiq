import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Search, Eye } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { donationService } from "@/services/donationService";
import { formatCurrency, formatDate } from "@/utils/format";

export const Route = createFileRoute("/_authenticated/receipts/")({
  head: () => ({ meta: [{ title: "Receipts - Al Sadiq" }] }),
  component: ReceiptsList,
});

function ReceiptsList() {
  const { data = [] } = useQuery({ queryKey: ["donations"], queryFn: donationService.list });
  const [q, setQ] = useState("");
  const filtered = useMemo(() => data.filter((d) =>
    q === "" || [d.receiptId, d.donorName, d.id].some((s) => (s ?? "").toLowerCase().includes(q.toLowerCase()))
  ), [data, q]);

  return (
    <div>
      <PageHeader title="Receipts" subtitle={`${filtered.length} receipts on record`} />
      <Card className="p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Search receipts..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="mt-4 overflow-x-auto">
          <Table>
            <TableHeader><TableRow>
              <TableHead>Receipt #</TableHead><TableHead>Donor</TableHead><TableHead>Amount</TableHead>
              <TableHead className="hidden md:table-cell">Type</TableHead><TableHead>Date</TableHead><TableHead className="text-right">Action</TableHead>
            </TableRow></TableHeader>
            <TableBody>
              {filtered.slice(0, 60).map((d) => (
                <TableRow key={d.id}>
                  <TableCell className="font-mono text-xs text-primary">{d.receiptId}</TableCell>
                  <TableCell className="font-medium">{d.donorName}</TableCell>
                  <TableCell className="font-semibold">{formatCurrency(d.amount)}</TableCell>
                  <TableCell className="hidden md:table-cell">{d.type}</TableCell>
                  <TableCell>{formatDate(d.date)}</TableCell>
                  <TableCell className="text-right">
                    <Button asChild size="sm" variant="outline"><Link to="/receipts/$id" params={{ id: d.id }}><Eye className="mr-1 h-3.5 w-3.5" /> View</Link></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}