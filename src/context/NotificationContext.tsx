import { createContext, useContext, useState, ReactNode, useCallback } from "react";

export type Notif = { id: string; title: string; body?: string; date: string; read?: boolean };

const Ctx = createContext<{
  items: Notif[];
  push: (n: Omit<Notif, "id" | "date" | "read">) => void;
  markAllRead: () => void;
  unread: number;
}>({ items: [], push: () => {}, markAllRead: () => {}, unread: 0 });

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Notif[]>([
    { id: "n1", title: "New donation received", body: "Rs. 50,000 from Ahmed Khan", date: new Date().toISOString(), read: false },
    { id: "n2", title: "Receipt generated", body: "Receipt #R-2025-0142", date: new Date(Date.now() - 36e5).toISOString(), read: false },
    { id: "n3", title: "Expense added", body: "Utility bills - Rs. 8,500", date: new Date(Date.now() - 9e7).toISOString(), read: true },
  ]);
  const push = useCallback((n: Omit<Notif, "id" | "date" | "read">) => {
    setItems((prev) => [{ ...n, id: Math.random().toString(36).slice(2), date: new Date().toISOString(), read: false }, ...prev]);
  }, []);
  const markAllRead = useCallback(() => setItems((prev) => prev.map((x) => ({ ...x, read: true }))), []);
  const unread = items.filter((x) => !x.read).length;
  return <Ctx.Provider value={{ items, push, markAllRead, unread }}>{children}</Ctx.Provider>;
}
export const useNotifications = () => useContext(Ctx);