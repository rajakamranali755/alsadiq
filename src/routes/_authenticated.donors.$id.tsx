import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/common/PageHeader";
import { donorService } from "@/services/donorService";
import { donationService } from "@/services/donationService";
import { formatCurrency, formatDate } from "@/utils/format";
import { Mail, Phone, MapPin, Briefcase, IdCard, Pencil } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/_authenticated/donors/$id")({
  head: () => ({ meta: [{ title: "Donor Profile - Al Sadiq" }] }),
  component: DonorProfile,
});

function DonorProfile() {
  const { id } = Route.useParams();
  const donor = useQuery({ queryKey: ["donor", id], queryFn: () => donorService.get(id) });
  const dons = useQuery({ queryKey: ["donations", id], queryFn: () => donationService.byDonor(id) });

  if (!donor.data) return <div className="p-6 text-muted-foreground">Loading donor...</div>;
  const d = donor.data;
  const total = (dons.data ?? []).reduce((s, x) => s + x.amount, 0);
  const last = (dons.data ?? []).slice().sort((a, b) => +new Date(b.date) - +new Date(a.date))[0];

  return (
    <div>
      <PageHeader
        title={d.fullName}
        subtitle={`${d.id} · Registered ${formatDate(d.registrationDate)}`}
        action={<Button asChild variant="outline"><Link to="/donors/$id/edit" params={{ id }}><Pencil className="mr-2 h-4 w-4" /> Edit</Link></Button>}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-1">
          <div className="flex items-center gap-3">
            <Avatar className="h-14 w-14"><AvatarFallback className="bg-primary text-primary-foreground font-display text-lg">{d.fullName.split(" ").map((s) => s[0]).slice(0, 2).join("")}</AvatarFallback></Avatar>
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-bold">{d.fullName}</p>
              <p className="truncate text-xs text-muted-foreground">s/o {d.fatherName}</p>
              <Badge className={d.status === "Active" ? "mt-1 bg-primary/15 text-primary hover:bg-primary/20" : "mt-1"}>{d.status}</Badge>
            </div>
          </div>
          <div className="mt-5 space-y-2.5 text-sm">
            <Row icon={<IdCard className="h-4 w-4" />} label="CNIC" value={d.cnic} />
            <Row icon={<Phone className="h-4 w-4" />} label="Phone" value={d.phone} />
            <Row icon={<Mail className="h-4 w-4" />} label="Email" value={d.email} />
            <Row icon={<MapPin className="h-4 w-4" />} label="City" value={d.city} />
            <Row icon={<Briefcase className="h-4 w-4" />} label="Occupation" value={d.occupation} />
          </div>
        </Card>

        <Card className="p-5 lg:col-span-2">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-muted/50 p-3"><p className="text-xs text-muted-foreground">Total Contributions</p><p className="font-display text-xl font-bold text-primary">{formatCurrency(total)}</p></div>
            <div className="rounded-lg bg-muted/50 p-3"><p className="text-xs text-muted-foreground">Donations</p><p className="font-display text-xl font-bold">{dons.data?.length ?? 0}</p></div>
            <div className="rounded-lg bg-muted/50 p-3"><p className="text-xs text-muted-foreground">Last Donation</p><p className="font-display text-sm font-bold">{last ? formatDate(last.date) : "—"}</p></div>
          </div>

          <Tabs defaultValue="profile" className="mt-5">
            <TabsList>
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="donations">Donations</TabsTrigger>
              <TabsTrigger value="receipts">Receipts</TabsTrigger>
              <TabsTrigger value="reports">Reports</TabsTrigger>
            </TabsList>
            <TabsContent value="profile" className="mt-4 space-y-3 text-sm">
              <p><span className="text-muted-foreground">Address:</span> {d.address}</p>
              <p><span className="text-muted-foreground">WhatsApp:</span> {d.whatsapp}</p>
              <p><span className="text-muted-foreground">Notes:</span> {d.notes || "—"}</p>
            </TabsContent>
            <TabsContent value="donations" className="mt-4">
              <DonationsTable rows={dons.data ?? []} />
            </TabsContent>
            <TabsContent value="receipts" className="mt-4">
              <Table>
                <TableHeader><TableRow><TableHead>Receipt #</TableHead><TableHead>Donation</TableHead><TableHead>Amount</TableHead><TableHead>Date</TableHead></TableRow></TableHeader>
                <TableBody>
                  {(dons.data ?? []).map((x) => (
                    <TableRow key={x.id}>
                      <TableCell><Link to="/receipts/$id" params={{ id: x.id }} className="font-mono text-xs text-primary hover:underline">{x.receiptId}</Link></TableCell>
                      <TableCell>{x.id}</TableCell>
                      <TableCell>{formatCurrency(x.amount)}</TableCell>
                      <TableCell>{formatDate(x.date)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TabsContent>
            <TabsContent value="reports" className="mt-4 text-sm text-muted-foreground">
              Donor-level reporting available from the Reports module, filtered to this donor.
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
}

function Row({ icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="mt-0.5 text-muted-foreground">{icon}</span>
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="truncate text-sm">{value}</p>
      </div>
    </div>
  );
}

function DonationsTable({ rows }: { rows: any[] }) {
  return (
    <Table>
      <TableHeader><TableRow>
        <TableHead>ID</TableHead><TableHead>Type</TableHead><TableHead>Project</TableHead>
        <TableHead>Method</TableHead><TableHead>Amount</TableHead><TableHead>Date</TableHead>
      </TableRow></TableHeader>
      <TableBody>
        {rows.map((x) => (
          <TableRow key={x.id}>
            <TableCell className="font-mono text-xs">{x.id}</TableCell>
            <TableCell>{x.type}</TableCell>
            <TableCell>{x.project}</TableCell>
            <TableCell>{x.method}</TableCell>
            <TableCell className="font-medium">{formatCurrency(x.amount)}</TableCell>
            <TableCell>{formatDate(x.date)}</TableCell>
          </TableRow>
        ))}
        {rows.length === 0 && <TableRow><TableCell colSpan={6} className="py-8 text-center text-sm text-muted-foreground">No donations yet.</TableCell></TableRow>}
      </TableBody>
    </Table>
  );
}