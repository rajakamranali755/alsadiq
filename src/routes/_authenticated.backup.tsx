import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/common/PageHeader";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { donors } from "@/mock/donors";
import { donations } from "@/mock/donations";
import { incomes } from "@/mock/income";
import { expenses } from "@/mock/expenses";
import { bankAccounts, transactions } from "@/mock/accounts";
import { Database, Download, Upload } from "lucide-react";
import { toast } from "sonner";
import { formatDate } from "@/utils/format";

export const Route = createFileRoute("/_authenticated/backup")({
  head: () => ({ meta: [{ title: "Backup - Al Sadiq" }] }),
  component: BackupPage,
});

function BackupPage() {
  const [history, setHistory] = useState<{ id: string; date: string; size: string }[]>([
    { id: "BK-001", date: "2025-06-01", size: "1.2 MB" },
    { id: "BK-002", date: "2025-06-15", size: "1.3 MB" },
  ]);

  const backupNow = () => {
    const payload = { donors, donations, incomes, expenses, bankAccounts, transactions, generatedAt: new Date().toISOString() };
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `alsadiq-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click(); URL.revokeObjectURL(url);
    setHistory((h) => [{ id: `BK-${String(h.length + 1).padStart(3, "0")}`, date: new Date().toISOString().slice(0, 10), size: (json.length / 1024).toFixed(1) + " KB" }, ...h]);
    toast.success("Backup downloaded");
  };

  return (
    <div>
      <PageHeader title="Data Backup" subtitle="Download a snapshot of all data or restore from a previous backup" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-start gap-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Database className="h-5 w-5" /></div>
            <div>
              <h3 className="font-display text-base font-semibold">Backup Now</h3>
              <p className="text-sm text-muted-foreground">Download a JSON snapshot of all donors, donations, accounts and finances.</p>
              <Button className="mt-4" onClick={backupNow}><Download className="mr-2 h-4 w-4" /> Backup Now</Button>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-start gap-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-secondary/15 text-secondary-foreground"><Upload className="h-5 w-5" /></div>
            <div className="w-full">
              <h3 className="font-display text-base font-semibold">Restore Backup</h3>
              <p className="text-sm text-muted-foreground">Upload a backup file to restore data.</p>
              <div className="mt-4 space-y-2">
                <Label>Backup file</Label>
                <Input type="file" accept="application/json" onChange={() => toast.success("Backup restored (simulation)")} />
              </div>
            </div>
          </div>
        </Card>
      </div>

      <Card className="mt-6 p-4">
        <h3 className="mb-3 font-display text-base font-semibold">Backup History</h3>
        <Table>
          <TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Date</TableHead><TableHead>Size</TableHead></TableRow></TableHeader>
          <TableBody>
            {history.map((h) => (<TableRow key={h.id}><TableCell className="font-mono text-xs">{h.id}</TableCell><TableCell>{formatDate(h.date)}</TableCell><TableCell>{h.size}</TableCell></TableRow>))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
