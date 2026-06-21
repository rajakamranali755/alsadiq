import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/common/PageHeader";
import { organization } from "@/mock/org";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Settings - Al Sadiq" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const [org, setOrg] = useState({ ...organization });
  const [logo, setLogo] = useState<string>("");
  const set = (k: keyof typeof organization, v: string) => setOrg((s) => ({ ...s, [k]: v }));

  return (
    <div>
      <PageHeader title="Organization Settings" subtitle="Manage your trust details and branding" />
      <Card className="p-6">
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); toast.success("Settings saved"); }}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5"><Label>Organization Name</Label><Input value={org.name} onChange={(e) => set("name", e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Phone</Label><Input value={org.phone} onChange={(e) => set("phone", e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Email</Label><Input type="email" value={org.email} onChange={(e) => set("email", e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Website</Label><Input value={org.website} onChange={(e) => set("website", e.target.value)} /></div>
          </div>
          <div className="space-y-1.5"><Label>Address</Label><Input value={org.address} onChange={(e) => set("address", e.target.value)} /></div>
          <div className="space-y-1.5">
            <Label>Logo</Label>
            <div className="flex items-center gap-3">
              <div className="grid h-16 w-16 place-items-center overflow-hidden rounded-xl bg-primary text-primary-foreground font-display text-xl font-bold">
                {logo ? <img src={logo} alt="logo" className="h-full w-full object-cover" /> : "AS"}
              </div>
              <Input type="file" accept="image/*" onChange={(e) => {
                const f = e.target.files?.[0]; if (f) setLogo(URL.createObjectURL(f));
              }} />
            </div>
          </div>
          <div className="flex justify-end"><Button type="submit">Save changes</Button></div>
        </form>
      </Card>
    </div>
  );
}
