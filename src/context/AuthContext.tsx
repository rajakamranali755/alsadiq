import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { users as seedUsers } from "@/mock/users";

export type Role = "Super Admin" | "Admin" | "Accountant" | "Data Entry";
export type User = { id: string; name: string; email: string; role: Role; avatar?: string };

type AuthCtx = {
  user: User | null;
  login: (email: string, password: string, remember?: boolean) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  loading: boolean;
};
const Ctx = createContext<AuthCtx>({} as AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") { setLoading(false); return; }
    try {
      const raw = window.localStorage.getItem("alsadiq_user") || window.sessionStorage.getItem("alsadiq_user");
      if (raw) setUser(JSON.parse(raw));
    } catch {}
    setLoading(false);
  }, []);

  const login: AuthCtx["login"] = async (email, password, remember) => {
    const found = seedUsers.find((u: { email: string }) => u.email.toLowerCase() === email.toLowerCase());
    if (!found) return { ok: false, error: "User not found" };
    if (password !== "password") return { ok: false, error: "Invalid password (hint: password)" };
    const u: User = { id: found.id, name: found.name, email: found.email, role: found.role as Role };
    setUser(u);
    if (remember) localStorage.setItem("alsadiq_user", JSON.stringify(u));
    else sessionStorage.setItem("alsadiq_user", JSON.stringify(u));
    return { ok: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("alsadiq_user");
    sessionStorage.removeItem("alsadiq_user");
  };

  return <Ctx.Provider value={{ user, login, logout, loading }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);