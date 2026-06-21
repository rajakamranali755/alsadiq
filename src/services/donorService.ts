import { api, HAS_BACKEND } from "./api";
import { donors as seed, type Donor } from "@/mock/donors";

let cache: Donor[] = [...seed];
const delay = <T,>(v: T) => new Promise<T>((res) => setTimeout(() => res(v), 200));

export const donorService = {
  list: async (): Promise<Donor[]> => (HAS_BACKEND ? (await api.get("/donors")).data : delay(cache)),
  get: async (id: string): Promise<Donor | undefined> =>
    HAS_BACKEND ? (await api.get(`/donors/${id}`)).data : delay(cache.find((d) => d.id === id)),
  create: async (data: Omit<Donor, "id" | "registrationDate" | "status">): Promise<Donor> => {
    if (HAS_BACKEND) return (await api.post("/donors", data)).data;
    const id = `D-${String(cache.length + 1).padStart(4, "0")}`;
    const d: Donor = { ...data, id, registrationDate: new Date().toISOString().slice(0, 10), status: "Active" };
    cache = [d, ...cache];
    return delay(d);
  },
  update: async (id: string, patch: Partial<Donor>): Promise<Donor | undefined> => {
    if (HAS_BACKEND) return (await api.put(`/donors/${id}`, patch)).data;
    cache = cache.map((d) => (d.id === id ? { ...d, ...patch } : d));
    return delay(cache.find((d) => d.id === id));
  },
  remove: async (id: string): Promise<void> => {
    if (HAS_BACKEND) { await api.delete(`/donors/${id}`); return; }
    cache = cache.filter((d) => d.id !== id);
    return delay(undefined);
  },
};
