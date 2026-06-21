import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/common/PageHeader";
import { DonorForm } from "@/components/forms/DonorForm";
import { donorService } from "@/services/donorService";
import { toast } from "sonner";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/donors/$id/edit")({
  head: () => ({ meta: [{ title: "Edit Donor - Al Sadiq" }] }),
  component: EditDonor,
});

function EditDonor() {
  const { id } = Route.useParams();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const { data } = useQuery({ queryKey: ["donor", id], queryFn: () => donorService.get(id) });
  if (!data) return <div className="p-6 text-muted-foreground">Loading...</div>;
  return (
    <div>
      <PageHeader title="Edit Donor" subtitle={data.fullName} />
      <Card className="p-6">
        <DonorForm
          initial={data}
          submitLabel="Update"
          busy={busy}
          onSubmit={async (v) => {
            setBusy(true);
            await donorService.update(id, v);
            qc.invalidateQueries({ queryKey: ["donors"] });
            qc.invalidateQueries({ queryKey: ["donor", id] });
            toast.success("Donor updated");
            setBusy(false);
            navigate({ to: "/donors/$id", params: { id } });
          }}
        />
      </Card>
    </div>
  );
}