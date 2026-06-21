import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/common/PageHeader";
import { DonorForm } from "@/components/forms/DonorForm";
import { donorService } from "@/services/donorService";
import { toast } from "sonner";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/donors/new")({
  head: () => ({ meta: [{ title: "Add Donor - Al Sadiq" }] }),
  component: NewDonor,
});

function NewDonor() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <PageHeader title="Add Donor" subtitle="Register a new donor in the system." />
      <Card className="p-6">
        <DonorForm
          busy={busy}
          onSubmit={async (v) => {
            setBusy(true);
            await donorService.create(v);
            qc.invalidateQueries({ queryKey: ["donors"] });
            toast.success("Donor added");
            setBusy(false);
            navigate({ to: "/donors" });
          }}
        />
      </Card>
    </div>
  );
}