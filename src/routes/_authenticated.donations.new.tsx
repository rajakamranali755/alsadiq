import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/common/PageHeader";
import { donorService } from "@/services/donorService";
import { donationService } from "@/services/donationService";
import { DONATION_TYPES, PAYMENT_METHODS, PROJECTS } from "@/constants";
import { useNotifications } from "@/context/NotificationContext";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/donations/new")({
  head: () => ({ meta: [{ title: "Add Donation - Al Sadiq" }] }),
  component: NewDonation,
});

function NewDonation() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { push } = useNotifications();
  const { data: donors = [] } = useQuery({ queryKey: ["donors"], queryFn: donorService.list });

  const [donorId, setDonorId] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<string>(DONATION_TYPES[0]);
  const [project, setProject] = useState<string>(PROJECTS[0]);
  const [method, setMethod] = useState<string>(PAYMENT_METHODS[0]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [remarks, setRemarks] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const donor = donors.find((d) => d.id === donorId);
    if (!donor) return toast.error("Select a donor");
    if (!amount || isNaN(Number(amount))) return toast.error("Enter a valid amount");
    setBusy(true);
    const created = await donationService.create({
      donorId, donorName: donor.fullName, amount: Number(amount),
      type: type as any, project: project as any, method: method as any, date, remarks,
    });
    qc.invalidateQueries({ queryKey: ["donations"] });
    push({ title: "New donation received", body: `${donor.fullName} - ${amount}` });
    toast.success(`Donation saved · Receipt ${created.receiptId}`);
    setBusy(false);
    navigate({ to: "/donations" });
  };

  return (
    <div>
      <PageHeader title="Add Donation" subtitle="Record a new donation and generate a receipt." />
      <Card className="p-6">
        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Donor *</Label>
              <Select value={donorId} onValueChange={setDonorId}>
                <SelectTrigger><SelectValue placeholder="Select donor" /></SelectTrigger>
                <SelectContent>{donors.map((d) => <SelectItem key={d.id} value={d.id}>{d.fullName} · {d.id}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Amount (Rs.) *</Label>
              <Input type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label>Donation Type</Label>
              <Select value={type} onValueChange={setType}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{DONATION_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select>
            </div>
            <div className="space-y-1.5">
              <Label>Project</Label>
              <Select value={project} onValueChange={setProject}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{PROJECTS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select>
            </div>
            <div className="space-y-1.5">
              <Label>Payment Method</Label>
              <Select value={method} onValueChange={setMethod}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{PAYMENT_METHODS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select>
            </div>
            <div className="space-y-1.5">
              <Label>Donation Date</Label>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Remarks</Label>
            <Textarea rows={3} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
          </div>
          <div className="flex justify-end"><Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save Donation"}</Button></div>
        </form>
      </Card>
    </div>
  );
}