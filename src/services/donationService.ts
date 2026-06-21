import { api, HAS_BACKEND } from "./api";
import { donations as seed, type Donation } from "@/mock/donations";

let cache: Donation[] = [...seed];
const delay = <T,>(v: T) => new Promise<T>((res) => setTimeout(() => res(v), 200));

export const donationService = {
  list: async (): Promise<Donation[]> => (HAS_BACKEND ? (await api.get("/donations")).data : delay(cache)),
  byDonor: async (donorId: string): Promise<Donation[]> =>
    HAS_BACKEND ? (await api.get(`/donations?donorId=${donorId}`)).data : delay(cache.filter((d) => d.donorId === donorId)),
  get: async (id: string): Promise<Donation | undefined> =>
    HAS_BACKEND ? (await api.get(`/donations/${id}`)).data : delay(cache.find((d) => d.id === id)),
  create: async (data: Omit<Donation, "id" | "status" | "receiptId">): Promise<Donation> => {
    if (HAS_BACKEND) return (await api.post("/donations", data)).data;
    const id = `DN-${String(cache.length + 1).padStart(4, "0")}`;
    const receiptId = `R-${new Date().getFullYear()}-${String(cache.length + 1).padStart(4, "0")}`;
    const d: Donation = { ...data, id, status: "Completed", receiptId };
    cache = [d, ...cache];
    return delay(d);
  },
  remove: async (id: string): Promise<void> => {
    if (HAS_BACKEND) { await api.delete(`/donations/${id}`); return; }
    cache = cache.filter((d) => d.id !== id);
    return delay(undefined);
  },
};
