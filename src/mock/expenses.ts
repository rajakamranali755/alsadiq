import { EXPENSE_CATEGORIES } from "@/constants";

export type Expense = { id: string; category: (typeof EXPENSE_CATEGORIES)[number]; amount: number; date: string; description: string };

function pad(n: number) { return String(n).padStart(4, "0"); }

export const expenses: Expense[] = Array.from({ length: 32 }, (_, i) => ({
  id: `EX-${pad(i + 1)}`,
  category: EXPENSE_CATEGORIES[i % EXPENSE_CATEGORIES.length],
  amount: [3500, 8000, 15000, 30000, 65000, 120000][i % 6],
  date: new Date(2025, (i * 2) % 12, ((i * 3) % 27) + 1).toISOString().slice(0, 10),
  description: [
    "Electricity bill",
    "Staff salaries",
    "Building maintenance",
    "Construction materials",
    "Medical aid for family",
    "School fees support",
    "Office supplies",
  ][i % 7],
}));
