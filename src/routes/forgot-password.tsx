import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Forgot password - Al Sadiq" }] }),
  component: ForgotPassword,
});

function ForgotPassword() {
  const [email, setEmail] = useState("");
  return (
    <div className="grid min-h-screen place-items-center bg-background p-6">
      <Card className="w-full max-w-md p-8">
        <h1 className="font-display text-2xl font-bold text-foreground">Forgot password</h1>
        <p className="mt-1 text-sm text-muted-foreground">Enter your email and we'll send a reset link.</p>
        <form
          onSubmit={(e) => { e.preventDefault(); toast.success("If an account exists, a reset link has been sent."); }}
          className="mt-6 space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <Button type="submit" className="w-full">Send reset link</Button>
          <Link to="/login" className="block text-center text-sm text-primary hover:underline">Back to login</Link>
        </form>
      </Card>
    </div>
  );
}