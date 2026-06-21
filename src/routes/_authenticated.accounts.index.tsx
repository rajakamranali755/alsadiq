import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Banknote, Wallet, ArrowRightLeft } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { accountService } from "@/services/accountService";
import { formatCurrency } from "@/utils/format";

export const Route = createFileRoute("/_authenticated/accounts/")({
  head: () => ({ meta: [{ title: "Accounts - Al Sadiq" }] }),
  component: Accounts,
});

function Accounts() {
  const banks = useQuery({ queryKey: ["banks"], queryFn: accountService.banks });
  const cash = useQuery({ queryKey: ["cash"], queryFn: accountService.cash });
  const bankBal = (banks.data ?? []).reduce((s, b) => s + b.balance, 0);

  return (
    <div>
      <PageHeader title="Cash & Bank Accounts" subtitle="Account balances across cash and bank"
        action={<Button asChild><Link to="/accounts/transactions"><ArrowRightLeft className="mr-2 h-4 w-4" /> Transactions</Link></Button>} />

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Total Cash" value={formatCurrency(cash.data ?? 0)} icon={<Banknote className="h-5 w-5" />} accent="secondary" />
        <StatCard label="Total Bank Balance" value={formatCurrency(bankBal)} icon={<Wallet className="h-5 w-5" />} />
      </div>

      <Card className="mt-6 p-4">
        <h3 className="mb-3 font-display text-base font-semibold">Bank Accounts</h3>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow><TableHead>Bank</TableHead><TableHead>Account Title</TableHead><TableHead>Account Number</TableHead><TableHead className="hidden md:table-cell">Branch</TableHead><TableHead className="text-right">Balance</TableHead></TableRow></TableHeader>
            <TableBody>
              {(banks.data ?? []).map((b) => (
                <TableRow key={b.id}>
                  <TableCell className="font-medium">{b.bankName}</TableCell>
                  <TableCell>{b.title}</TableCell>
                  <TableCell className="font-mono text-xs">{b.number}</TableCell>
                  <TableCell className="hidden md:table-cell">{b.branch}</TableCell>
                  <TableCell className="text-right font-semibold text-primary">{formatCurrency(b.balance)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
