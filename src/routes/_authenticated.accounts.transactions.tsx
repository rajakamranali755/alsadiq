import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { PageHeader } from "@/components/common/PageHeader";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { accountService } from "@/services/accountService";
import { formatCurrency, formatDate } from "@/utils/format";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/accounts/transactions")({
  head: () => ({ meta: [{ title: "Transactions - Al Sadiq" }] }),
  component: TransactionsPage,
});

function TransactionsPage() {
  const qc = useQueryClient();
  const tx = useQuery({ queryKey: ["transactions"], queryFn: accountService.transactions });
  const banks = useQuery({ queryKey: ["banks"], queryFn: accountService.banks });

  const [type, setType] = useState<"Deposit" | "Withdrawal" | "Transfer">("Deposit");
  const [account, setAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");

  return (
    <div>
      <PageHeader title="Transactions" subtitle="Deposit, withdraw or transfer funds" />
      <div className="grid gap-4 lg:grid-cols-[1fr_2fr]">
        <Card className="p-5">
          <h3 className="mb-3 font-display text-base font-semibold">New Transaction</h3>
          <form className="space-y-4" onSubmit={async (e) => {
            e.preventDefault();
            if (!account || !amount) return toast.error("Account and amount required");
            await accountService.addTransaction({ type, account, amount: Number(amount), date, note });
            qc.invalidateQueries({ queryKey: ["transactions"] });
            toast.success("Transaction recorded"); setAmount(""); setNote("");
          }}>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select value={type} onValueChange={(v) => setType(v as any)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Deposit">Deposit</SelectItem><SelectItem value="Withdrawal">Withdrawal</SelectItem><SelectItem value="Transfer">Transfer</SelectItem></SelectContent></Select>
            </div>
            <div className="space-y-1.5">
              <Label>Account</Label>
              <Select value={account} onValueChange={setAccount}><SelectTrigger><SelectValue placeholder="Select account" /></SelectTrigger><SelectContent>{(banks.data ?? []).map((b) => <SelectItem key={b.id} value={b.bankName}>{b.bankName}</SelectItem>)}<SelectItem value="Cash">Cash</SelectItem></SelectContent></Select>
            </div>
            <div className="space-y-1.5"><Label>Amount</Label><Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Date</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Note</Label><Input value={note} onChange={(e) => setNote(e.target.value)} /></div>
            <Button type="submit" className="w-full">Record</Button>
          </form>
        </Card>

        <Card className="p-4">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Type</TableHead><TableHead>Account</TableHead><TableHead>Amount</TableHead><TableHead>Date</TableHead><TableHead>Note</TableHead></TableRow></TableHeader>
              <TableBody>
                {(tx.data ?? []).map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-mono text-xs">{t.id}</TableCell>
                    <TableCell><Badge variant={t.type === "Deposit" ? "default" : t.type === "Withdrawal" ? "destructive" : "secondary"} className={t.type === "Deposit" ? "bg-primary/15 text-primary hover:bg-primary/20" : ""}>{t.type}</Badge></TableCell>
                    <TableCell>{t.account}</TableCell>
                    <TableCell className="font-semibold">{formatCurrency(t.amount)}</TableCell>
                    <TableCell>{formatDate(t.date)}</TableCell>
                    <TableCell className="text-muted-foreground">{t.note}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}
