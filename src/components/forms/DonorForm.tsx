import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import type { Donor } from "@/mock/donors";

export type DonorFormValues = Omit<Donor, "id" | "registrationDate" | "status">;

const empty: DonorFormValues = {
  fullName: "", fatherName: "", cnic: "", phone: "", whatsapp: "",
  email: "", address: "", city: "", occupation: "", notes: "",
};

export function DonorForm({
  initial, onSubmit, busy, submitLabel = "Save",
}: { initial?: Partial<DonorFormValues>; onSubmit: (v: DonorFormValues) => void; busy?: boolean; submitLabel?: string }) {
  const [v, setV] = useState<DonorFormValues>({ ...empty, ...initial });
  const set = <K extends keyof DonorFormValues>(k: K, val: DonorFormValues[K]) => setV((s) => ({ ...s, [k]: val }));

  const handle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!v.fullName.trim()) return;
    onSubmit(v);
  };

  const F = ({ id, label, value, onChange, required, type = "text" }: any) => (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}{required && <span className="text-destructive"> *</span>}</Label>
      <Input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} required={required} />
    </div>
  );

  return (
    <form onSubmit={handle} className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <F id="fullName" label="Full Name" value={v.fullName} onChange={(x: string) => set("fullName", x)} required />
        <F id="fatherName" label="Father Name" value={v.fatherName} onChange={(x: string) => set("fatherName", x)} />
        <F id="cnic" label="CNIC" value={v.cnic} onChange={(x: string) => set("cnic", x)} />
        <F id="occupation" label="Occupation" value={v.occupation} onChange={(x: string) => set("occupation", x)} />
        <F id="phone" label="Phone Number" value={v.phone} onChange={(x: string) => set("phone", x)} />
        <F id="whatsapp" label="WhatsApp Number" value={v.whatsapp} onChange={(x: string) => set("whatsapp", x)} />
        <F id="email" label="Email" type="email" value={v.email} onChange={(x: string) => set("email", x)} />
        <F id="city" label="City" value={v.city} onChange={(x: string) => set("city", x)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="address">Address</Label>
        <Input id="address" value={v.address} onChange={(e) => set("address", e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" rows={3} value={v.notes ?? ""} onChange={(e) => set("notes", e.target.value)} />
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={busy}>{busy ? "Saving..." : submitLabel}</Button>
      </div>
    </form>
  );
}