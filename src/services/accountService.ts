import { api, HAS_BACKEND } from "./api";
import { bankAccounts as seedBanks, transactions as seedTx, cashBalance as seedCash, type BankAccount, type Transaction } from "@/mock/accounts";

let banks: BankAccount[] = [...seedBanks];
let tx: Transaction[] = [...seedTx];
let cash = seedCash;
const delay = <T,>(v: T) => new Promise<T>((res) => setTimeout(() => res(v), 200));

export const accountService = {
  banks: async (): Promise<BankAccount[]> => (HAS_BACKEND ? (await api.get("/banks")).data : delay(banks)),
  cash: async (): Promise<number> => (HAS_BACKEND ? (await api.get("/banks/cash")).data : delay(cash)),
  transactions: async (): Promise<Transaction[]> => (HAS_BACKEND ? (await api.get("/transactions")).data : delay(tx)),
  addTransaction: async (data: Omit<Transaction, "id">): Promise<Transaction> => {
    if (HAS_BACKEND) return (await api.post("/transactions", data)).data;
    const item: Transaction = { ...data, id: `T-${String(tx.length + 1).padStart(3, "0")}` };
    tx = [item, ...tx];
    return delay(item);
  },
};
