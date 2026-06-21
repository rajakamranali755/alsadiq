import type { Role } from "@/context/AuthContext";

export const ROLE_PERMISSIONS: Record<Role, { read: string[]; write: string[] }> = {
  "Super Admin": { read: ["*"], write: ["*"] },
  Admin: { read: ["*"], write: ["donors", "donations", "receipts", "income", "expenses", "accounts", "reports", "settings", "backup"] },
  Accountant: { read: ["*"], write: ["donations", "receipts", "income", "expenses", "accounts", "reports"] },
  "Data Entry": { read: ["dashboard", "donors", "donations", "receipts"], write: ["donors", "donations"] },
};

export function canAccess(role: Role | undefined, feature: string): boolean {
  if (!role) return false;
  const p = ROLE_PERMISSIONS[role];
  return p.read.includes("*") || p.read.includes(feature);
}
export function canWrite(role: Role | undefined, feature: string): boolean {
  if (!role) return false;
  const p = ROLE_PERMISSIONS[role];
  return p.write.includes("*") || p.write.includes(feature);
}
