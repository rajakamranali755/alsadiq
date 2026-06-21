import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { incomeService } from "@/services/incomeService";
import { formatCurrency, formatDate } from "@/utils/format";

export const Route = createFileRoute("/_authenticated/income/")({
  head: () => ({ meta: [{ title: "Income - Al Sadiq" }] }),
  component: IncomeList,
});

function IncomeList() {
  const { data = [] } = useQuery({ queryKey: ["incomes"], queryFn: incomeService.list });
  const total = data.reduce((s, x) => s + x.amount, 0);
  return (
    <div>
      <PageHeader title="Income" subtitle={`${data.length} entries · Total ${formatCurrency(total)}`}
        action={<Button asChild><Link to="/income/new"><Plus className="mr-2 h-4 w-4" /> Add Income</Link></Button>} />
      <Card className="p-4">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Category</TableHead><TableHead>Amount</TableHead><TableHead>Date</TableHead><TableHead>Description</TableHead></TableRow></TableHeader>
            <TableBody>
              {data.map((x) => (
                <TableRow key={x.id}>
                  <TableCell className="font-mono text-xs">{x.id}</TableCell>
                  <TableCell>{x.category}</TableCell>
                  <TableCell className="font-semibold text-primary">{formatCurrency(x.amount)}</TableCell>
                  <TableCell>{formatDate(x.date)}</TableCell>
                  <TableCell>{x.description}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
