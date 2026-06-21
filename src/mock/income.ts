import { INCOME_CATEGORIES } from "@/constants";

export type Income = { id: string; category: (typeof INCOME_CATEGORIES)[number]; amount: number; date: string; description: string };

function pad(n: number) { return String(n).padStart(4, "0"); }

export const incomes: Income[] = Array.from({ length: 24 }, (_, i) => ({
  id: `IN-${pad(i + 1)}`,
  category: INCOME_CATEGORIES[i % INCOME_CATEGORIES.length],
  amount: [5000, 12000, 25000, 75000, 150000][i % 5],
  date: new Date(2025, (i * 2) % 12, ((i * 5) % 27) + 1).toISOString().slice(0, 10),
  description: ["Monthly grant", "Sponsorship - Eid", "Investment return", "Annual donor pledge", "Misc receipt"][i % 5],
}));
