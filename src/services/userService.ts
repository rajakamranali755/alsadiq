import { api, HAS_BACKEND } from "./api";
import { users as seed, type SeedUser } from "@/mock/users";

let cache: SeedUser[] = [...seed];
const delay = <T,>(v: T) => new Promise<T>((res) => setTimeout(() => res(v), 200));

export const userService = {
  list: async (): Promise<SeedUser[]> => (HAS_BACKEND ? (await api.get("/users")).data : delay(cache)),
  create: async (data: Omit<SeedUser, "id" | "createdAt">): Promise<SeedUser> => {
    if (HAS_BACKEND) return (await api.post("/users", data)).data;
    const id = `U-${String(cache.length + 1).padStart(3, "0")}`;
    const u: SeedUser = { ...data, id, createdAt: new Date().toISOString().slice(0, 10) };
    cache = [u, ...cache];
    return delay(u);
  },
  update: async (id: string, patch: Partial<SeedUser>): Promise<SeedUser | undefined> => {
    if (HAS_BACKEND) return (await api.put(`/users/${id}`, patch)).data;
    cache = cache.map((u) => (u.id === id ? { ...u, ...patch } : u));
    return delay(cache.find((u) => u.id === id));
  },
  remove: async (id: string): Promise<void> => {
    if (HAS_BACKEND) { await api.delete(`/users/${id}`); return; }
    cache = cache.filter((u) => u.id !== id);
    return delay(undefined);
  },
};
