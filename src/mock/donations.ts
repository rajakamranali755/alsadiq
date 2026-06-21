import { donors } from "./donors";
import { DONATION_TYPES, PAYMENT_METHODS, PROJECTS } from "@/constants";

export type Donation = {
  id: string;
  donorId: string;
  donorName: string;
  amount: number;
  type: (typeof DONATION_TYPES)[number];
  project: (typeof PROJECTS)[number];
  method: (typeof PAYMENT_METHODS)[number];
  date: string;
  status: "Completed" | "Pending";
  remarks?: string;
  receiptId?: string;
};

function pad(n: number, w = 4) { return String(n).padStart(w, "0"); }

export const donations: Donation[] = Array.from({ length: 120 }, (_, i) => {
  const d = donors[i % donors.length];
  const month = (i * 3) % 12;
  const day = ((i * 7) % 27) + 1;
  return {
    id: `DN-${pad(i + 1)}`,
    donorId: d.id,
    donorName: d.fullName,
    amount: [1000, 2500, 5000, 7500, 10000, 15000, 25000, 50000, 100000][i % 9],
    type: DONATION_TYPES[i % DONATION_TYPES.length],
    project: PROJECTS[(i * 2) % PROJECTS.length],
    method: PAYMENT_METHODS[(i * 5) % PAYMENT_METHODS.length],
    date: new Date(2025, month, day).toISOString().slice(0, 10),
    status: i % 17 === 0 ? "Pending" : "Completed",
    remarks: i % 6 === 0 ? "For Ramadan campaign" : "",
    receiptId: `R-2025-${pad(i + 1)}`,
  };
});
