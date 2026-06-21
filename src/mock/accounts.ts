export type BankAccount = {
  id: string;
  bankName: string;
  title: string;
  number: string;
  branch: string;
  balance: number;
};

export const cashBalance = 285000;

export const bankAccounts: BankAccount[] = [
  { id: "B-01", bankName: "Meezan Bank", title: "Al Sadiq Welfare Trust", number: "0123-4567890123", branch: "Gulshan-e-Iqbal, Karachi", balance: 1850000 },
  { id: "B-02", bankName: "HBL", title: "Al Sadiq Welfare Trust", number: "1100-9988776655", branch: "Mall Road, Lahore", balance: 920000 },
  { id: "B-03", bankName: "Bank Alfalah", title: "Al Sadiq Welfare Trust", number: "0099-1122334455", branch: "F-7, Islamabad", balance: 540000 },
];

export type Transaction = {
  id: string;
  type: "Deposit" | "Withdrawal" | "Transfer";
  account: string;
  amount: number;
  date: string;
  note?: string;
};

export const transactions: Transaction[] = [
  { id: "T-001", type: "Deposit", account: "Meezan Bank", amount: 250000, date: "2025-06-12", note: "Monthly donations deposit" },
  { id: "T-002", type: "Withdrawal", account: "HBL", amount: 80000, date: "2025-06-10", note: "Construction payment" },
  { id: "T-003", type: "Transfer", account: "Meezan Bank to HBL", amount: 100000, date: "2025-06-05", note: "Project funds transfer" },
  { id: "T-004", type: "Deposit", account: "Bank Alfalah", amount: 150000, date: "2025-06-01", note: "Donor pledge" },
];
