import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";
import { donationService } from "@/services/donationService";
import { donorService } from "@/services/donorService";
import { organization } from "@/mock/org";
import { formatCurrency, formatDate } from "@/utils/format";
import jsPDF from "jspdf";
import { Printer, Download, Mail, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/receipts/$id")({
  head: () => ({ meta: [{ title: "Receipt - Al Sadiq" }] }),
  component: ReceiptView,
});

function ReceiptView() {
  const { id } = Route.useParams();
  const { data: don } = useQuery({ queryKey: ["donation", id], queryFn: () => donationService.get(id) });
  const { data: donor } = useQuery({ queryKey: ["donor", don?.donorId], queryFn: () => donorService.get(don!.donorId), enabled: !!don });

  if (!don) return <div className="p-6 text-muted-foreground">Loading receipt...</div>;

  const downloadPdf = () => {
    const doc = new jsPDF();
    doc.setFillColor(11, 93, 59); doc.rect(0, 0, 210, 30, "F");
    doc.setTextColor(255); doc.setFont("helvetica", "bold"); doc.setFontSize(18);
    doc.text(organization.name, 14, 14);
    doc.setFontSize(10); doc.setFont("helvetica", "normal");
    doc.text("Donation Receipt", 14, 22);
    doc.setTextColor(0);
    doc.setFontSize(11);
    doc.text(`Receipt No: ${don.receiptId}`, 14, 44);
    doc.text(`Date: ${formatDate(don.date)}`, 150, 44);
    doc.line(14, 50, 196, 50);
    doc.text(`Donor Name: ${don.donorName}`, 14, 60);
    doc.text(`CNIC: ${donor?.cnic ?? "-"}`, 14, 68);
    doc.text(`Phone: ${donor?.phone ?? "-"}`, 14, 76);
    doc.text(`Address: ${donor?.address ?? "-"}`, 14, 84);
    doc.line(14, 90, 196, 90);
    doc.setFont("helvetica", "bold"); doc.setFontSize(13);
    doc.text(`Amount: ${formatCurrency(don.amount)}`, 14, 102);
    doc.setFont("helvetica", "normal"); doc.setFontSize(11);
    doc.text(`Donation Type: ${don.type}`, 14, 112);
    doc.text(`Project: ${don.project}`, 14, 120);
    doc.text(`Payment Method: ${don.method}`, 14, 128);
    if (don.remarks) doc.text(`Remarks: ${don.remarks}`, 14, 136);
    doc.line(130, 250, 196, 250);
    doc.setFontSize(10); doc.text("Authorized Signature", 145, 256);
    doc.setFontSize(9); doc.setTextColor(120);
    doc.text(`${organization.name} · ${organization.address}`, 14, 280);
    doc.text(`${organization.phone} · ${organization.email}`, 14, 286);
    doc.save(`${don.receiptId}.pdf`);
  };

  return (
    <div>
      <PageHeader
        title={`Receipt ${don.receiptId}`}
        subtitle={`${don.donorName} · ${formatDate(don.date)}`}
        action={
          <div className="flex gap-2">
            <Button asChild variant="outline" size="sm"><Link to="/receipts"><ArrowLeft className="mr-2 h-4 w-4" /> Back</Link></Button>
            <Button variant="outline" size="sm" onClick={() => toast.success("Receipt sent to donor email")}><Mail className="mr-2 h-4 w-4" /> Email</Button>
            <Button variant="outline" size="sm" onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" /> Print</Button>
            <Button size="sm" onClick={downloadPdf}><Download className="mr-2 h-4 w-4" /> PDF</Button>
          </div>
        }
      />

      <Card className="mx-auto max-w-3xl overflow-hidden p-0 print:shadow-none">
        <div className="bg-primary px-8 py-6 text-primary-foreground">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-display text-2xl font-bold">{organization.name}</p>
              <p className="text-xs text-primary-foreground/80">{organization.address}</p>
              <p className="text-xs text-primary-foreground/80">{organization.phone} · {organization.email}</p>
            </div>
            <div className="grid h-14 w-14 place-items-center rounded-xl bg-secondary text-secondary-foreground font-display text-xl font-bold">AS</div>
          </div>
        </div>

        <div className="px-8 py-6">
          <div className="flex items-center justify-between border-b pb-3">
            <p className="font-display text-lg font-bold uppercase tracking-widest text-secondary-foreground">Donation Receipt</p>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Receipt No.</p>
              <p className="font-mono text-sm font-semibold text-primary">{don.receiptId}</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
            <Field label="Donor Name" value={don.donorName} />
            <Field label="Date" value={formatDate(don.date)} />
            <Field label="CNIC" value={donor?.cnic ?? "-"} />
            <Field label="Phone" value={donor?.phone ?? "-"} />
            <Field label="Address" value={donor?.address ?? "-"} className="col-span-2" />
          </div>

          <div className="mt-6 rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 p-5 text-center">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Amount Received</p>
            <p className="font-display text-3xl font-bold text-primary">{formatCurrency(don.amount)}</p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
            <Field label="Donation Type" value={don.type} />
            <Field label="Project" value={don.project} />
            <Field label="Payment Method" value={don.method} />
            <Field label="Status" value={don.status} />
            {don.remarks && <Field label="Remarks" value={don.remarks} className="col-span-2" />}
          </div>

          <div className="mt-10 flex items-end justify-between text-xs text-muted-foreground">
            <p className="max-w-sm">Thank you for your generous contribution. May Allah accept and reward this Sadqa-e-Jariya.</p>
            <div className="text-center">
              <div className="h-12 w-48 border-b border-foreground" />
              <p className="mt-1">Authorized Signature</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

function Field({ label, value, className = "" }: { label: string; value: string; className?: string }) {
  return (
    <div className={className}>
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}