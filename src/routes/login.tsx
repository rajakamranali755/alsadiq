import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Login - Al Sadiq Donor Management" },
      { name: "description", content: "Sign in to Al Sadiq Donor Management & Accounts Handling System." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@alsadiq.org");
  const [password, setPassword] = useState("password");
  const [remember, setRemember] = useState(true);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const res = await login(email, password, remember);
    setBusy(false);
    if (!res.ok) return toast.error(res.error || "Login failed");
    toast.success("Welcome back");
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="grid min-h-screen w-full grid-cols-1 lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 20% 20%, #D4AF37 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-secondary text-secondary-foreground font-bold">AS</div>
            <div>
              <p className="font-display text-xl font-bold leading-tight">Al Sadiq</p>
              <p className="text-xs text-primary-foreground/80">Welfare Trust</p>
            </div>
          </div>
        </div>
        <div className="relative">
          <h2 className="font-display text-3xl font-bold leading-tight">Manage donors, donations & accounts with calm precision.</h2>
          <p className="mt-3 max-w-md text-sm text-primary-foreground/80">A cloud-based donor management and accounts handling system designed for transparency, trust and modern Islamic NGO operations.</p>
        </div>
        <p className="relative text-xs text-primary-foreground/70">(c) {new Date().getFullYear()} Al Sadiq Welfare Trust</p>
      </div>

      <div className="flex items-center justify-center bg-background p-6">
        <Card className="w-full max-w-md p-8">
          <h1 className="font-display text-2xl font-bold text-foreground">Sign in</h1>
          <p className="mt-1 text-sm text-muted-foreground">Use your organization email to access the dashboard.</p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input id="password" type={show ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground" aria-label="Toggle password">
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <Checkbox checked={remember} onCheckedChange={(v) => setRemember(!!v)} /> Remember me
              </label>
              <Link to="/forgot-password" className="text-sm font-medium text-primary hover:underline">Forgot password?</Link>
            </div>
            <Button type="submit" className="w-full" disabled={busy}>{busy ? "Signing in..." : "Login"}</Button>
          </form>

          <div className="mt-6 rounded-lg border bg-muted/40 p-3 text-xs text-muted-foreground">
            <p className="font-semibold text-foreground">Demo accounts (password: <span className="font-mono">password</span>)</p>
            <ul className="mt-1 space-y-0.5">
              <li>admin@alsadiq.org - Super Admin</li>
              <li>mubashir@alsadiq.org - Admin</li>
              <li>saima@alsadiq.org - Accountant</li>
              <li>bilal@alsadiq.org - Data Entry</li>
            </ul>
          </div>
        </Card>
      </div>
    </div>
  );
}