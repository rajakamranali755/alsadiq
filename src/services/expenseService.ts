import { api, HAS_BACKEND } from "./api";
import { expenses as seed, type Expense } from "@/mock/expenses";

let cache: Expense[] = [...seed];
const delay = <T,>(v: T) => new Promise<T>((res) => setTimeout(() => res(v), 200));

export const expenseService = {
  list: async (): Promise<Expense[]> => (HAS_BACKEND ? (await api.get("/expenses")).data : delay(cache)),
  create: async (data: Omit<Expense, "id">): Promise<Expense> => {
    if (HAS_BACKEND) return (await api.post("/expenses", data)).data;
    const id = `EX-${String(cache.length + 1).padStart(4, "0")}`;
    const item: Expense = { ...data, id };
    cache = [item, ...cache];
    return delay(item);
  },
  remove: async (id: string): Promise<void> => {
    if (HAS_BACKEND) { await api.delete(`/expenses/${id}`); return; }
    cache = cache.filter((d) => d.id !== id);
    return delay(undefined);
  },
};
