import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/common/PageHeader";
import { expenseService } from "@/services/expenseService";
import { EXPENSE_CATEGORIES } from "@/constants";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/expenses/new")({
  head: () => ({ meta: [{ title: "Add Expense - Al Sadiq" }] }),
  component: NewExpense,
});

function NewExpense() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0]);
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <div>
      <PageHeader title="Add Expense" />
      <Card className="p-6">
        <form className="space-y-4" onSubmit={async (e) => {
          e.preventDefault();
          if (!amount) return toast.error("Enter amount");
          setBusy(true);
          await expenseService.create({ category: category as any, amount: Number(amount), date, description });
          qc.invalidateQueries({ queryKey: ["expenses"] });
          toast.success(`Expense added${file ? " with attachment" : ""}`); setBusy(false); navigate({ to: "/expenses" });
        }}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{EXPENSE_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
            </div>
            <div className="space-y-1.5"><Label>Amount</Label><Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} required /></div>
            <div className="space-y-1.5"><Label>Date</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Attachment</Label><Input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
          </div>
          <div className="space-y-1.5"><Label>Description</Label><Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} /></div>
          <div className="flex justify-end"><Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save"}</Button></div>
        </form>
      </Card>
    </div>
  );
}
