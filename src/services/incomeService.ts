import { api, HAS_BACKEND } from "./api";
import { incomes as seed, type Income } from "@/mock/income";

let cache: Income[] = [...seed];
const delay = <T,>(v: T) => new Promise<T>((res) => setTimeout(() => res(v), 200));

export const incomeService = {
  list: async (): Promise<Income[]> => (HAS_BACKEND ? (await api.get("/income")).data : delay(cache)),
  create: async (data: Omit<Income, "id">): Promise<Income> => {
    if (HAS_BACKEND) return (await api.post("/income", data)).data;
    const id = `IN-${String(cache.length + 1).padStart(4, "0")}`;
    const item: Income = { ...data, id };
    cache = [item, ...cache];
    return delay(item);
  },
  remove: async (id: string): Promise<void> => {
    if (HAS_BACKEND) { await api.delete(`/income/${id}`); return; }
    cache = cache.filter((d) => d.id !== id);
    return delay(undefined);
  },
};
